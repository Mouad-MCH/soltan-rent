"use server"

import { redirect } from "next/navigation"
import { refresh, updateTag } from "next/cache"
import { requireAdmin } from "@/lib/auth"
import { CATALOGUE_TAG } from "@/lib/catalog"
import { createClient } from "@/lib/supabase/server"
import { slugify } from "@/lib/slug"

export type PackState = { error?: string; success?: string }

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const MAX_OUTFITS = 12

export async function savePack(_prev: PackState, form: FormData): Promise<PackState> {
  await requireAdmin()
  const text = (k: string, max: number) => String(form.get(k) ?? "").trim().slice(0, max)
  const amount = (k: string) => {
    const raw = text(k, 20).replace(/\s/g, "")
    if (!raw) return null
    return /^\d{1,7}$/.test(raw) ? Number(raw) : Number.NaN
  }

  const id = text("id", 40)
  const nameFr = text("name_fr", 120)
  const nameAr = text("name_ar", 120)
  const price = amount("price")
  const deposit = amount("deposit")
  const outfitIds = [...new Set(form.getAll("outfit_ids").map(String))]
  const published = form.get("published") === "on"

  if (id && !UUID.test(id)) return { error: "معرّف غير صالح." }
  if (nameFr.length < 2 || nameAr.length < 2) return { error: "أدخل اسم الباقة بالفرنسية والعربية." }
  if (Number.isNaN(price) || Number.isNaN(deposit)) return { error: "الثمن والضمان يجب أن يكونا أرقاماً بالدرهم." }
  if (!outfitIds.every((o) => UUID.test(o)) || outfitIds.length > MAX_OUTFITS) return { error: "اختيار الملابس غير صالح." }
  // A published pack must have something in it (submit_booking refuses empty packs).
  if (published && outfitIds.length === 0) return { error: "اختر لباساً واحداً على الأقل قبل نشر الباقة." }

  const row = {
    name_fr: nameFr,
    name_ar: nameAr,
    description_fr: text("description_fr", 500) || null,
    description_ar: text("description_ar", 500) || null,
    price,
    deposit,
    featured: form.get("featured") === "on",
    published,
  }

  const supabase = await createClient()
  let packId = id

  if (id) {
    const { error } = await supabase.from("packs").update(row).eq("id", id)
    if (error) return { error: "تعذر الحفظ. حاول مرة أخرى." }
  } else {
    // New pack: slug from the French name, made unique with -2, -3, …
    const base = slugify(nameFr) || `pack-${crypto.randomUUID().slice(0, 8)}`
    for (let n = 1; n <= 20 && !packId; n++) {
      const slug = n === 1 ? base : `${base}-${n}`
      const { data, error } = await supabase.from("packs").insert({ ...row, slug }).select("id").single()
      if (data) packId = data.id
      else if (error?.code !== "23505") return { error: "تعذر الحفظ. حاول مرة أخرى." }
    }
    if (!packId) return { error: "تعذر إنشاء رابط فريد لهذا الاسم. غيّر الاسم قليلاً." }
  }

  // Contents: add the new ones first, then drop the ones no longer chosen.
  if (outfitIds.length > 0) {
    const { error } = await supabase
      .from("pack_outfits")
      .upsert(outfitIds.map((outfit_id) => ({ pack_id: packId, outfit_id })), { ignoreDuplicates: true })
    if (error) return { error: "تعذر حفظ محتوى الباقة." }
  }
  let drop = supabase.from("pack_outfits").delete().eq("pack_id", packId)
  if (outfitIds.length > 0) drop = drop.not("outfit_id", "in", `(${outfitIds.join(",")})`)
  const { error: dropError } = await drop
  if (dropError) return { error: "تعذر حفظ محتوى الباقة." }

  updateTag(CATALOGUE_TAG)
  if (!id) redirect(`/admin/packs/${packId}`)
  refresh()
  return { success: "تم الحفظ." }
}

export async function setPackFlag(id: string, flag: "published" | "featured", value: boolean): Promise<{ error?: string }> {
  await requireAdmin()
  if (!UUID.test(id)) return { error: "معرّف غير صالح." }
  const supabase = await createClient()

  if (flag === "published" && value) {
    const { count } = await supabase.from("pack_outfits").select("outfit_id", { count: "exact", head: true }).eq("pack_id", id)
    if (!count) return { error: "أضف لباساً واحداً على الأقل قبل نشر الباقة." }
  }

  const { error } = await supabase.from("packs").update(flag === "published" ? { published: value } : { featured: value }).eq("id", id)
  if (error) return { error: "تعذر تغيير الحالة." }
  updateTag(CATALOGUE_TAG)
  refresh()
  return {}
}

export async function deletePack(id: string): Promise<{ error?: string }> {
  await requireAdmin()
  if (!UUID.test(id)) return { error: "معرّف غير صالح." }
  const supabase = await createClient()

  // Orders keep the pack's name through order_items.pack_id: don't lose it.
  const { count } = await supabase.from("order_items").select("id", { count: "exact", head: true }).eq("pack_id", id)
  if (count) return { error: "هذه الباقة مرتبطة بطلبات، لا يمكن حذفها. أخفِها من الموقع بدل ذلك." }

  const { error } = await supabase.from("packs").delete().eq("id", id)
  if (error) return { error: "تعذر الحذف." }
  updateTag(CATALOGUE_TAG)
  redirect("/admin/packs")
}

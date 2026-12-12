"use server"

import { refresh, updateTag } from "next/cache"
import { CATALOGUE_TAG } from "@/lib/catalog"
import { redirect } from "next/navigation"
import { requireAdmin } from "@/lib/auth"
import { createClient } from "@/lib/supabase/server"
import { MAX_PHOTOS, PHOTO_BUCKET } from "@/lib/outfits"
import { slugify } from "@/lib/slug"

export type ActionState = { error?: string; success?: string } | undefined
type Result = { error?: string }

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function text(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim()
}

function optionalText(formData: FormData, key: string) {
  return text(formData, key) || null
}

/** Empty → null. Otherwise a whole number of dirhams ≥ 0, or NaN when invalid. */
function amount(formData: FormData, key: string) {
  const raw = text(formData, key).replace(/\s/g, "")
  if (!raw) return null
  return /^\d{1,7}$/.test(raw) ? Number(raw) : Number.NaN
}

function lines(formData: FormData, key: string) {
  return text(formData, key)
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
}

// ---------------------------------------------------------------------------
// Outfit
// ---------------------------------------------------------------------------

export async function saveOutfit(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin()

  const id = text(formData, "id")
  const nameFr = text(formData, "name_fr")
  const nameAr = text(formData, "name_ar")
  const categoryId = Number(text(formData, "category_id"))
  const price = amount(formData, "price_from")
  const deposit = amount(formData, "deposit")

  if (nameFr.length < 2 || nameAr.length < 2) return { error: "أدخل الاسم بالفرنسية والعربية." }
  if (nameFr.length > 120 || nameAr.length > 120) return { error: "الاسم طويل جداً." }
  if (!Number.isInteger(categoryId) || categoryId <= 0) return { error: "اختر الصنف." }
  if (Number.isNaN(price) || Number.isNaN(deposit)) return { error: "الثمن والضمان يجب أن يكونا أرقاماً بالدرهم." }
  if (id && !UUID.test(id)) return { error: "معرّف غير صالح." }

  const row = {
    name_fr: nameFr,
    name_ar: nameAr,
    category_id: categoryId,
    description_fr: optionalText(formData, "description_fr"),
    description_ar: optionalText(formData, "description_ar"),
    price_from: price,
    deposit,
    includes_fr: lines(formData, "includes_fr"),
    includes_ar: lines(formData, "includes_ar"),
    show_price: formData.get("show_price") === "on",
    published: formData.get("published") === "on",
  }

  const supabase = await createClient()

  if (id) {
    const { error } = await supabase.from("outfits").update(row).eq("id", id)
    if (error) return { error: "تعذر الحفظ. حاول مرة أخرى." }
    updateTag(CATALOGUE_TAG)
  refresh()
    return { success: "تم الحفظ." }
  }

  // New outfit: slug from the French name, made unique with -2, -3, …
  const base = slugify(nameFr) || `tenue-${crypto.randomUUID().slice(0, 8)}`
  let newId: string | null = null
  for (let n = 1; n <= 20 && !newId; n++) {
    const slug = n === 1 ? base : `${base}-${n}`
    const { data, error } = await supabase.from("outfits").insert({ ...row, slug }).select("id").single()
    if (data) newId = data.id
    else if (error?.code !== "23505") return { error: "تعذر الحفظ. حاول مرة أخرى." }
  }
  if (!newId) return { error: "تعذر إنشاء رابط فريد لهذا الاسم. غيّر الاسم قليلاً." }

  updateTag(CATALOGUE_TAG)
  redirect(`/admin/outfits/${newId}?created=1`)
}

export async function setPublished(id: string, published: boolean): Promise<Result> {
  await requireAdmin()
  if (!UUID.test(id)) return { error: "معرّف غير صالح." }
  const supabase = await createClient()
  const { error } = await supabase.from("outfits").update({ published }).eq("id", id)
  if (error) return { error: "تعذر تغيير الحالة." }
  updateTag(CATALOGUE_TAG)
  refresh()
  return {}
}

export async function deleteOutfit(id: string): Promise<Result> {
  await requireAdmin()
  if (!UUID.test(id)) return { error: "معرّف غير صالح." }
  const supabase = await createClient()

  const { count } = await supabase
    .from("order_items")
    .select("id", { count: "exact", head: true })
    .eq("outfit_id", id)
  if (count) return { error: "هذا الزي مرتبط بطلبات، لا يمكن حذفه. يمكنك إخفاؤه من الموقع بدل ذلك." }

  const { data: photos } = await supabase.from("outfit_photos").select("path").eq("outfit_id", id)

  const { error } = await supabase.from("outfits").delete().eq("id", id)
  if (error) {
    if (error.code === "23503") return { error: "هذا الزي مرتبط بطلبات أو باقات، لا يمكن حذفه. أخفِه بدل ذلك." }
    return { error: "تعذر الحذف." }
  }
  if (photos?.length) await supabase.storage.from(PHOTO_BUCKET).remove(photos.map((p) => p.path))

  updateTag(CATALOGUE_TAG)
  redirect("/admin/outfits")
}

// ---------------------------------------------------------------------------
// Photos (files are uploaded from the browser; these keep the table in step)
// ---------------------------------------------------------------------------

export async function addPhoto(outfitId: string, path: string): Promise<Result> {
  await requireAdmin()
  if (!UUID.test(outfitId) || !path.startsWith(`${outfitId}/`)) return { error: "مسار غير صالح." }

  const supabase = await createClient()
  const { data: existing } = await supabase.from("outfit_photos").select("sort").eq("outfit_id", outfitId)
  if ((existing?.length ?? 0) >= MAX_PHOTOS) {
    await supabase.storage.from(PHOTO_BUCKET).remove([path])
    return { error: `الحد الأقصى ${MAX_PHOTOS} صور.` }
  }
  const sort = Math.max(-1, ...(existing ?? []).map((p) => p.sort)) + 1
  const { error } = await supabase.from("outfit_photos").insert({ outfit_id: outfitId, path, sort })
  if (error) {
    await supabase.storage.from(PHOTO_BUCKET).remove([path])
    return { error: "تعذر حفظ الصورة." }
  }
  updateTag(CATALOGUE_TAG)
  refresh()
  return {}
}

export async function deletePhoto(photoId: string): Promise<Result> {
  await requireAdmin()
  if (!UUID.test(photoId)) return { error: "معرّف غير صالح." }
  const supabase = await createClient()
  const { data, error } = await supabase.from("outfit_photos").delete().eq("id", photoId).select("path").single()
  if (error || !data) return { error: "تعذر حذف الصورة." }
  await supabase.storage.from(PHOTO_BUCKET).remove([data.path])
  updateTag(CATALOGUE_TAG)
  refresh()
  return {}
}

export async function reorderPhotos(outfitId: string, orderedIds: string[]): Promise<Result> {
  await requireAdmin()
  if (!UUID.test(outfitId) || !orderedIds.every((id) => UUID.test(id))) return { error: "معرّف غير صالح." }
  const supabase = await createClient()
  const results = await Promise.all(
    orderedIds.map((id, sort) =>
      supabase.from("outfit_photos").update({ sort }).eq("id", id).eq("outfit_id", outfitId),
    ),
  )
  if (results.some((r) => r.error)) return { error: "تعذر حفظ الترتيب." }
  updateTag(CATALOGUE_TAG)
  refresh()
  return {}
}

// ---------------------------------------------------------------------------
// Pieces (each physical item the shop owns, with its size)
// ---------------------------------------------------------------------------

export async function addPieces(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin()
  const outfitId = text(formData, "outfit_id")
  const size = text(formData, "size").toUpperCase()
  const label = optionalText(formData, "label")
  const count = Number(text(formData, "count") || "1")

  if (!UUID.test(outfitId)) return { error: "معرّف غير صالح." }
  if (!size || size.length > 10) return { error: "أدخل المقاس." }
  if (!Number.isInteger(count) || count < 1 || count > 20) return { error: "العدد بين 1 و 20." }

  const supabase = await createClient()
  const rows = Array.from({ length: count }, () => ({ outfit_id: outfitId, size, label }))
  const { error } = await supabase.from("pieces").insert(rows)
  if (error) return { error: "تعذر إضافة القطع." }
  updateTag(CATALOGUE_TAG)
  refresh()
  return { success: count === 1 ? "تمت إضافة القطعة." : `تمت إضافة ${count} قطع.` }
}

export async function setPieceActive(pieceId: string, active: boolean): Promise<Result> {
  await requireAdmin()
  if (!UUID.test(pieceId)) return { error: "معرّف غير صالح." }
  const supabase = await createClient()
  const { error } = await supabase.from("pieces").update({ active }).eq("id", pieceId)
  if (error) return { error: "تعذر تغيير الحالة." }
  updateTag(CATALOGUE_TAG)
  refresh()
  return {}
}

export async function deletePiece(pieceId: string): Promise<Result> {
  await requireAdmin()
  if (!UUID.test(pieceId)) return { error: "معرّف غير صالح." }
  const supabase = await createClient()
  const { error } = await supabase.from("pieces").delete().eq("id", pieceId)
  if (error) {
    if (error.code === "23503") return { error: "هذه القطعة مرتبطة بطلبات. أوقفها بدل حذفها." }
    return { error: "تعذر الحذف." }
  }
  updateTag(CATALOGUE_TAG)
  refresh()
  return {}
}

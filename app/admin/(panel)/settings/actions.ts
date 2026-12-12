"use server"

import { refresh, updateTag } from "next/cache"
import { requireAdmin } from "@/lib/auth"
import { CATALOGUE_TAG } from "@/lib/catalog"
import { createClient } from "@/lib/supabase/server"

export type SettingsState = { ok?: boolean; error?: string; field?: string }

const MAPS_HOSTS = ["google.com", "www.google.com", "maps.google.com", "maps.app.goo.gl", "goo.gl", "g.co", "g.page"]

/** "06 12 34 56 78" → "0612345678"; keeps a leading "+" for foreign numbers. */
function phone(v: string) {
  return v.replace(/[\s.\-()]/g, "")
}

/** Any Moroccan or international form → digits with country code, as wa.me wants: "0612…" → "212612…". */
function whatsapp(v: string) {
  let d = v.replace(/\D/g, "")
  if (d.startsWith("00")) d = d.slice(2)
  else if (d.startsWith("0")) d = `212${d.slice(1)}`
  return d
}

/** "@name", "name" or "https://instagram.com/name/" → "name" */
function instagram(v: string) {
  return v
    .replace(/^https?:\/\/(www\.)?instagram\.com\//i, "")
    .replace(/^@/, "")
    .replace(/[/?#].*$/, "")
}

function mapsUrl(v: string) {
  try {
    const u = new URL(v)
    const host = u.hostname.toLowerCase()
    const googleCom = host === "google.com" || host === "www.google.com"
    const ok = u.protocol === "https:" && MAPS_HOSTS.includes(host) && (!googleCom || u.pathname.startsWith("/maps"))
    return ok ? u.toString() : null
  } catch {
    return null
  }
}

export async function saveSettings(_prev: SettingsState, form: FormData): Promise<SettingsState> {
  await requireAdmin()
  const text = (k: string, max: number) => String(form.get(k) ?? "").trim().slice(0, max)
  const fail = (field: string, error: string): SettingsState => ({ error, field })

  const shopName = text("shop_name", 60)
  if (shopName.length < 2) return fail("shop_name", "اسم المحل قصير جداً.")

  const phone1 = phone(text("phone_primary", 30))
  const phone2 = phone(text("phone_secondary", 30))
  for (const [field, p] of [["phone_primary", phone1], ["phone_secondary", phone2]] as const)
    if (p && !/^\+?[0-9]{9,15}$/.test(p)) return fail(field, "رقم الهاتف غير صحيح.")

  const wa = whatsapp(text("whatsapp", 30))
  if (wa && !/^[1-9][0-9]{10,14}$/.test(wa)) return fail("whatsapp", "رقم الواتساب غير صحيح. مثال: 0612345678")

  const ig = instagram(text("instagram", 120))
  if (ig && !/^[A-Za-z0-9._]{1,30}$/.test(ig)) return fail("instagram", "اسم حساب إنستغرام غير صحيح.")

  const mapsRaw = text("maps_url", 500)
  const maps = mapsRaw ? mapsUrl(mapsRaw) : null
  if (mapsRaw && !maps) return fail("maps_url", "ألصق رابط المحل من خرائط Google (يبدأ بـ https://maps.app.goo.gl/ أو https://www.google.com/maps/).")

  const days = (k: string) => {
    const n = Number(text(k, 3))
    return Number.isInteger(n) && n >= 0 && n <= 14 ? n : null
  }
  const before = days("days_before")
  const after = days("days_after")
  if (before === null || after === null) return fail(before === null ? "days_before" : "days_after", "عدد الأيام يجب أن يكون بين 0 و 14.")

  const supabase = await createClient()
  const { error } = await supabase
    .from("settings")
    .update({
      shop_name: shopName,
      phone_primary: phone1 || null,
      phone_secondary: phone2 || null,
      whatsapp: wa || null,
      address: text("address", 200) || null,
      maps_url: maps,
      instagram: ig || null,
      hours_fr: text("hours_fr", 300) || null,
      hours_ar: text("hours_ar", 300) || null,
      days_before: before,
      days_after: after,
    })
    .eq("id", 1)
  if (error) return { error: "تعذر حفظ الإعدادات." }

  updateTag(CATALOGUE_TAG) // the public site reads settings through the catalogue cache
  refresh()
  return { ok: true }
}

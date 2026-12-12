import { getSettings } from "@/lib/catalog"
import { cacheLife } from "next/cache"
import { shopToday, whatsappUrl } from "@/lib/format"

/** Shop details for the public site, from the admin Settings (cached). */
export async function getShop() {
  const s = await getSettings()
  const whatsapp = s.whatsapp || s.phone_primary || ""
  return {
    name: s.shop_name || "Dar Soltan",
    phones: [s.phone_primary, s.phone_secondary].filter((p): p is string => !!p),
    whatsapp,
    address: s.address,
    mapsUrl: s.maps_url || (s.address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.address)}` : null),
    instagram: s.instagram?.replace(/^@/, "") || null,
    hours: { fr: s.hours_fr, ar: s.hours_ar },
    daysBefore: s.days_before,
    daysAfter: s.days_after,
    /** wa.me link, optionally with a pre-filled message */
    wa: (text?: string) => (whatsapp ? whatsappUrl(whatsapp, text) : "#contact"),
  }
}

export type Shop = Awaited<ReturnType<typeof getShop>>

/** "0716628126" → "07 16 62 81 26" */
export function prettyPhone(phone: string) {
  const d = phone.replace(/\D/g, "")
  return d.length === 10 ? d.replace(/(\d{2})(?=\d)/g, "$1 ").trim() : phone
}

/** Dates a customer can pick for the wedding: today → +1 year (shop timezone). Cached; the server re-checks anyway. */
export async function bookingWindow() {
  "use cache"
  cacheLife("hours")
  const today = shopToday()
  return { min: today, max: `${Number(today.slice(0, 4)) + 1}${today.slice(4)}` }
}

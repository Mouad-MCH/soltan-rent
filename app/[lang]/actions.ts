"use server"

import { getOutfits, getPacks, publicClient } from "@/lib/catalog"
import { getShop } from "@/lib/site"

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

export type SizeAvailability = { size: string; available: boolean }

async function outfitAvailability(outfitId: string, date: string): Promise<SizeAvailability[]> {
  const { data, error } = await publicClient().rpc("outfit_availability", { p_outfit_id: outfitId, p_wedding_date: date })
  if (error) throw error
  return data
}

/** Per-size availability for the wedding date. Packs: a size is free if every outfit in the pack that has it is free (shoes aside). */
export async function getAvailability(kind: "outfit" | "pack", id: string, date: string): Promise<SizeAvailability[]> {
  if (!UUID.test(id) || !ISO_DATE.test(date)) return []
  if (kind === "outfit") return outfitAvailability(id, date)

  const pack = (await getPacks()).find((p) => p.id === id)
  if (!pack) return []
  const clothes = pack.outfits.filter((o) => o.category?.slug !== "chaussures")
  const lists = await Promise.all(clothes.map((o) => outfitAvailability(o.id, date)))
  const merged = new Map<string, boolean>()
  for (const list of lists) for (const { size, available } of list) merged.set(size, (merged.get(size) ?? true) && available)
  return [...merged]
    .map(([size, available]) => ({ size, available }))
    .sort((a, b) => a.size.localeCompare(b.size, "fr", { numeric: true }))
}

export type BookingState =
  | { ok: true; number: number; whatsappHref: string }
  | { ok: false; error: "generic" | "phone" | "name" | "date" | "unavailable" }
  | undefined

export async function submitBooking(_prev: BookingState, formData: FormData): Promise<BookingState> {
  // Honeypot: real people never fill this hidden field.
  if (String(formData.get("website") ?? "")) return { ok: false, error: "generic" }

  const kind = formData.get("kind") === "pack" ? "pack" : "outfit"
  const id = String(formData.get("id") ?? "")
  const name = String(formData.get("name") ?? "").trim()
  const phone = String(formData.get("phone") ?? "").trim()
  const date = String(formData.get("wedding_date") ?? "")
  const sizeRaw = String(formData.get("size") ?? "").trim()
  const size = sizeRaw && sizeRaw !== "unknown" ? sizeRaw.slice(0, 20) : null
  const note = String(formData.get("note") ?? "").trim().slice(0, 500) || null

  if (!UUID.test(id)) return { ok: false, error: "generic" }
  if (name.length < 2 || name.length > 80) return { ok: false, error: "name" }
  if (!ISO_DATE.test(date)) return { ok: false, error: "date" }

  const { data: number, error } = await publicClient().rpc("submit_booking", {
    p_customer_name: name,
    p_phone: phone,
    p_wedding_date: date,
    p_outfit_id: kind === "outfit" ? id : undefined,
    p_pack_id: kind === "pack" ? id : undefined,
    p_requested_size: size ?? undefined,
    p_note: note ?? undefined,
  })
  if (error || number == null) {
    const msg = error?.message ?? ""
    if (msg.includes("phone")) return { ok: false, error: "phone" }
    if (msg.includes("name")) return { ok: false, error: "name" }
    if (msg.includes("date")) return { ok: false, error: "date" }
    if (msg.includes("not found")) return { ok: false, error: "unavailable" }
    return { ok: false, error: "generic" }
  }

  // Pre-filled WhatsApp message to the shop, in Darija. The customer presses send.
  const [shop, title] = await Promise.all([
    getShop(),
    kind === "outfit"
      ? getOutfits().then((all) => all.find((o) => o.id === id)?.name_ar)
      : getPacks().then((all) => all.find((p) => p.id === id)?.name_ar),
  ])
  const [y, m, d] = date.split("-")
  const text = [
    "السلام عليكم 👋",
    `بغيت نكري: ${title ?? ""}`,
    `نهار العرس: ${d}/${m}/${y}`,
    `المقاس: ${size ?? "غادي نقيس فالمحل"}`,
    `السمية: ${name}`,
    `رقم الطلب: #${number}`,
  ].join("\n")

  return { ok: true, number, whatsappHref: shop.wa(text) }
}

import "server-only"
import { createClient } from "@/lib/supabase/server"
import { photoUrl } from "@/lib/outfits"
import type { Database } from "@/lib/database.types"

export type OrderStatus = Database["public"]["Enums"]["order_status"]

export const STATUS_LABEL: Record<OrderStatus, string> = {
  new: "جديد",
  confirmed: "مؤكد",
  out: "عند الزبون",
  returned: "مُرجع",
  cancelled: "ملغى",
}

const ORDER_SELECT = `id, number, customer_name, phone, wedding_date, pickup_date, return_date, status, price, deposit, created_at,
  items:order_items(requested_size, outfit:outfits(name_ar, photos:outfit_photos(path, sort)), pack:packs(name_ar))`

type RawOrder = {
  id: string
  number: number
  customer_name: string
  phone: string
  wedding_date: string
  pickup_date: string
  return_date: string
  status: OrderStatus
  price: number | null
  deposit: number | null
  created_at: string
  items: {
    requested_size: string | null
    outfit: { name_ar: string; photos: { path: string; sort: number }[] } | null
    pack: { name_ar: string } | null
  }[]
}

function shape(o: RawOrder) {
  const packName = o.items.find((i) => i.pack)?.pack?.name_ar
  const outfitNames = [...new Set(o.items.map((i) => i.outfit?.name_ar).filter(Boolean))] as string[]
  const firstPhoto = o.items
    .flatMap((i) => [...(i.outfit?.photos ?? [])].sort((a, b) => a.sort - b.sort).slice(0, 1))
    .at(0)
  const size = o.items.map((i) => i.requested_size).find(Boolean) ?? null
  return {
    ...o,
    title: packName ?? outfitNames.join(" + "),
    thumbUrl: firstPhoto ? photoUrl(firstPhoto.path) : null,
    size,
  }
}

export type OrderRow = ReturnType<typeof shape>

export async function getDashboard(today: string, range: { from: string; to: string }) {
  const supabase = await createClient()
  const [fresh, pickups, returns, latest, outItems, pieces] = await Promise.all([
    supabase.from("orders").select(ORDER_SELECT).eq("status", "new").order("created_at", { ascending: false }),
    supabase.from("orders").select(ORDER_SELECT).gte("pickup_date", range.from).lte("pickup_date", range.to).in("status", ["confirmed", "out"]).order("pickup_date").order("number"),
    supabase.from("orders").select(ORDER_SELECT).gte("return_date", range.from).lte("return_date", range.to).in("status", ["out", "returned"]).order("return_date").order("number"),
    supabase.from("orders").select(ORDER_SELECT).order("created_at", { ascending: false }).limit(10),
    supabase.from("order_items").select("id, orders!inner(status)", { count: "exact", head: true }).eq("orders.status", "out"),
    supabase.from("pieces").select("id", { count: "exact", head: true }).eq("active", true),
  ])
  for (const r of [fresh, pickups, returns, latest, outItems, pieces]) if (r.error) throw r.error

  return {
    newOrders: (fresh.data as unknown as RawOrder[]).map(shape),
    // In the chosen period (stat cards); the "today" card filters these to today.
    pickups: (pickups.data as unknown as RawOrder[]).map(shape),
    returns: (returns.data as unknown as RawOrder[]).map(shape),
    latest: (latest.data as unknown as RawOrder[]).map(shape),
    piecesOut: outItems.count ?? 0,
    piecesTotal: pieces.count ?? 0,
  }
}

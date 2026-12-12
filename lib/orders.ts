import "server-only"
import { createClient } from "@/lib/supabase/server"
import { photoUrl } from "@/lib/outfits"
import type { Database } from "@/lib/database.types"
import { busyPieces } from "@/lib/order-rules"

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

export const ORDER_STATUSES: OrderStatus[] = ["new", "confirmed", "out", "returned", "cancelled"]

/**
 * Admin search text → PostgREST or() filter on orders (name, phone, number), or null when too short.
 * Characters that could break out of the filter are removed.
 */
export function orderSearch(raw: string) {
  const q = raw.replace(/[,()%*\\:"']/g, " ").trim().slice(0, 60)
  const number = q.replace(/^#/, "")
  const isNumber = /^\d{1,9}$/.test(number)
  if (q.length < 2 && !isNumber) return null
  const filters = [`customer_name.ilike.%${q}%`, `phone.ilike.%${q.replace(/\s/g, "")}%`]
  if (isNumber) filters.push(`number.eq.${number}`)
  return { q, filter: filters.join(",") }
}

export type When = "upcoming" | "past" | "all"
export const PAGE_SIZE = 20

export type OrdersQuery = { status: OrderStatus | "all"; q: string; when: When; page: number }

export function parseOrdersQuery(sp: Record<string, string | string[] | undefined>): OrdersQuery {
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? ""
  const status = one(sp.status)
  const when = one(sp.when)
  const page = Number.parseInt(one(sp.page), 10)
  return {
    status: (ORDER_STATUSES as string[]).includes(status) ? (status as OrderStatus) : "all",
    q: one(sp.q).slice(0, 60),
    when: when === "upcoming" || when === "past" ? when : "all",
    page: Number.isFinite(page) && page > 1 ? Math.min(page, 500) : 1,
  }
}

/**
 * One page of orders plus a count per status tab (with the same search and date filter).
 * "upcoming" = still to come back to the shop (return date today or later), soonest wedding first.
 */
export async function listOrders(query: OrdersQuery, today: string) {
  const supabase = await createClient()
  const search = query.q ? orderSearch(query.q) : null

  const count = (status: OrderStatus | "all") => {
    let b = supabase.from("orders").select("id", { count: "exact", head: true })
    if (status !== "all") b = b.eq("status", status)
    if (search) b = b.or(search.filter)
    if (query.when === "upcoming") b = b.gte("return_date", today)
    if (query.when === "past") b = b.lt("return_date", today)
    return b
  }

  let rows = supabase.from("orders").select(ORDER_SELECT)
  if (query.status !== "all") rows = rows.eq("status", query.status)
  if (search) rows = rows.or(search.filter)
  if (query.when === "upcoming") rows = rows.gte("return_date", today).order("wedding_date").order("number")
  else if (query.when === "past") rows = rows.lt("return_date", today).order("wedding_date", { ascending: false })
  else rows = rows.order("created_at", { ascending: false })
  const from = (query.page - 1) * PAGE_SIZE
  rows = rows.range(from, from + PAGE_SIZE - 1)

  const tabs = ["all", ...ORDER_STATUSES] as const
  const [list, ...counts] = await Promise.all([rows, ...tabs.map(count)])
  if (list.error) throw list.error
  for (const c of counts) if (c.error) throw c.error

  const tabCounts = Object.fromEntries(tabs.map((t, i) => [t, counts[i].count ?? 0])) as Record<(typeof tabs)[number], number>
  return {
    rows: (list.data as unknown as RawOrder[]).map(shape),
    total: tabCounts[query.status],
    counts: tabCounts,
  }
}

/** One order with its items, each item's pieces and which of them another order holds on these dates. */
export async function getOrder(id: string, today: string) {
  const supabase = await createClient()
  const { data: o, error } = await supabase
    .from("orders")
    .select(
      `id, number, customer_name, phone, wedding_date, pickup_date, return_date, status, price, deposit, note, admin_note, created_at,
       items:order_items(id, requested_size, piece_id,
         outfit:outfits(id, name_ar, price_from, deposit, photos:outfit_photos(path, sort), pieces(id, size, label, active)),
         pack:packs(id, name_ar, price, deposit))`,
    )
    .eq("id", id)
    .maybeSingle()
  if (error) throw error
  if (!o) return null

  const pieceIds = o.items.flatMap((i) => i.outfit?.pieces.map((p) => p.id) ?? [])
  const busy = await busyPieces(supabase, pieceIds, { from: o.pickup_date, to: o.return_date }, o.id, today)
  const sizeOrder = (a: string, b: string) => a.localeCompare(b, "fr", { numeric: true })

  const items = o.items.map((i) => {
    const photo = [...(i.outfit?.photos ?? [])].sort((a, b) => a.sort - b.sort)[0]
    const pieces = (i.outfit?.pieces ?? [])
      .filter((p) => p.active || p.id === i.piece_id)
      .sort((a, b) => sizeOrder(a.size, b.size) || (a.label ?? "").localeCompare(b.label ?? ""))
      .map((p) => ({
        id: p.id,
        size: p.size,
        label: p.label,
        busyBy: busy.get(p.id) ?? null,
        // Another item of this same order (a pack with two outfits can't share a piece, but keep it explicit).
        usedHere: o.items.some((x) => x.id !== i.id && x.piece_id === p.id),
      }))
    return {
      id: i.id,
      requestedSize: i.requested_size,
      pieceId: i.piece_id,
      outfit: i.outfit ? { id: i.outfit.id, name: i.outfit.name_ar, thumbUrl: photo ? photoUrl(photo.path) : null } : null,
      pack: i.pack,
      pieces,
    }
  })

  const pack = items.find((i) => i.pack)?.pack ?? null
  // Catalogue price, shown as a hint while the order has none: the pack's, or the sum of its outfits'.
  const sum = (k: "price_from" | "deposit") => {
    const v = o.items.map((i) => i.outfit?.[k])
    return v.every((n) => n != null) ? v.reduce<number>((a, n) => a + (n ?? 0), 0) : null
  }
  const suggested = pack ? { price: pack.price, deposit: pack.deposit } : { price: sum("price_from"), deposit: sum("deposit") }
  return { ...o, items, pack, suggested, title: pack?.name_ar ?? items.map((i) => i.outfit?.name ?? "—").join(" + ") }
}

export type OrderDetail = NonNullable<Awaited<ReturnType<typeof getOrder>>>

export type CalendarKind = "pickup" | "wedding" | "return"
export type CalendarEvent = { kind: CalendarKind; order: OrderRow }

/**
 * Pickups, weddings and returns between `from` and `to` (inclusive), by day. Cancelled orders are left out.
 * An order's dates are pickup ≤ wedding ≤ return, so every order with an event in range overlaps it.
 */
export async function getCalendar(from: string, to: string) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("orders")
    .select(ORDER_SELECT)
    .neq("status", "cancelled")
    .lte("pickup_date", to)
    .gte("return_date", from)
    .order("number")
  if (error) throw error

  const days = new Map<string, CalendarEvent[]>()
  const add = (day: string, kind: CalendarKind, order: OrderRow) => {
    if (day < from || day > to) return
    days.set(day, [...(days.get(day) ?? []), { kind, order }])
  }
  for (const o of (data as unknown as RawOrder[]).map(shape)) {
    add(o.pickup_date, "pickup", o)
    add(o.wedding_date, "wedding", o)
    add(o.return_date, "return", o)
  }
  const rank: Record<CalendarKind, number> = { pickup: 0, wedding: 1, return: 2 }
  for (const list of days.values()) list.sort((a, b) => rank[a.kind] - rank[b.kind] || a.order.number - b.order.number)
  return days
}

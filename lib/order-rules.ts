import "server-only"
import type { createClient } from "@/lib/supabase/server"

type Db = Awaited<ReturnType<typeof createClient>>
type Window = { from: string; to: string }

/** Statuses in which an order holds its pieces (same rule as the outfit_availability SQL function). */
export const BLOCKING = ["confirmed", "out"] as const

export type OrderIssue = { item: string; problem: "unassigned" | "busy"; other?: number }

/**
 * Pieces (of `pieceIds`) held by another confirmed/out order whose dates overlap `win` (both ends
 * included). An order that is out counts until its return date or today, whichever is later, like
 * outfit_availability. Returns pieceId → number of the order holding it.
 */
export async function busyPieces(db: Db, pieceIds: string[], win: Window, excludeOrderId: string, today: string) {
  const busy = new Map<string, number>()
  if (pieceIds.length === 0) return busy
  const { data, error } = await db
    .from("order_items")
    .select("piece_id, o:orders!inner(id, number, status, pickup_date, return_date)")
    .in("piece_id", pieceIds)
    .in("o.status", [...BLOCKING])
    .lte("o.pickup_date", win.to)
    .neq("o.id", excludeOrderId)
  if (error) throw error
  for (const row of data) {
    const o = row.o
    const end = o.status === "out" && o.return_date < today ? today : o.return_date
    if (row.piece_id && end >= win.from) busy.set(row.piece_id, o.number)
  }
  return busy
}

/**
 * Gives each item without a piece a free piece of the requested size, if there is one.
 * Items with no requested size ("will measure in shop", pack shoes) are left for the admin.
 */
export async function autoAssign(db: Db, orderId: string, today: string) {
  const order = await loadForCheck(db, orderId)
  if (!order) return
  const todo = order.items.filter((i) => !i.piece_id && i.requested_size && i.outfit)
  if (todo.length === 0) return

  const candidates = todo.flatMap((i) => i.outfit!.pieces.filter((p) => p.active && p.size === i.requested_size))
  const busy = await busyPieces(db, candidates.map((p) => p.id), win(order), order.id, today)
  const taken = new Set(order.items.map((i) => i.piece_id).filter(Boolean))

  for (const item of todo) {
    const piece = item.outfit!.pieces
      .filter((p) => p.active && p.size === item.requested_size && !busy.has(p.id) && !taken.has(p.id))
      .sort((a, b) => (a.label ?? "").localeCompare(b.label ?? ""))[0]
    if (!piece) continue
    const { error } = await db.from("order_items").update({ piece_id: piece.id }).eq("id", item.id).is("piece_id", null)
    if (error) throw error
    taken.add(piece.id)
  }
}

/** What would stop this order from holding its pieces: items without a piece, and pieces another order holds. */
export async function orderIssues(db: Db, orderId: string, today: string, dates?: Window): Promise<OrderIssue[]> {
  const order = await loadForCheck(db, orderId)
  if (!order) return []
  const assigned = order.items.map((i) => i.piece_id).filter((id): id is string => !!id)
  const busy = await busyPieces(db, assigned, dates ?? win(order), order.id, today)

  const issues: OrderIssue[] = []
  for (const item of order.items) {
    const name = item.outfit?.name_ar ?? "لباس محذوف"
    if (!item.piece_id) issues.push({ item: name, problem: "unassigned" })
    else if (busy.has(item.piece_id)) issues.push({ item: name, problem: "busy", other: busy.get(item.piece_id) })
  }
  return issues
}

const win = (o: { pickup_date: string; return_date: string }) => ({ from: o.pickup_date, to: o.return_date })

async function loadForCheck(db: Db, orderId: string) {
  const { data, error } = await db
    .from("orders")
    .select(
      "id, pickup_date, return_date, items:order_items(id, requested_size, piece_id, outfit:outfits(name_ar, pieces(id, size, label, active)))",
    )
    .eq("id", orderId)
    .maybeSingle()
  if (error) throw error
  return data
}

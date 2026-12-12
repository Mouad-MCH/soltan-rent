"use server"

import { redirect } from "next/navigation"
import { refresh } from "next/cache"
import { requireAdmin } from "@/lib/auth"
import { createClient } from "@/lib/supabase/server"
import { shopToday } from "@/lib/format"
import { autoAssign, BLOCKING, busyPieces, orderIssues, type OrderIssue } from "@/lib/order-rules"
import type { OrderStatus } from "@/lib/orders"

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const DATE = /^\d{4}-\d{2}-\d{2}$/

// Which status each status may move to.
const NEXT: Record<OrderStatus, OrderStatus[]> = {
  new: ["confirmed", "cancelled"],
  confirmed: ["out", "cancelled", "new"],
  out: ["returned", "confirmed"],
  returned: ["out"],
  cancelled: ["new"],
}

const holds = (s: OrderStatus) => (BLOCKING as readonly string[]).includes(s)

/**
 * Moves an order to `status`. Moving into confirmed/out first gives unassigned items a free piece
 * of the requested size; if an item still has no piece, or a piece is held by another order on
 * these dates, nothing changes and the issues are returned, unless `force` is set.
 */
export async function setOrderStatus(
  orderId: string,
  status: OrderStatus,
  force = false,
): Promise<{ error?: string; issues?: OrderIssue[] }> {
  await requireAdmin()
  if (!UUID.test(orderId) || !(status in NEXT)) return { error: "طلب غير صالح." }

  const supabase = await createClient()
  const { data: order } = await supabase.from("orders").select("status").eq("id", orderId).maybeSingle()
  if (!order) return { error: "الطلب غير موجود." }
  if (!NEXT[order.status].includes(status)) return { error: "لا يمكن تغيير الحالة بهذا الشكل." }

  if (holds(status)) {
    const today = shopToday()
    await autoAssign(supabase, orderId, today)
    const issues = await orderIssues(supabase, orderId, today)
    if (issues.length > 0 && !force) {
      refresh() // show the pieces that were assigned automatically
      return { issues }
    }
  }

  // Only move it if nobody changed it in the meantime.
  const { data, error } = await supabase
    .from("orders")
    .update({ status })
    .eq("id", orderId)
    .eq("status", order.status)
    .select("id")
  if (error || !data?.length) return { error: "تعذر تغيير الحالة. حدّث الصفحة وحاول مجدداً." }
  refresh()
  return {}
}

/** Sets (or clears) the piece given to an order item. A piece another order holds on these dates is refused. */
export async function assignPiece(itemId: string, pieceId: string | null): Promise<{ error?: string }> {
  await requireAdmin()
  if (!UUID.test(itemId) || (pieceId !== null && !UUID.test(pieceId))) return { error: "طلب غير صالح." }

  const supabase = await createClient()
  const { data: item } = await supabase
    .from("order_items")
    .select("id, outfit_id, order:orders!inner(id, pickup_date, return_date, items:order_items(id, piece_id))")
    .eq("id", itemId)
    .maybeSingle()
  if (!item) return { error: "العنصر غير موجود." }

  if (pieceId) {
    const { data: piece } = await supabase.from("pieces").select("outfit_id").eq("id", pieceId).maybeSingle()
    if (!piece || piece.outfit_id !== item.outfit_id) return { error: "هذه القطعة لا تخص هذا اللباس." }
    if (item.order.items.some((x) => x.id !== itemId && x.piece_id === pieceId))
      return { error: "هذه القطعة مستعملة في نفس الطلب." }
    const busy = await busyPieces(
      supabase,
      [pieceId],
      { from: item.order.pickup_date, to: item.order.return_date },
      item.order.id,
      shopToday(),
    )
    if (busy.has(pieceId)) return { error: `هذه القطعة محجوزة في الطلب #${busy.get(pieceId)} في نفس الفترة.` }
  }

  const { error } = await supabase.from("order_items").update({ piece_id: pieceId }).eq("id", itemId)
  if (error) return { error: "تعذر حفظ القطعة." }
  refresh()
  return {}
}

export type DetailsState = { ok?: boolean; error?: string; issues?: OrderIssue[] }

/** Customer, dates, price, deposit and internal note. */
export async function updateOrderDetails(_prev: DetailsState, form: FormData): Promise<DetailsState> {
  await requireAdmin()
  const text = (k: string) => String(form.get(k) ?? "").trim()
  const id = text("id")
  if (!UUID.test(id)) return { error: "طلب غير صالح." }

  const name = text("customer_name")
  const phone = text("phone").replace(/[\s.\-()]/g, "")
  const wedding = text("wedding_date")
  const pickup = text("pickup_date")
  const ret = text("return_date")
  const money = (k: string) => {
    const v = text(k).replace(/\s/g, "")
    if (v === "") return null
    const n = Number(v)
    return Number.isInteger(n) && n >= 0 && n <= 1_000_000 ? n : Number.NaN
  }
  const price = money("price")
  const deposit = money("deposit")
  const adminNote = text("admin_note").slice(0, 1000) || null

  if (name.length < 2 || name.length > 80) return { error: "الاسم يجب أن يكون بين 2 و 80 حرفاً." }
  if (!/^\+?[0-9]{9,15}$/.test(phone)) return { error: "رقم الهاتف غير صحيح." }
  if (![wedding, pickup, ret].every((d) => DATE.test(d))) return { error: "التواريخ غير صحيحة." }
  if (!(pickup <= wedding && wedding <= ret)) return { error: "يجب أن يكون الاستلام قبل العرس والإرجاع بعده." }
  if (Number.isNaN(price) || Number.isNaN(deposit)) return { error: "الثمن والعربون يجب أن يكونا أرقاماً صحيحة." }

  const supabase = await createClient()
  const { data: order } = await supabase.from("orders").select("status, pickup_date, return_date").eq("id", id).maybeSingle()
  if (!order) return { error: "الطلب غير موجود." }

  // New dates must not run into another order holding the same pieces.
  if (holds(order.status) && (pickup !== order.pickup_date || ret !== order.return_date)) {
    const issues = (await orderIssues(supabase, id, shopToday(), { from: pickup, to: ret })).filter((i) => i.problem === "busy")
    if (issues.length > 0) return { error: "التواريخ الجديدة تتداخل مع طلب آخر يستعمل نفس القطع.", issues }
  }

  const { error } = await supabase
    .from("orders")
    .update({
      customer_name: name,
      phone,
      wedding_date: wedding,
      pickup_date: pickup,
      return_date: ret,
      price,
      deposit,
      admin_note: adminNote,
    })
    .eq("id", id)
  if (error) return { error: "تعذر حفظ التغييرات." }
  refresh()
  return { ok: true }
}

/** Only cancelled orders can be deleted (spam, duplicates). */
export async function deleteOrder(orderId: string): Promise<{ error?: string }> {
  await requireAdmin()
  if (!UUID.test(orderId)) return { error: "طلب غير صالح." }
  const supabase = await createClient()
  const { data, error } = await supabase.from("orders").delete().eq("id", orderId).eq("status", "cancelled").select("id")
  if (error || !data?.length) return { error: "لا يمكن حذف إلا الطلبات الملغاة." }
  redirect("/admin/orders")
}

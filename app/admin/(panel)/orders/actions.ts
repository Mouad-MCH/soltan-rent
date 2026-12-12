"use server"

import { refresh } from "next/cache"
import { requireAdmin } from "@/lib/auth"
import { createClient } from "@/lib/supabase/server"
import type { OrderStatus } from "@/lib/orders"

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

// Which status each status may move to.
const NEXT: Record<OrderStatus, OrderStatus[]> = {
  new: ["confirmed", "cancelled"],
  confirmed: ["out", "cancelled", "new"],
  out: ["returned", "confirmed"],
  returned: ["out"],
  cancelled: ["new"],
}

export async function setOrderStatus(orderId: string, status: OrderStatus): Promise<{ error?: string }> {
  await requireAdmin()
  if (!UUID.test(orderId) || !(status in NEXT)) return { error: "طلب غير صالح." }

  const supabase = await createClient()
  const { data: order } = await supabase.from("orders").select("status").eq("id", orderId).maybeSingle()
  if (!order) return { error: "الطلب غير موجود." }
  if (!NEXT[order.status].includes(status)) return { error: "لا يمكن تغيير الحالة بهذا الشكل." }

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

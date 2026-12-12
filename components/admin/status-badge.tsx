import { cn } from "@/lib/utils"
import type { OrderStatus } from "@/lib/orders"

const LABEL: Record<OrderStatus, string> = {
  new: "جديد",
  confirmed: "مؤكد",
  out: "عند الزبون",
  returned: "مُرجع",
  cancelled: "ملغى",
}

const STYLE: Record<OrderStatus, string> = {
  new: "bg-[#EEF4FF] text-[#2F5FD0]",
  confirmed: "bg-[var(--gold-bg)] text-[#9A7525]",
  out: "bg-[#F3EEFF] text-[#6E4BD8]",
  returned: "bg-[#EAF7EF] text-[#1F8A4C]",
  cancelled: "bg-[#F2F1EF] text-[#7D786F]",
}

export function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-[5px] rounded-full px-2.5 py-0.5 text-xs font-bold before:size-1.5 before:rounded-full before:bg-current",
        STYLE[status],
      )}
    >
      {LABEL[status]}
    </span>
  )
}

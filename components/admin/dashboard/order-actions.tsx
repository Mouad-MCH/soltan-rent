"use client"

import { useRouter } from "next/navigation"
import { useTransition } from "react"
import { MessageCircle } from "lucide-react"
import { toast } from "sonner"
import { setOrderStatus } from "@/app/admin/(panel)/orders/actions"
import { toastIssues } from "@/components/admin/orders/order-controls"
import { cn } from "@/lib/utils"

const btn =
  "inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border bg-card px-[11px] text-[12.5px] font-bold disabled:opacity-50"

export function NewOrderActions({ id, whatsapp }: { id: string; whatsapp: string }) {
  const [pending, start] = useTransition()
  const router = useRouter()
  const set = (status: "confirmed" | "cancelled") =>
    start(async () => {
      const { error, issues } = await setOrderStatus(id, status)
      if (error) toast.error(error)
      else if (issues) toastIssues(id, issues, router.push)
      else toast.success(status === "confirmed" ? "تم قبول الطلب." : "تم رفض الطلب.")
    })

  return (
    <div className="ms-auto flex gap-1.5">
      <a href={whatsapp} target="_blank" rel="noreferrer" title="واتساب" aria-label="واتساب" className={cn(btn, "w-8 px-0 text-[#1a9e4b]")}>
        <MessageCircle className="size-4" />
      </a>
      <button type="button" className={btn} disabled={pending} onClick={() => set("cancelled")}>
        رفض
      </button>
      <button
        type="button"
        className={cn(btn, "border-[var(--noir)] bg-[var(--noir)] text-white")}
        disabled={pending}
        onClick={() => set("confirmed")}
      >
        قبول
      </button>
    </div>
  )
}

/** Today list tick: pickup → "out", return → "returned". Unticking moves it back. */
export function TodayCheck({
  id,
  done,
  kind,
}: {
  id: string
  done: boolean
  kind: "pickup" | "return"
}) {
  const [pending, start] = useTransition()
  const router = useRouter()
  const next = kind === "pickup" ? (done ? "confirmed" : "out") : done ? "out" : "returned"
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={done}
      aria-label={kind === "pickup" ? "تم الاستلام" : "تم الإرجاع"}
      disabled={pending}
      onClick={() =>
        start(async () => {
          const { error, issues } = await setOrderStatus(id, next)
          if (error) toast.error(error)
          else if (issues) toastIssues(id, issues, router.push)
        })
      }
      className={cn(
        "grid size-[18px] shrink-0 place-items-center rounded-[5px] border-[1.5px] border-[#cfcac0] disabled:opacity-50",
        done && "border-[var(--noir)] bg-[var(--noir)] text-white",
      )}
    >
      {done && (
        <svg viewBox="0 0 24 24" className="size-3" fill="none" stroke="currentColor" strokeWidth={3}>
          <path d="M20 6 9 17l-5-5" />
        </svg>
      )}
    </button>
  )
}

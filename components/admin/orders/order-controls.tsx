"use client"

import { useState, useTransition } from "react"
import { Trash2 } from "lucide-react"
import { toast } from "sonner"
import { assignPiece, deleteOrder, setOrderStatus } from "@/app/admin/(panel)/orders/actions"
import { Button } from "@/components/ui/button"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectSeparator, SelectTrigger, SelectValue } from "@/components/ui/select"
import { cn } from "@/lib/utils"
import type { OrderIssue } from "@/lib/order-rules"
import type { OrderStatus } from "@/lib/orders"

export function issueText(i: OrderIssue) {
  return i.problem === "unassigned"
    ? `${i.item}: لم تُحدَّد القطعة بعد`
    : `${i.item}: القطعة محجوزة في الطلب #${i.other} في نفس الفترة`
}

/** Buttons for the moves allowed from the current status, most common first. */
const ACTIONS: Record<OrderStatus, { to: OrderStatus; label: string; primary?: boolean; danger?: boolean }[]> = {
  new: [
    { to: "confirmed", label: "تأكيد الطلب", primary: true },
    { to: "cancelled", label: "رفض الطلب", danger: true },
  ],
  confirmed: [
    { to: "out", label: "سُلّم للزبون", primary: true },
    { to: "new", label: "إرجاع إلى «جديد»" },
    { to: "cancelled", label: "إلغاء الطلب", danger: true },
  ],
  out: [
    { to: "returned", label: "تم الإرجاع", primary: true },
    { to: "confirmed", label: "لم يُسلَّم بعد" },
  ],
  returned: [{ to: "out", label: "لم يُرجَع بعد" }],
  cancelled: [{ to: "new", label: "إعادة فتح الطلب" }],
}

const DONE: Record<OrderStatus, string> = {
  new: "رجع الطلب إلى «جديد».",
  confirmed: "تم تأكيد الطلب.",
  out: "سُجّل التسليم.",
  returned: "سُجّل الإرجاع.",
  cancelled: "تم إلغاء الطلب.",
}

/** `row`: buttons side by side on a grey track (calendar panel); default: stacked full-width buttons. */
export function StatusActions({ id, status, row = false }: { id: string; status: OrderStatus; row?: boolean }) {
  const [pending, start] = useTransition()
  const [blocked, setBlocked] = useState<{ to: OrderStatus; issues: OrderIssue[] } | null>(null)

  const move = (to: OrderStatus, force = false) =>
    start(async () => {
      const res = await setOrderStatus(id, to, force)
      if (res.error) toast.error(res.error)
      else if (res.issues) setBlocked({ to, issues: res.issues })
      else {
        setBlocked(null)
        toast.success(DONE[to])
      }
    })

  return (
    <>
      <div className={row ? "grid auto-cols-fr grid-flow-col gap-1 rounded-xl bg-muted p-1" : "grid gap-2"}>
        {ACTIONS[status].map((a) => (
          <Button
            key={a.to}
            variant={a.primary ? "default" : row ? "ghost" : "outline"}
            className={cn("w-full", row && "h-10 rounded-lg", a.danger && "text-destructive")}
            disabled={pending}
            onClick={() => move(a.to)}
          >
            {a.label}
          </Button>
        ))}
      </div>

      <AlertDialog open={!!blocked} onOpenChange={(open) => !open && setBlocked(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>انتبه قبل {blocked?.to === "out" ? "التسليم" : "التأكيد"}</AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="grid gap-3 text-start">
                <ul className="grid list-disc gap-1 ps-5">
                  {blocked?.issues.map((i, n) => <li key={n}>{issueText(i)}</li>)}
                </ul>
                <p>
                  القطع التي كانت متاحة بالمقاس المطلوب حُدّدت تلقائياً. اختر القطع الناقصة من «المطلوب» أولاً، وإلا
                  فالموقع سيستمر في عرض هذه المقاسات كمتاحة.
                </p>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>اختيار القطع أولاً</AlertDialogCancel>
            <AlertDialogAction
              variant="outline"
              disabled={pending}
              onClick={(e) => {
                e.preventDefault()
                if (blocked) move(blocked.to, true)
              }}
            >
              متابعة رغم ذلك
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}

type PieceOption = { id: string; size: string; label: string | null; busyBy: number | null; usedHere: boolean }

const NONE = "none"

export function PiecePicker({
  itemId,
  pieceId,
  requestedSize,
  pieces,
}: {
  itemId: string
  pieceId: string | null
  requestedSize: string | null
  pieces: PieceOption[]
}) {
  const [pending, start] = useTransition()
  const [value, setValue] = useState(pieceId ?? NONE)
  const [prev, setPrev] = useState(pieceId)
  if (prev !== pieceId) {
    setPrev(pieceId)
    setValue(pieceId ?? NONE)
  }

  const requested = pieces.filter((p) => p.size === requestedSize)
  const others = pieces.filter((p) => p.size !== requestedSize)
  const current = pieces.find((p) => p.id === pieceId)

  const change = (next: string) => {
    const before = value
    setValue(next)
    start(async () => {
      const res = await assignPiece(itemId, next === NONE ? null : next)
      if (res.error) {
        setValue(before)
        toast.error(res.error)
      }
    })
  }

  if (pieces.length === 0) {
    return <p className="text-sm text-muted-foreground">لا توجد قطع مسجلة لهذا اللباس. أضفها من صفحة الملابس.</p>
  }

  const option = (p: PieceOption) => (
    <SelectItem key={p.id} value={p.id} disabled={(p.busyBy !== null || p.usedHere) && p.id !== pieceId}>
      <span className="num">{p.size}</span>
      {p.label && <span className="text-muted-foreground" dir="ltr">{p.label}</span>}
      {p.busyBy !== null && <span className="text-xs text-destructive">محجوزة #{p.busyBy}</span>}
    </SelectItem>
  )

  return (
    <div className="grid gap-1.5">
      <Select value={value} onValueChange={change} disabled={pending}>
        <SelectTrigger className={cn("w-full", !pieceId && "border-amber-400 bg-amber-50")}>
          <SelectValue placeholder="اختر القطعة" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={NONE}>بدون قطعة</SelectItem>
          {requested.length > 0 && (
            <SelectGroup>
              <SelectSeparator />
              <SelectLabel>المقاس المطلوب</SelectLabel>
              {requested.map(option)}
            </SelectGroup>
          )}
          {others.length > 0 && (
            <SelectGroup>
              <SelectSeparator />
              <SelectLabel>{requested.length > 0 ? "مقاسات أخرى" : "القطع"}</SelectLabel>
              {others.map(option)}
            </SelectGroup>
          )}
        </SelectContent>
      </Select>
      {current?.busyBy != null && (
        <p className="text-xs text-destructive">هذه القطعة محجوزة أيضاً في الطلب #{current.busyBy} في نفس الفترة.</p>
      )}
    </div>
  )
}

export function DeleteOrderButton({ id, number }: { id: string; number: number }) {
  const [pending, start] = useTransition()
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="outline" className="w-full text-destructive" disabled={pending}>
          <Trash2 />
          حذف الطلب
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>حذف الطلب #{number}؟</AlertDialogTitle>
          <AlertDialogDescription>سيُحذف الطلب نهائياً. استعمل هذا فقط للطلبات المكررة أو غير الجدية.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>إلغاء</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            onClick={() =>
              start(async () => {
                const res = await deleteOrder(id)
                if (res?.error) toast.error(res.error)
              })
            }
          >
            حذف نهائياً
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

/** Toast for status moves made outside the order page (dashboard): issues send the admin to the order. */
export function toastIssues(id: string, issues: OrderIssue[], go: (href: string) => void) {
  toast.warning("لم يتغير الطلب: اختر القطع أولاً.", {
    description: issues.map(issueText).join(" · "),
    action: { label: "فتح الطلب", onClick: () => go(`/admin/orders/${id}`) },
  })
}


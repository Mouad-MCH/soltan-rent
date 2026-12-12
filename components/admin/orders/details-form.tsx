"use client"

import { startTransition, useActionState, useEffect } from "react"
import { toast } from "sonner"
import { updateOrderDetails, type DetailsState } from "@/app/admin/(panel)/orders/actions"
import { FormMessage } from "@/components/admin/form-message"
import { issueText } from "@/components/admin/orders/order-controls"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

type Values = {
  id: string
  customer_name: string
  phone: string
  wedding_date: string
  pickup_date: string
  return_date: string
  price: number | null
  deposit: number | null
  admin_note: string | null
}

export function DetailsForm({ order, suggested }: { order: Values; suggested: { price: number | null; deposit: number | null } }) {
  const [state, action, pending] = useActionState<DetailsState, FormData>(updateOrderDetails, {})

  // Submit by hand so React doesn't reset the fields when the server returns an error.
  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    startTransition(() => action(data))
  }

  useEffect(() => {
    if (state.ok) toast.success("تم حفظ التغييرات.")
  }, [state])

  return (
    // key: after a save the server values come back as the new defaults.
    <form onSubmit={submit} className="grid gap-5" key={JSON.stringify(order)}>
      <input type="hidden" name="id" value={order.id} />
      {state.error && (
        <div className="grid gap-1">
          <FormMessage error={state.error} />
          {state.issues?.map((i, n) => (
            <p key={n} className="px-3 text-sm text-destructive">
              {issueText(i)}
            </p>
          ))}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <Field label="اسم الزبون" id="customer_name">
          <Input id="customer_name" name="customer_name" defaultValue={order.customer_name} required minLength={2} maxLength={80} />
        </Field>
        <Field label="الهاتف" id="phone">
          <Input id="phone" name="phone" defaultValue={order.phone} required dir="ltr" inputMode="tel" className="num text-right" />
        </Field>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Field label="الاستلام" id="pickup_date">
          <Input id="pickup_date" name="pickup_date" type="date" defaultValue={order.pickup_date} required className="num" />
        </Field>
        <Field label="العرس" id="wedding_date">
          <Input id="wedding_date" name="wedding_date" type="date" defaultValue={order.wedding_date} required className="num" />
        </Field>
        <Field label="الإرجاع" id="return_date">
          <Input id="return_date" name="return_date" type="date" defaultValue={order.return_date} required className="num" />
        </Field>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Field label="الثمن (درهم)" id="price" hint={hint(order.price, suggested.price)}>
          <Input id="price" name="price" inputMode="numeric" defaultValue={order.price ?? ""} placeholder={placeholder(suggested.price)} className="num" />
        </Field>
        <Field label="العربون (درهم)" id="deposit" hint={hint(order.deposit, suggested.deposit)}>
          <Input id="deposit" name="deposit" inputMode="numeric" defaultValue={order.deposit ?? ""} placeholder={placeholder(suggested.deposit)} className="num" />
        </Field>
      </div>

      <Field label="ملاحظة داخلية" id="admin_note" hint="لا يراها الزبون.">
        <Textarea id="admin_note" name="admin_note" defaultValue={order.admin_note ?? ""} maxLength={1000} rows={3} />
      </Field>

      <div>
        <Button type="submit" disabled={pending}>
          {pending ? "جارٍ الحفظ…" : "حفظ التغييرات"}
        </Button>
      </div>
    </form>
  )
}

const placeholder = (n: number | null) => (n == null ? "—" : String(n))
const hint = (value: number | null, suggested: number | null) =>
  value == null && suggested != null ? `ثمن الكتالوج: ${suggested} درهم` : undefined

function Field({ label, id, hint, children }: { label: string; id: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="grid content-start gap-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  )
}

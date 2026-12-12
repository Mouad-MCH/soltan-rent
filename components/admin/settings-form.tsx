"use client"

import { startTransition, useActionState, useEffect } from "react"
import { ExternalLink } from "lucide-react"
import { toast } from "sonner"
import { saveSettings, type SettingsState } from "@/app/admin/(panel)/settings/actions"
import { FormMessage } from "@/components/admin/form-message"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

export type SettingsValues = {
  shop_name: string
  phone_primary: string | null
  phone_secondary: string | null
  whatsapp: string | null
  address: string | null
  maps_url: string | null
  instagram: string | null
  hours_fr: string | null
  hours_ar: string | null
  days_before: number
  days_after: number
}

export function SettingsForm({ settings }: { settings: SettingsValues }) {
  const [state, action, pending] = useActionState<SettingsState, FormData>(saveSettings, {})

  // Submit by hand so React doesn't reset the fields when the server returns an error.
  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    startTransition(() => action(data))
  }

  useEffect(() => {
    if (state.ok) toast.success("تم حفظ الإعدادات. الموقع محدَّث.")
  }, [state])

  const err = (field: string) => (state.field === field ? state.error : undefined)

  return (
    // key: after a save, the cleaned values (e.g. WhatsApp number with 212) come back as defaults.
    <form onSubmit={submit} className="grid gap-5" key={JSON.stringify(settings)}>
      {state.error && !state.field && <FormMessage error={state.error} />}

      <Card>
        <CardHeader>
          <CardTitle>المحل</CardTitle>
          <CardDescription>يظهر في الموقع، في قسم «اتصل بنا» وعلى الخريطة.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-5">
          <Field label="اسم المحل" id="shop_name" error={err("shop_name")}>
            <Input id="shop_name" name="shop_name" defaultValue={settings.shop_name} required maxLength={60} dir="ltr" className="text-right" />
          </Field>
          <Field label="العنوان" id="address" hint="كما يُكتب في خرائط Google، لتظهر الخريطة في المكان الصحيح.">
            <Input id="address" name="address" defaultValue={settings.address ?? ""} maxLength={200} dir="auto" />
          </Field>
          <Field
            label="رابط المحل في خرائط Google"
            id="maps_url"
            error={err("maps_url")}
            hint="في خرائط Google: افتح المحل ← مشاركة ← نسخ الرابط. اتركه فارغاً لاستعمال العنوان."
          >
            <Input id="maps_url" name="maps_url" type="url" defaultValue={settings.maps_url ?? ""} maxLength={500} dir="ltr" placeholder="https://maps.app.goo.gl/…" />
          </Field>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>التواصل</CardTitle>
          <CardDescription>رقم الواتساب هو الذي تصله طلبات الزبائن من الموقع.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-5 md:grid-cols-2">
          <Field label="رقم الواتساب" id="whatsapp" error={err("whatsapp")} hint={waHint(settings)}>
            <Input id="whatsapp" name="whatsapp" defaultValue={settings.whatsapp ?? ""} inputMode="tel" dir="ltr" className="num text-right" placeholder="06 12 34 56 78" />
          </Field>
          <Field label="إنستغرام" id="instagram" error={err("instagram")} hint="اسم الحساب فقط، أو رابط الحساب.">
            <Input id="instagram" name="instagram" defaultValue={settings.instagram ? `@${settings.instagram}` : ""} dir="ltr" className="text-right" placeholder="@…" />
          </Field>
          <Field label="الهاتف الرئيسي" id="phone_primary" error={err("phone_primary")}>
            <Input id="phone_primary" name="phone_primary" defaultValue={settings.phone_primary ?? ""} inputMode="tel" dir="ltr" className="num text-right" />
          </Field>
          <Field label="هاتف ثانٍ" id="phone_secondary" error={err("phone_secondary")}>
            <Input id="phone_secondary" name="phone_secondary" defaultValue={settings.phone_secondary ?? ""} inputMode="tel" dir="ltr" className="num text-right" />
          </Field>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>أوقات العمل</CardTitle>
          <CardDescription>إذا تُركت فارغة، يطلب الموقع من الزبون الاتصال لمعرفة الأوقات.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-5 md:grid-cols-2">
          <Field label="بالعربية" id="hours_ar">
            <Textarea id="hours_ar" name="hours_ar" defaultValue={settings.hours_ar ?? ""} maxLength={300} rows={2} placeholder="كل يوم من 10:00 إلى 22:00" />
          </Field>
          <Field label="بالفرنسية" id="hours_fr">
            <Textarea id="hours_fr" name="hours_fr" defaultValue={settings.hours_fr ?? ""} maxLength={300} rows={2} dir="ltr" placeholder="Tous les jours, 10h – 22h" />
          </Field>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>مدة الكراء</CardTitle>
          <CardDescription>
            تُحسب منها تواريخ الاستلام والإرجاع للطلبات الجديدة، وتُحجز القطعة طوال هذه المدة. الطلبات الموجودة لا تتغير.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-5 md:grid-cols-2">
          <Field label="الاستلام قبل العرس بـ (أيام)" id="days_before" error={err("days_before")}>
            <Input id="days_before" name="days_before" type="number" min={0} max={14} defaultValue={settings.days_before} required className="num" />
          </Field>
          <Field label="الإرجاع بعد العرس بـ (أيام)" id="days_after" error={err("days_after")}>
            <Input id="days_after" name="days_after" type="number" min={0} max={14} defaultValue={settings.days_after} required className="num" />
          </Field>
        </CardContent>
      </Card>

      <div className="flex items-center gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? "جارٍ الحفظ…" : "حفظ الإعدادات"}
        </Button>
        <Button variant="ghost" asChild>
          <a href="/ar#contact" target="_blank" rel="noreferrer">
            <ExternalLink />
            معاينة في الموقع
          </a>
        </Button>
      </div>
    </form>
  )
}

function waHint(s: SettingsValues) {
  if (s.whatsapp) return `يُستعمل كـ +${s.whatsapp}`
  if (s.phone_primary) return "فارغ: يُستعمل الهاتف الرئيسي."
  return "اكتب الرقم كما تكتبه عادة، مثلاً 0612345678."
}

function Field({
  label,
  id,
  hint,
  error,
  children,
}: {
  label: string
  id: string
  hint?: string
  error?: string
  children: React.ReactNode
}) {
  return (
    <div className={cn("grid content-start gap-2", error && "[&_input]:border-destructive")}>
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error ? (
        <p role="alert" className="text-xs text-destructive">
          {error}
        </p>
      ) : (
        hint && <p className="text-xs text-muted-foreground">{hint}</p>
      )}
    </div>
  )
}

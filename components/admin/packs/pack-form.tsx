"use client"

import { startTransition, useActionState, useEffect, useState } from "react"
import { Check, TriangleAlert } from "lucide-react"
import { toast } from "sonner"
import { savePack, type PackState } from "@/app/admin/(panel)/packs/actions"
import { FormMessage } from "@/components/admin/form-message"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

export type PackValues = {
  id: string
  name_fr: string
  name_ar: string
  description_fr: string | null
  description_ar: string | null
  price: number | null
  deposit: number | null
  featured: boolean
  published: boolean
  outfitIds: string[]
}

type Choice = {
  id: string
  name: string
  price: number | null
  deposit: number | null
  published: boolean
  category: { id: number; name_ar: string; sort: number } | null
  thumbUrl: string | null
  sizes: string[]
}

const fmt = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ")

export function PackForm({ pack, choices }: { pack?: PackValues; choices: Choice[] }) {
  const [state, action, pending] = useActionState<PackState, FormData>(savePack, {})
  const [selected, setSelected] = useState<string[]>(pack?.outfitIds ?? [])

  useEffect(() => {
    if (state.success) toast.success(state.success)
  }, [state])

  // Submit by hand so React doesn't reset the fields when the server returns an error.
  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    startTransition(() => action(data))
  }

  const toggle = (id: string) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]))

  const groups = Object.values(
    choices.reduce<Record<string, { name: string; sort: number; items: Choice[] }>>((acc, c) => {
      const key = String(c.category?.id ?? 0)
      acc[key] ??= { name: c.category?.name_ar ?? "بدون صنف", sort: c.category?.sort ?? 99, items: [] }
      acc[key].items.push(c)
      return acc
    }, {}),
  ).sort((a, b) => a.sort - b.sort)

  const chosen = choices.filter((c) => selected.includes(c.id))
  const sum = (k: "price" | "deposit") => (chosen.every((c) => c[k] != null) ? chosen.reduce((a, c) => a + (c[k] ?? 0), 0) : null)
  const totalPrice = sum("price")
  const totalDeposit = sum("deposit")
  const hidden = chosen.filter((c) => !c.published)
  const noPieces = chosen.filter((c) => c.sizes.length === 0)

  return (
    <form onSubmit={submit} className="grid items-start gap-5 xl:grid-cols-[1fr_340px]">
      {pack && <input type="hidden" name="id" value={pack.id} />}
      {selected.map((id) => (
        <input key={id} type="hidden" name="outfit_ids" value={id} />
      ))}

      <div className="grid gap-5">
        <FormMessage error={state.error} />

        <Card>
          <CardHeader>
            <CardTitle>المعلومات</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-5">
            <div className="grid gap-5 md:grid-cols-2">
              <Field label="الاسم بالعربية" id="name_ar">
                <Input id="name_ar" name="name_ar" defaultValue={pack?.name_ar} required maxLength={120} />
              </Field>
              <Field label="الاسم بالفرنسية" id="name_fr">
                <Input id="name_fr" name="name_fr" defaultValue={pack?.name_fr} required maxLength={120} dir="ltr" />
              </Field>
              <Field label="الوصف بالعربية" id="description_ar">
                <Textarea id="description_ar" name="description_ar" defaultValue={pack?.description_ar ?? ""} maxLength={500} rows={3} />
              </Field>
              <Field label="الوصف بالفرنسية" id="description_fr">
                <Textarea id="description_fr" name="description_fr" defaultValue={pack?.description_fr ?? ""} maxLength={500} rows={3} dir="ltr" />
              </Field>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>محتوى الباقة</CardTitle>
            <CardDescription>
              اختر الملابس التي تأتي مع الباقة. صورة الباقة في الموقع هي صورة أول لباس فيها، والمقاس يكون متاحاً فقط إذا
              كانت كل الملابس متاحة بهذا المقاس.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-6">
            {choices.length === 0 && <p className="text-sm text-muted-foreground">لا توجد ملابس بعد. أضفها من صفحة الملابس.</p>}
            {groups.map((g) => (
              <div key={g.name} className="grid gap-2.5">
                <h4 className="text-[13px] font-bold text-muted-foreground">{g.name}</h4>
                <div className="grid gap-2.5 sm:grid-cols-2 2xl:grid-cols-3">
                  {g.items.map((c) => {
                    const on = selected.includes(c.id)
                    return (
                      <button
                        key={c.id}
                        type="button"
                        aria-pressed={on}
                        onClick={() => toggle(c.id)}
                        className={cn(
                          "flex items-center gap-3 rounded-lg border p-2 text-start transition-colors hover:bg-muted/60",
                          on && "border-[var(--noir)] bg-muted/60 ring-1 ring-[var(--noir)]",
                        )}
                      >
                        <div className="relative h-14 w-11 shrink-0 overflow-hidden rounded-md bg-muted">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          {c.thumbUrl && <img src={c.thumbUrl} alt="" className="size-full object-cover" />}
                          {on && (
                            <span className="absolute inset-0 grid place-items-center bg-black/45 text-white">
                              <Check className="size-5" />
                            </span>
                          )}
                        </div>
                        <div className="min-w-0 grid gap-0.5">
                          <span className="truncate text-sm font-bold">{c.name}</span>
                          <span className="num text-xs text-muted-foreground">
                            {c.price != null ? `${fmt(c.price)} DH` : "بدون ثمن"}
                            {c.sizes.length > 0 ? ` · ${c.sizes.join(" ")}` : ""}
                          </span>
                          {!c.published && <span className="text-[11px] text-amber-700">مخفي من الموقع</span>}
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-5 xl:sticky xl:top-6">
        <Card>
          <CardHeader>
            <CardTitle>الثمن والنشر</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-5">
            <div className="grid gap-1 rounded-md bg-muted px-3 py-2.5 text-[13px]">
              <span className="text-muted-foreground">
                {chosen.length === 0 ? "لم تختر أي لباس بعد." : `${chosen.length} ${chosen.length === 1 ? "لباس" : "ملابس"} في الباقة`}
              </span>
              {chosen.length > 0 && totalPrice != null && (
                <span>
                  مجموع أثمنتها منفصلة: <b className="num">{fmt(totalPrice)} DH</b>
                  {totalDeposit != null && (
                    <>
                      {" "}· الضمان <b className="num">{fmt(totalDeposit)} DH</b>
                    </>
                  )}
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Field label="ثمن الباقة (درهم)" id="price">
                <Input id="price" name="price" inputMode="numeric" defaultValue={pack?.price ?? ""} className="num" />
              </Field>
              <Field label="الضمان (درهم)" id="deposit">
                <Input id="deposit" name="deposit" inputMode="numeric" defaultValue={pack?.deposit ?? ""} className="num" />
              </Field>
            </div>

            <Toggle name="featured" label="الباقة المميزة" hint="تظهر في الصفحة الرئيسية بعلامة «الأكثر طلباً» وفي أعلى الصفحة." defaultChecked={pack?.featured} />
            <Toggle name="published" label="منشورة في الموقع" hint="الزبائن يرونها ويمكنهم طلبها." defaultChecked={pack?.published} />

            {(hidden.length > 0 || noPieces.length > 0) && (
              <div className="grid gap-1.5 rounded-md bg-amber-50 px-3 py-2.5 text-[12.5px] text-amber-900">
                {hidden.length > 0 && (
                  <p className="flex gap-1.5">
                    <TriangleAlert className="mt-0.5 size-3.5 shrink-0" />
                    مخفي من الموقع، لن يظهر في صفحة الباقة: {hidden.map((c) => c.name).join("، ")}
                  </p>
                )}
                {noPieces.length > 0 && (
                  <p className="flex gap-1.5">
                    <TriangleAlert className="mt-0.5 size-3.5 shrink-0" />
                    بدون قطع مسجلة، لا يمكن تحديد قطعة له في الطلبات: {noPieces.map((c) => c.name).join("، ")}
                  </p>
                )}
              </div>
            )}

            <Button type="submit" disabled={pending} className="w-full">
              {pending ? "جارٍ الحفظ…" : pack ? "حفظ التغييرات" : "إنشاء الباقة"}
            </Button>
          </CardContent>
        </Card>
      </div>
    </form>
  )
}

function Toggle({ name, label, hint, defaultChecked }: { name: string; label: string; hint: string; defaultChecked?: boolean }) {
  return (
    <label className="flex items-start justify-between gap-4">
      <span className="grid gap-0.5">
        <span className="text-sm font-medium">{label}</span>
        <span className="text-xs text-muted-foreground">{hint}</span>
      </span>
      <Switch name={name} defaultChecked={defaultChecked} />
    </label>
  )
}

function Field({ label, id, children }: { label: string; id: string; children: React.ReactNode }) {
  return (
    <div className="grid content-start gap-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
    </div>
  )
}

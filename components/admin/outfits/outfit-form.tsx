"use client"

import { useActionState, useEffect } from "react"
import { toast } from "sonner"
import { saveOutfit } from "@/app/admin/(panel)/outfits/actions"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { FormMessage } from "@/components/admin/form-message"

type Category = { id: number; name_ar: string }

export type OutfitFormValues = {
  id: string
  name_fr: string
  name_ar: string
  category_id: number
  description_fr: string | null
  description_ar: string | null
  price_from: number | null
  deposit: number | null
  includes_fr: string[]
  includes_ar: string[]
  show_price: boolean
  published: boolean
}

export function OutfitForm({ categories, outfit }: { categories: Category[]; outfit?: OutfitFormValues }) {
  const [state, action, pending] = useActionState(saveOutfit, undefined)

  useEffect(() => {
    if (state?.success) toast.success(state.success)
  }, [state])

  return (
    <form action={action} className="grid gap-6">
      {outfit && <input type="hidden" name="id" value={outfit.id} />}
      <FormMessage error={state?.error} />

      <Card>
        <CardHeader>
          <CardTitle>المعلومات الأساسية</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-5">
          <div className="grid gap-5 md:grid-cols-2">
            <Field label="الاسم بالعربية" htmlFor="name_ar">
              <Input id="name_ar" name="name_ar" defaultValue={outfit?.name_ar} required maxLength={120} />
            </Field>
            <Field label="الاسم بالفرنسية" htmlFor="name_fr">
              <Input id="name_fr" name="name_fr" defaultValue={outfit?.name_fr} required maxLength={120} dir="ltr" />
            </Field>
          </div>
          <Field label="الصنف" htmlFor="category_id">
            <Select name="category_id" defaultValue={outfit ? String(outfit.category_id) : undefined} required>
              <SelectTrigger id="category_id" className="w-full md:w-72">
                <SelectValue placeholder="اختر الصنف" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((c) => (
                  <SelectItem key={c.id} value={String(c.id)}>
                    {c.name_ar}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <div className="grid gap-5 md:grid-cols-2">
            <Field label="الوصف بالعربية" htmlFor="description_ar">
              <Textarea id="description_ar" name="description_ar" rows={4} defaultValue={outfit?.description_ar ?? ""} />
            </Field>
            <Field label="الوصف بالفرنسية" htmlFor="description_fr">
              <Textarea id="description_fr" name="description_fr" rows={4} dir="ltr" defaultValue={outfit?.description_fr ?? ""} />
            </Field>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>الثمن وما يشمله</CardTitle>
          <CardDescription>الثمن لكل كراء بالدرهم. اترك الخانة فارغة إذا لم يُحدد بعد.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-5">
          <div className="grid gap-5 md:grid-cols-3">
            <Field label="ثمن الكراء (درهم)" htmlFor="price_from">
              <Input id="price_from" name="price_from" inputMode="numeric" pattern="[0-9 ]*" dir="ltr" defaultValue={outfit?.price_from ?? ""} />
            </Field>
            <Field label="الضمان (درهم)" htmlFor="deposit">
              <Input id="deposit" name="deposit" inputMode="numeric" pattern="[0-9 ]*" dir="ltr" defaultValue={outfit?.deposit ?? ""} />
            </Field>
            <div className="flex items-center gap-3 self-end pb-2">
              <Switch id="show_price" name="show_price" defaultChecked={outfit?.show_price ?? true} />
              <Label htmlFor="show_price">إظهار الثمن في الموقع</Label>
            </div>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            <Field label="ما يشمله بالعربية" htmlFor="includes_ar" hint="عنصر في كل سطر، مثلاً: الجاكيت، السروال، القميص">
              <Textarea id="includes_ar" name="includes_ar" rows={5} defaultValue={outfit?.includes_ar.join("\n")} />
            </Field>
            <Field label="ما يشمله بالفرنسية" htmlFor="includes_fr" hint="Un élément par ligne : Veste, Pantalon, Chemise">
              <Textarea id="includes_fr" name="includes_fr" rows={5} dir="ltr" defaultValue={outfit?.includes_fr.join("\n")} />
            </Field>
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-card p-4">
        <div className="flex items-center gap-3">
          <Switch id="published" name="published" defaultChecked={outfit?.published ?? false} />
          <div>
            <Label htmlFor="published">منشور في الموقع</Label>
            <p className="text-xs text-muted-foreground">إذا كان مخفياً لا يظهر للزبائن.</p>
          </div>
        </div>
        <Button type="submit" disabled={pending}>
          {pending ? "جارٍ الحفظ…" : outfit ? "حفظ التغييرات" : "إنشاء الزي"}
        </Button>
      </div>
    </form>
  )
}

function Field({
  label,
  htmlFor,
  hint,
  children,
}: {
  label: string
  htmlFor: string
  hint?: string
  children: React.ReactNode
}) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  )
}

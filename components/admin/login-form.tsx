"use client"

import { useActionState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { signIn } from "@/app/admin/(auth)/actions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { FormMessage } from "@/components/admin/form-message"

const URL_ERRORS: Record<string, string> = {
  not_admin: "هذا الحساب ليست له صلاحية الدخول إلى لوحة التحكم.",
  link_invalid: "الرابط غير صالح أو انتهت صلاحيته. اطلب رابطاً جديداً.",
}

export function LoginForm() {
  const params = useSearchParams()
  const [state, action, pending] = useActionState(signIn, undefined)
  const urlError = URL_ERRORS[params.get("error") ?? ""]

  return (
    <form action={action} className="grid gap-4">
      <input type="hidden" name="next" value={params.get("next") ?? ""} />
      <FormMessage error={state?.error ?? urlError} />
      <div className="grid gap-2">
        <Label htmlFor="email">البريد الإلكتروني</Label>
        <Input id="email" name="email" type="email" defaultValue={state?.email} key={state?.email} autoComplete="email" dir="ltr" required />
      </div>
      <div className="grid gap-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="password">كلمة المرور</Label>
          <Link href="/admin/forgot-password" className="text-sm text-muted-foreground hover:underline">
            نسيت كلمة المرور؟
          </Link>
        </div>
        <Input id="password" name="password" type="password" autoComplete="current-password" dir="ltr" required />
      </div>
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "جارٍ الدخول…" : "دخول"}
      </Button>
    </form>
  )
}

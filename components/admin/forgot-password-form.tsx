"use client"

import { useActionState } from "react"
import { requestPasswordReset } from "@/app/admin/(auth)/actions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { FormMessage } from "@/components/admin/form-message"

export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState(requestPasswordReset, undefined)

  return (
    <form action={action} className="grid gap-4">
      <FormMessage error={state?.error} success={state?.success} />
      <div className="grid gap-2">
        <Label htmlFor="email">البريد الإلكتروني</Label>
        <Input id="email" name="email" type="email" autoComplete="email" dir="ltr" required />
      </div>
      <Button type="submit" disabled={pending || !!state?.success} className="w-full">
        {pending ? "جارٍ الإرسال…" : "أرسل رابط التعيين"}
      </Button>
    </form>
  )
}

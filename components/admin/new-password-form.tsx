"use client"

import { useActionState } from "react"
import { updatePassword } from "@/app/admin/(auth)/actions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { FormMessage } from "@/components/admin/form-message"

export function NewPasswordForm({ submitLabel = "حفظ كلمة المرور" }: { submitLabel?: string }) {
  const [state, action, pending] = useActionState(updatePassword, undefined)

  return (
    <form action={action} className="grid gap-4">
      <FormMessage error={state?.error} />
      <div className="grid gap-2">
        <Label htmlFor="password">كلمة المرور الجديدة</Label>
        <Input id="password" name="password" type="password" autoComplete="new-password" minLength={10} dir="ltr" required />
        <p className="text-xs text-muted-foreground">10 أحرف على الأقل.</p>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="confirm">أعد كتابة كلمة المرور</Label>
        <Input id="confirm" name="confirm" type="password" autoComplete="new-password" minLength={10} dir="ltr" required />
      </div>
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "جارٍ الحفظ…" : submitLabel}
      </Button>
    </form>
  )
}

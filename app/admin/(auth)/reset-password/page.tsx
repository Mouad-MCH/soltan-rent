import type { Metadata } from "next"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { NewPasswordForm } from "@/components/admin/new-password-form"

export const metadata: Metadata = { title: "كلمة مرور جديدة" }

// The proxy only lets a signed-in admin reach this page (after the email link).
export default function ResetPasswordPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">كلمة مرور جديدة</CardTitle>
        <CardDescription>اختر كلمة مرور جديدة لحسابك.</CardDescription>
      </CardHeader>
      <CardContent>
        <NewPasswordForm />
      </CardContent>
    </Card>
  )
}

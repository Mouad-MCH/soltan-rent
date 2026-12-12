import type { Metadata } from "next"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { ForgotPasswordForm } from "@/components/admin/forgot-password-form"

export const metadata: Metadata = { title: "نسيت كلمة المرور" }

export default function ForgotPasswordPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">نسيت كلمة المرور</CardTitle>
        <CardDescription>أدخل بريدك وسنرسل لك رابطاً لتعيين كلمة مرور جديدة.</CardDescription>
      </CardHeader>
      <CardContent>
        <ForgotPasswordForm />
      </CardContent>
      <CardFooter className="justify-center">
        <Link href="/admin/login" className="text-sm text-muted-foreground hover:underline">
          الرجوع إلى تسجيل الدخول
        </Link>
      </CardFooter>
    </Card>
  )
}

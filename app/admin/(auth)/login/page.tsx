import type { Metadata } from "next"
import { Suspense } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { LoginForm } from "@/components/admin/login-form"

export const metadata: Metadata = { title: "تسجيل الدخول" }

export default function LoginPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">تسجيل الدخول</CardTitle>
        <CardDescription>ادخل إلى لوحة التحكم الخاصة بالمحل.</CardDescription>
      </CardHeader>
      <CardContent>
        <Suspense>
          <LoginForm />
        </Suspense>
      </CardContent>
    </Card>
  )
}

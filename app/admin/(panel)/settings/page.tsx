import type { Metadata } from "next"
import { PageHeader } from "@/components/admin/page-header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { NewPasswordForm } from "@/components/admin/new-password-form"

export const metadata: Metadata = { title: "الإعدادات" }

export default function SettingsPage() {
  return (
    <>
      <PageHeader title="الإعدادات" description="معلومات المحل ستُضاف هنا قريباً." />
      <Card className="max-w-md">
        <CardHeader>
          <CardTitle>تغيير كلمة المرور</CardTitle>
          <CardDescription>اختر كلمة مرور جديدة لحسابك.</CardDescription>
        </CardHeader>
        <CardContent>
          <NewPasswordForm submitLabel="تغيير كلمة المرور" />
        </CardContent>
      </Card>
    </>
  )
}

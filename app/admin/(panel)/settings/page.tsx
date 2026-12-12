import type { Metadata } from "next"
import { Suspense } from "react"
import { PageHeader } from "@/components/admin/page-header"
import { NewPasswordForm } from "@/components/admin/new-password-form"
import { SettingsForm } from "@/components/admin/settings-form"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { createClient } from "@/lib/supabase/server"

export const metadata: Metadata = { title: "الإعدادات" }

export default function SettingsPage() {
  return (
    <>
      <PageHeader title="الإعدادات" description="معلومات المحل التي تظهر في الموقع، ومدة الكراء، وكلمة المرور." />
      <div className="grid items-start gap-5 xl:grid-cols-[1fr_360px]">
        <Suspense fallback={<Skeleton className="h-[720px] w-full rounded-xl" />}>
          <ShopSettings />
        </Suspense>
        <Card>
          <CardHeader>
            <CardTitle>تغيير كلمة المرور</CardTitle>
            <CardDescription>اختر كلمة مرور جديدة لحسابك.</CardDescription>
          </CardHeader>
          <CardContent>
            <NewPasswordForm submitLabel="تغيير كلمة المرور" />
          </CardContent>
        </Card>
      </div>
    </>
  )
}

async function ShopSettings() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("settings")
    .select("shop_name, phone_primary, phone_secondary, whatsapp, address, maps_url, instagram, hours_fr, hours_ar, days_before, days_after")
    .eq("id", 1)
    .single()
  if (error) throw error
  return <SettingsForm settings={data} />
}

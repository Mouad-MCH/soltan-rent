import type { Metadata } from "next"
import { PageHeader } from "@/components/admin/page-header"

export const metadata: Metadata = { title: "الرزنامة" }

export default function Page() {
  return (
    <>
      <PageHeader title="الرزنامة" description="رزنامة الكراء ستظهر هنا." />
      <div className="rounded-xl border border-dashed bg-background p-10 text-center text-sm text-muted-foreground">
        قريباً
      </div>
    </>
  )
}

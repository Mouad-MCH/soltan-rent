import type { Metadata } from "next"
import { PageHeader } from "@/components/admin/page-header"

export const metadata: Metadata = { title: "الطلبات" }

export default function Page() {
  return (
    <>
      <PageHeader title="الطلبات" description="طلبات الزبائن ستظهر هنا." />
      <div className="rounded-xl border border-dashed bg-background p-10 text-center text-sm text-muted-foreground">
        قريباً
      </div>
    </>
  )
}

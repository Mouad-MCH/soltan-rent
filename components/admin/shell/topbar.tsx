import { Suspense } from "react"
import Link from "next/link"
import { Bell, Plus } from "lucide-react"
import { io } from "next/cache"
import { createClient } from "@/lib/supabase/server"
import { longDateAr } from "@/lib/format"
import { PageTitle } from "@/components/admin/shell/nav"
import { AdminSearch } from "@/components/admin/shell/search"
import { SidebarToggle } from "@/components/admin/shell/sidebar-toggle"

export function Topbar() {
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-2 border-b bg-card px-3 sm:gap-3.5 sm:px-5 lg:px-7">
      <SidebarToggle />
      <Suspense fallback={<h1 className="truncate text-lg font-bold">لوحة التحكم</h1>}>
        <PageTitle />
      </Suspense>
      <Suspense>
        <Today />
      </Suspense>
      <div className="ms-auto flex shrink-0 items-center gap-2 sm:gap-3.5">
        <AdminSearch />
        <Suspense fallback={<BellLink />}>
          <OrdersBell />
        </Suspense>
        <Link
          href="/admin/outfits/new"
          title="إضافة لباس"
          aria-label="إضافة لباس"
          className="inline-flex h-[38px] items-center gap-[7px] rounded-[9px] bg-[var(--noir)] px-[10px] text-[13.5px] font-bold whitespace-nowrap text-white hover:bg-[var(--noir)]/90 sm:px-3.5"
        >
          <Plus className="size-[18px]" />
          <span className="hidden sm:inline">إضافة لباس</span>
        </Link>
      </div>
    </header>
  )
}

async function Today() {
  await io()
  return <span className="hidden text-[13px] whitespace-nowrap text-muted-foreground xl:inline">{longDateAr()}</span>
}

async function OrdersBell() {
  const supabase = await createClient()
  const { count } = await supabase
    .from("orders")
    .select("id", { count: "exact", head: true })
    .eq("status", "new")
  return <BellLink hasNew={!!count} />
}

function BellLink({ hasNew }: { hasNew?: boolean }) {
  return (
    <Link
      href="/admin/orders"
      title="الطلبات الجديدة"
      aria-label={hasNew ? "توجد طلبات جديدة" : "الطلبات"}
      className="relative grid size-[38px] place-items-center rounded-[9px] border bg-card text-[#4a463f]"
    >
      <Bell className="size-[18px] stroke-[1.75]" />
      {hasNew && <span className="absolute top-2 left-[9px] size-[7px] rounded-full border-2 border-white bg-[#E5484D] box-content" />}
    </Link>
  )
}

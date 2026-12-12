import { Suspense } from "react"
import Link from "next/link"
import { ExternalLink, LogOut } from "lucide-react"
import { createClient } from "@/lib/supabase/server"
import { requireAdmin } from "@/lib/auth"
import { signOut } from "@/app/admin/(auth)/actions"
import { Nav, NavList } from "@/components/admin/shell/nav"

export function Sidebar() {
  return (
    <aside className="sticky top-0 flex h-svh w-[260px] shrink-0 flex-col border-e bg-card px-3.5 py-[18px]">
      <div className="flex items-center gap-2.5 px-2 pt-1.5 pb-[22px]">
        <div className="grid size-9 place-items-center rounded-[9px] bg-[var(--noir)] font-serif text-sm font-semibold tracking-wide text-[var(--gold-light)]">
          DS
        </div>
        <div>
          <b className="block text-[15px]">دار السلطان</b>
          <small className="text-xs text-muted-foreground">لوحة التحكم</small>
        </div>
      </div>

      <div className="px-2.5 pt-2.5 pb-2 text-xs text-muted-foreground">القائمة</div>
      <Suspense fallback={<NavList />}>
        <NavWithCount />
      </Suspense>

      <div className="mt-auto grid gap-2.5">
        <Link
          href="/"
          target="_blank"
          className="flex items-center gap-2.5 rounded-[10px] border border-dashed p-2.5 text-[13px] text-muted-foreground hover:text-foreground"
        >
          <ExternalLink className="size-[18px] stroke-[1.75]" />
          فتح الموقع العام
        </Link>
        <Suspense fallback={<div className="h-[54px] rounded-[10px] bg-muted" />}>
          <UserCard />
        </Suspense>
      </div>
    </aside>
  )
}

async function NavWithCount() {
  const supabase = await createClient()
  const { count } = await supabase
    .from("orders")
    .select("id", { count: "exact", head: true })
    .eq("status", "new")
  return <Nav newOrders={count ?? 0} />
}

async function UserCard() {
  const admin = await requireAdmin()
  const name = admin.email.split("@")[0]
  return (
    <div className="flex items-center gap-2.5 rounded-[10px] bg-muted p-2.5">
      <div className="grid size-[34px] shrink-0 place-items-center rounded-full bg-[var(--gold)] font-bold text-white uppercase">
        {name.slice(0, 1)}
      </div>
      <div className="min-w-0">
        <b className="block truncate text-[13.5px]" dir="ltr">{name}</b>
        <small className="text-xs text-muted-foreground">مدير</small>
      </div>
      <form action={signOut} className="ms-auto">
        <button
          type="submit"
          title="خروج"
          aria-label="خروج"
          className="grid size-8 place-items-center rounded-md border bg-card text-muted-foreground hover:text-foreground"
        >
          <LogOut className="size-4" />
        </button>
      </form>
    </div>
  )
}

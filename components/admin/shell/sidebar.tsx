import { Suspense } from "react"
import Link from "next/link"
import { ExternalLink, LogOut } from "lucide-react"
import { createClient } from "@/lib/supabase/server"
import { requireAdmin } from "@/lib/auth"
import { signOut } from "@/app/admin/(auth)/actions"
import { Nav, NavList } from "@/components/admin/shell/nav"
import { DrawerBackdrop } from "@/components/admin/shell/sidebar-toggle"

/**
 * Large screens: sticky column, full (260px) or icons only (72px, `collapsed:`).
 * Smaller screens: off-canvas drawer opened from the top bar (`drawer-open:`).
 */
export function Sidebar() {
  return (
    <>
      <Suspense>
        <DrawerBackdrop />
      </Suspense>
      <aside className="fixed inset-y-0 start-0 z-40 flex h-svh w-[272px] shrink-0 translate-x-full flex-col overflow-y-auto overflow-x-hidden border-e bg-card px-3.5 py-[18px] transition-[translate,width] duration-200 drawer-open:translate-x-0 lg:sticky lg:top-0 lg:w-[260px] lg:translate-x-0 collapsed:w-[72px] collapsed:px-3">
        <div className="flex items-center gap-2.5 px-2 pt-1.5 pb-[22px] collapsed:px-0.5">
          <div className="grid size-9 shrink-0 place-items-center rounded-[9px] bg-[var(--noir)] font-serif text-sm font-semibold tracking-wide text-[var(--gold-light)]">
            DS
          </div>
          <div className="whitespace-nowrap collapsed:hidden">
            <b className="block text-[15px]">دار السلطان</b>
            <small className="text-xs text-muted-foreground">لوحة التحكم</small>
          </div>
        </div>

        <div className="px-2.5 pt-2.5 pb-2 text-xs whitespace-nowrap text-muted-foreground collapsed:invisible">القائمة</div>
        <Suspense fallback={<NavList />}>
          <NavWithCount />
        </Suspense>

        <div className="mt-auto grid gap-2.5 pt-4">
          <Link
            href="/"
            target="_blank"
            title="فتح الموقع العام"
            className="flex items-center gap-2.5 rounded-[10px] border border-dashed p-2.5 text-[13px] whitespace-nowrap text-muted-foreground hover:text-foreground collapsed:justify-center"
          >
            <ExternalLink className="size-[18px] shrink-0 stroke-[1.75]" />
            <span className="collapsed:hidden">فتح الموقع العام</span>
          </Link>
          <Suspense fallback={<div className="h-[54px] rounded-[10px] bg-muted" />}>
            <UserCard />
          </Suspense>
        </div>
      </aside>
    </>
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
    <div className="flex items-center gap-2.5 rounded-[10px] bg-muted p-2.5 collapsed:flex-col collapsed:px-1">
      <div
        title={name}
        className="grid size-[34px] shrink-0 place-items-center rounded-full bg-[var(--gold)] font-bold text-white uppercase"
      >
        {name.slice(0, 1)}
      </div>
      <div className="min-w-0 collapsed:hidden">
        <b className="block truncate text-[13.5px]" dir="ltr">{name}</b>
        <small className="text-xs text-muted-foreground">مدير</small>
      </div>
      <form action={signOut} className="ms-auto collapsed:ms-0">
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

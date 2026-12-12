"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { CalendarDays, Gift, Inbox, LayoutDashboard, Settings, Shirt, type LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

type NavItem = { href: string; label: string; icon: LucideIcon; badge?: "orders"; soon?: boolean }

export const NAV_ITEMS: NavItem[] = [
  { href: "/admin", label: "الرئيسية", icon: LayoutDashboard },
  { href: "/admin/orders", label: "الطلبات", icon: Inbox, badge: "orders" },
  { href: "/admin/outfits", label: "الملابس", icon: Shirt },
  { href: "/admin/packs", label: "الباقات", icon: Gift },
  { href: "/admin/calendar", label: "الرزنامة", icon: CalendarDays, soon: true },
  { href: "/admin/settings", label: "الإعدادات", icon: Settings },
]

export function isActive(href: string, pathname?: string) {
  if (!pathname) return false
  return href === "/admin" ? pathname === "/admin" : pathname.startsWith(href)
}

/** Highlights the current page. Uses request data: render inside <Suspense>. */
export function Nav({ newOrders }: { newOrders?: number }) {
  return <NavList pathname={usePathname()} newOrders={newOrders} />
}

/** Same list without a highlighted item: safe as a Suspense fallback. */
export function NavList({ pathname, newOrders }: { pathname?: string; newOrders?: number }) {
  return (
    <nav className="grid gap-0.5">
      {NAV_ITEMS.map((item) => {
        const active = isActive(item.href, pathname)
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-[11px] rounded-lg px-2.5 py-[9px] text-[14.5px] text-[#3D3A35] transition-colors hover:bg-muted",
              active && "bg-muted font-bold text-foreground",
            )}
          >
            <item.icon className={cn("size-[18px] stroke-[1.75]", active && "text-[var(--gold)]")} />
            {item.label}
            {item.badge === "orders" && !!newOrders && (
              <span className="num ms-auto rounded-full bg-[var(--noir)] px-2 py-px text-[11px] text-white">
                {newOrders}
              </span>
            )}
            {item.soon && (
              <span className="ms-auto rounded-full border px-2 text-[11px] text-muted-foreground">قريباً</span>
            )}
          </Link>
        )
      })}
    </nav>
  )
}

/** Page title in the top bar, from the current path. */
export function PageTitle() {
  const pathname = usePathname()
  const item = [...NAV_ITEMS].reverse().find((i) => isActive(i.href, pathname))
  return <h1 className="text-lg font-bold">{item?.label ?? "لوحة التحكم"}</h1>
}

"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { CalendarDays, Gift, Inbox, LayoutDashboard, Settings, Shirt, type LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

type NavItem = { href: string; label: string; icon: LucideIcon; badge?: "orders"; soon?: boolean }

export const NAV_ITEMS: NavItem[] = [
  { href: "/admin", label: "الرئيسية", icon: LayoutDashboard },
  { href: "/admin/orders", label: "الطلبات", icon: Inbox, badge: "orders" },
  { href: "/admin/outfits", label: "الملابس", icon: Shirt },
  { href: "/admin/packs", label: "الباقات", icon: Gift },
  { href: "/admin/calendar", label: "الرزنامة", icon: CalendarDays },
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
          <Tooltip key={item.href}>
            <TooltipTrigger asChild>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex items-center gap-[11px] rounded-lg px-2.5 py-[9px] text-[14.5px] whitespace-nowrap text-[#3D3A35] transition-colors hover:bg-muted collapsed:justify-center collapsed:px-0",
                  active && "bg-muted font-bold text-foreground",
                )}
              >
                <item.icon className={cn("size-[18px] shrink-0 stroke-[1.75]", active && "text-[var(--gold)]")} />
                <span className="collapsed:sr-only">{item.label}</span>
                {item.badge === "orders" && !!newOrders && (
                  <span className="num ms-auto rounded-full bg-[var(--noir)] px-2 py-px text-[11px] text-white collapsed:absolute collapsed:top-1 collapsed:end-1.5 collapsed:ms-0 collapsed:px-1.5 collapsed:text-[10px]">
                    {newOrders}
                  </span>
                )}
                {item.soon && (
                  <span className="ms-auto rounded-full border px-2 text-[11px] text-muted-foreground collapsed:hidden">قريباً</span>
                )}
              </Link>
            </TooltipTrigger>
            {/* Only shown when the sidebar is icons-only. */}
            <TooltipContent side="left" className="hidden collapsed:inline-flex">
              {item.label}
            </TooltipContent>
          </Tooltip>
        )
      })}
    </nav>
  )
}

/** Page title in the top bar, from the current path. */
export function PageTitle() {
  const pathname = usePathname()
  const item = [...NAV_ITEMS].reverse().find((i) => isActive(i.href, pathname))
  return <h1 className="truncate text-lg font-bold">{item?.label ?? "لوحة التحكم"}</h1>
}

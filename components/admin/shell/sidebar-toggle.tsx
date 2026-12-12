"use client"

import { useEffect } from "react"
import { usePathname } from "next/navigation"
import { PanelRight } from "lucide-react"

import { SIDEBAR_KEY as KEY } from "@/components/admin/shell/sidebar-init"

const LARGE = "(min-width: 64rem)"

function setDrawer(open: boolean) {
  if (open) document.documentElement.dataset.drawer = "open"
  else delete document.documentElement.dataset.drawer
}

function toggle() {
  if (!window.matchMedia(LARGE).matches) return setDrawer(true)
  const root = document.documentElement
  const collapsed = root.dataset.sidebar !== "collapsed"
  if (collapsed) root.dataset.sidebar = "collapsed"
  else delete root.dataset.sidebar
  try {
    localStorage.setItem(KEY, collapsed ? "collapsed" : "open")
  } catch {}
}

/**
 * On large screens: switches the sidebar between full and icons only (remembered).
 * On smaller screens: opens the sidebar as a drawer.
 */
export function SidebarToggle() {
  // Ctrl+B / ⌘B toggles too.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "b" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        toggle()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  return (
    <button
      type="button"
      onClick={toggle}
      title="القائمة الجانبية (Ctrl+B)"
      aria-label="إظهار أو تصغير القائمة الجانبية"
      className="grid size-[38px] shrink-0 place-items-center rounded-[9px] text-[#4a463f] hover:bg-muted"
    >
      <PanelRight className="size-5 stroke-[1.75]" />
    </button>
  )
}

/** Backdrop of the small-screen drawer. Also closes it on navigation, Escape or a wide window. */
export function DrawerBackdrop() {
  const pathname = usePathname()
  useEffect(() => setDrawer(false), [pathname])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setDrawer(false)
    const large = window.matchMedia(LARGE)
    const onWide = () => large.matches && setDrawer(false)
    window.addEventListener("keydown", onKey)
    large.addEventListener("change", onWide)
    return () => {
      window.removeEventListener("keydown", onKey)
      large.removeEventListener("change", onWide)
    }
  }, [])

  return (
    <div
      aria-hidden
      onClick={() => setDrawer(false)}
      className="fixed inset-0 z-30 hidden bg-black/40 drawer-open:block lg:hidden!"
    />
  )
}

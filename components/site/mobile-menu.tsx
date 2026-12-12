"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { Menu, X } from "lucide-react"

/** Small screens: the header links behind a menu button. */
export function MobileMenu({ links, label }: { links: { href: string; label: string }[]; label: string }) {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open])

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={label}
        className="grid size-10 place-items-center rounded-[2px] border border-ivoire/20 text-ivoire hover:border-or-clair/60"
      >
        {open ? <X className="size-5" /> : <Menu className="size-5" />}
      </button>
      {open && (
        <nav className="absolute inset-x-0 top-full border-b border-or/20 bg-noir px-6 pt-2 pb-5 shadow-2xl">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="block border-b border-ivoire/10 py-3.5 text-[15px] text-ivoire/85 last:border-b-0 hover:text-or-clair"
            >
              {l.label}
            </Link>
          ))}
        </nav>
      )}
    </div>
  )
}

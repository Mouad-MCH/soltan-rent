"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

const cls = "rounded-[2px] border border-ivoire/20 px-3 py-2 text-sm hover:border-or-clair/60"

/** Link to the same page in the other language: /fr/x ↔ /ar/x. Render inside <Suspense>. */
export function LangLink({ target, label }: { target: "fr" | "ar"; label: string }) {
  const href = usePathname().replace(/^\/(fr|ar)(?=\/|$)/, `/${target}`)
  return <LangLinkStatic href={href} target={target} label={label} />
}

/** Fallback while the path is unknown: the other language's home page. */
export function LangLinkStatic({ href, target, label }: { href?: string; target: "fr" | "ar"; label: string }) {
  return (
    <Link href={href ?? `/${target}`} hrefLang={target} lang={target} className={cls}>
      {label}
    </Link>
  )
}

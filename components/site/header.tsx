import Link from "next/link"
import { Suspense } from "react"
import { LangLink, LangLinkStatic } from "@/components/site/lang-switch"
import { WhatsAppIcon } from "@/components/site/brand-icons"
import { MobileMenu } from "@/components/site/mobile-menu"
import type { Dictionary, Locale } from "@/lib/i18n"

export function SiteHeader({
  lang,
  t,
  shopName,
  whatsappHref,
}: {
  lang: Locale
  t: Dictionary
  shopName: string
  whatsappHref: string
}) {
  const other = lang === "fr" ? "ar" : "fr"
  const initials = shopName
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()
  const links = [
    { href: `/${lang}/collections`, label: t.nav.collections },
    { href: `/${lang}#packs`, label: t.nav.packs },
    { href: `/${lang}#how`, label: t.nav.how },
    { href: `/${lang}#galerie`, label: t.nav.gallery },
    { href: `/${lang}#contact`, label: t.nav.contact },
  ]

  return (
    <header className="sticky top-0 z-40 border-b border-or/20 bg-noir text-ivoire">
      <div className="relative mx-auto flex h-16 w-full max-w-[1200px] items-center gap-3 px-4 sm:px-6 lg:h-[84px] lg:gap-10">
        <Link href={`/${lang}`} className="flex min-w-0 items-center gap-2.5 sm:gap-3.5">
          <span className="grid size-9 shrink-0 place-items-center rounded-full border-[1.5px] border-or font-display text-[15px] text-or sm:size-11 sm:text-[17px]" dir="ltr">
            {initials}
          </span>
          <b className="hidden truncate font-display text-[15px] font-semibold tracking-[0.14em] text-or-clair uppercase min-[360px]:block sm:text-2xl sm:tracking-[0.2em]" dir="ltr">
            {shopName}
          </b>
        </Link>
        <nav className="ms-auto hidden gap-[34px] text-[14.5px] text-ivoire/80 lg:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="hover:text-or-clair">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="ms-auto flex shrink-0 items-center gap-2 lg:ms-0 lg:contents">
          <Suspense fallback={<LangLinkStatic target={other} label={t.nav.otherLang} />}>
            <LangLink target={other} label={t.nav.otherLang} />
          </Suspense>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noreferrer"
            aria-label={t.common.whatsapp}
            className="inline-flex h-10 items-center gap-2.5 rounded-[2px] bg-or px-[11px] text-sm font-semibold text-noir hover:bg-or-clair sm:px-[18px] lg:h-[42px]"
          >
            <WhatsAppIcon className="size-[18px]" />
            <span className="hidden sm:inline">{t.common.whatsapp}</span>
          </a>
          <MobileMenu links={links} label={t.nav.menu} />
        </div>
      </div>
    </header>
  )
}

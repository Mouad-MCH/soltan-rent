import Link from "next/link"
import { Suspense } from "react"
import { LangLink, LangLinkStatic } from "@/components/site/lang-switch"
import { WhatsAppIcon } from "@/components/site/brand-icons"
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

  return (
    <header className="sticky top-0 z-40 border-b border-or/20 bg-noir text-ivoire">
      <div className="mx-auto flex h-[84px] w-full max-w-[1200px] items-center gap-10 px-6">
        <Link href={`/${lang}`} className="flex items-center gap-3.5">
          <span className="grid size-11 place-items-center rounded-full border-[1.5px] border-or font-display text-[17px] text-or" dir="ltr">
            {initials}
          </span>
          <b className="font-display text-2xl font-semibold tracking-[0.2em] text-or-clair uppercase" dir="ltr">
            {shopName}
          </b>
        </Link>
        <nav className="ms-auto flex gap-[34px] text-[14.5px] text-ivoire/80">
          <Link href={`/${lang}/collections`} className="hover:text-or-clair">{t.nav.collections}</Link>
          <Link href={`/${lang}#packs`} className="hover:text-or-clair">{t.nav.packs}</Link>
          <Link href={`/${lang}#how`} className="hover:text-or-clair">{t.nav.how}</Link>
          <Link href={`/${lang}#galerie`} className="hover:text-or-clair">{t.nav.gallery}</Link>
          <Link href={`/${lang}#contact`} className="hover:text-or-clair">{t.nav.contact}</Link>
        </nav>
        <Suspense fallback={<LangLinkStatic target={other} label={t.nav.otherLang} />}>
          <LangLink target={other} label={t.nav.otherLang} />
        </Suspense>
        <a
          href={whatsappHref}
          target="_blank"
          rel="noreferrer"
          className="inline-flex h-[42px] items-center gap-2.5 rounded-[2px] bg-or px-[18px] text-sm font-semibold text-noir hover:bg-or-clair"
        >
          <WhatsAppIcon className="size-[18px]" />
          {t.common.whatsapp}
        </a>
      </div>
    </header>
  )
}

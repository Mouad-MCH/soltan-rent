import Link from "next/link"
import { Check } from "lucide-react"
import type { Dictionary } from "@/lib/i18n"
import { Gallery } from "@/components/site/gallery"
import { Arrow, Kicker, money, Wrap } from "@/components/site/ui"

/** Shared layout for an outfit page and a pack page. */
export function ProductLayout({
  t,
  kicker,
  kickerHref,
  title,
  description,
  photos,
  price,
  deposit,
  includesTitle,
  includes,
  booking,
  children,
}: {
  t: Dictionary
  kicker: string
  kickerHref: string
  title: string
  description: string | null
  photos: string[]
  price: number | null
  deposit: number | null
  includesTitle: string
  includes: React.ReactNode[]
  booking: React.ReactNode
  children?: React.ReactNode
}) {
  return (
    <main>
      <section className="py-8 md:py-14">
        <Wrap className="grid items-start gap-8 md:gap-12 lg:grid-cols-[1.05fr_.95fr] lg:gap-16">
          <div className="min-w-0 lg:sticky lg:top-[110px]">
            <Gallery photos={photos} alt={title} />
          </div>
          <div>
            <Link href={kickerHref} className="inline-flex items-center gap-2 hover:opacity-80">
              <Arrow className="rotate-180 rtl:rotate-0" />
              <Kicker>{kicker}</Kicker>
            </Link>
            <h1 className="mt-4 font-display text-[34px] sm:text-[length:calc(52*var(--u))] leading-[1.05] font-semibold">{title}</h1>

            <div className="mt-6 flex flex-wrap items-end gap-x-8 gap-y-3 border-b border-[#e4dac6] pb-6">
              {price != null ? (
                <div>
                  <small className="text-sm text-sourd">{t.common.from}</small>
                  <div className="font-display text-[length:calc(40*var(--u))] leading-none font-semibold text-or-sombre">{money(price, t)}</div>
                </div>
              ) : (
                <div className="font-display text-2xl text-sourd">{t.common.priceInShop}</div>
              )}
              {deposit != null && (
                <div className="pb-1 text-sm text-sourd">
                  {t.common.deposit} : <b className="font-semibold text-texte">{money(deposit, t)}</b>
                </div>
              )}
            </div>
            <p className="mt-3 text-xs text-sourd">{t.outfit.rentalNote}</p>

            {description && <p className="mt-6 text-base sm:text-[17px] leading-relaxed text-texte/85">{description}</p>}

            {includes.length > 0 && (
              <div className="mt-8">
                <h2 className="mb-4 text-[13px] font-semibold tracking-[0.14em] text-or-sombre uppercase">{includesTitle}</h2>
                <ul className="grid gap-x-6 gap-y-3 text-[15px] sm:grid-cols-2">
                  {includes.map((item, i) => (
                    <li key={i} className="flex items-center gap-3">
                      <Check className="size-[18px] shrink-0 text-or" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-10" id="booking">
              {booking}
            </div>
          </div>
        </Wrap>
      </section>
      {children}
    </main>
  )
}

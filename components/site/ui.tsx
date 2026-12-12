import Image from "next/image"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { cn } from "@/lib/utils"
import { groupThousands } from "@/lib/format"
import { pick, type Dictionary, type Locale } from "@/lib/i18n"
import type { PublicOutfit } from "@/lib/catalog"

export function Wrap({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("mx-auto w-full max-w-[1200px] px-5 sm:px-6", className)}>{children}</div>
}

export function Kicker({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("text-[13px] font-semibold tracking-[0.22em] text-or uppercase", className)}>{children}</div>
}

export function SectionHead({
  kicker,
  title,
  text,
  dark,
}: {
  kicker: string
  title: string
  text?: string
  dark?: boolean
}) {
  return (
    <div className="mb-8 flex flex-col gap-4 md:mb-12 md:flex-row md:items-end md:justify-between md:gap-10">
      <div>
        <Kicker>{kicker}</Kicker>
        <h2 className="mt-3.5 max-w-[640px] font-display text-[length:calc(46*var(--u))] leading-[1.1] font-semibold">{title}</h2>
      </div>
      {text && <p className={cn("max-w-[380px] leading-relaxed", dark ? "text-ivoire/60" : "text-sourd")}>{text}</p>}
    </div>
  )
}

/** "1 200 DH" / "1 200 درهم" */
export function money(amount: number, t: Dictionary) {
  return `${groupThousands(amount)} ${t.common.dh}`
}

export function Arrow({ className }: { className?: string }) {
  return <ArrowRight className={cn("size-4 rtl:rotate-180", className)} />
}

export function OutfitCard({ outfit, lang, t }: { outfit: PublicOutfit; lang: Locale; t: Dictionary }) {
  return (
    <Link href={`/${lang}/tenue/${outfit.slug}`} className="group block">
      <div className="relative aspect-[3/4] overflow-hidden bg-ivoire-2">
        {outfit.photos[0] && (
          <Image
            src={outfit.photos[0]}
            alt={pick(outfit, "name", lang)}
            fill
            sizes="(min-width: 1200px) 280px, (min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          />
        )}
        {outfit.category && (
          <span className="absolute start-3 top-3 bg-ivoire/90 px-2.5 py-1 text-[11px] font-semibold tracking-[0.12em] text-texte uppercase">
            {pick(outfit.category, "name", lang)}
          </span>
        )}
      </div>
      <div className="mt-3 flex flex-col items-start justify-between gap-1 sm:mt-4 sm:flex-row sm:gap-3">
        <h3 className="font-display text-base leading-snug font-semibold sm:text-xl">{pick(outfit, "name", lang)}</h3>
        <span className="shrink-0 text-[13px] whitespace-nowrap text-or-sombre sm:pt-1 sm:text-sm">
          {outfit.price != null ? (
            <>
              <small className="text-sourd">{t.common.from} </small>
              <b className="font-semibold">{money(outfit.price, t)}</b>
            </>
          ) : (
            t.common.priceInShop
          )}
        </span>
      </div>
    </Link>
  )
}

export function OutfitGrid({ outfits, lang, t }: { outfits: PublicOutfit[]; lang: Locale; t: Dictionary }) {
  return (
    <div className="grid grid-cols-2 gap-x-3.5 gap-y-8 sm:grid-cols-3 sm:gap-x-[22px] sm:gap-y-12 lg:grid-cols-4">
      {outfits.map((o) => (
        <OutfitCard key={o.id} outfit={o} lang={lang} t={t} />
      ))}
    </div>
  )
}

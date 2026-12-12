import Link from "next/link"
import { getDictionary, pick, type Locale } from "@/lib/i18n"
import { getCategories, getOutfits } from "@/lib/catalog"
import { cn } from "@/lib/utils"
import { Kicker, OutfitGrid, Wrap } from "@/components/site/ui"

export async function CollectionView({ lang, category }: { lang: Locale; category?: string }) {
  const t = getDictionary(lang)
  const [categories, outfits] = await Promise.all([getCategories(), getOutfits()])
  const current = categories.find((c) => c.slug === category)
  const shown = current ? outfits.filter((o) => o.category?.id === current.id) : outfits
  const withOutfits = categories.filter((c) => outfits.some((o) => o.category?.id === c.id))

  return (
    <main>
      <section className="bg-noir py-12 text-ivoire md:py-20">
        <Wrap>
          <Kicker>{t.collections.kicker}</Kicker>
          <h1 className="mt-3.5 font-display text-[length:calc(56*var(--u))] leading-[1.05] font-semibold">
            {current ? pick(current, "name", lang) : t.collections.pageTitle}
          </h1>
          <p className="mt-5 max-w-[560px] text-base leading-relaxed sm:text-lg text-ivoire/70">{t.collections.pageText}</p>
        </Wrap>
      </section>
      <section className="py-8 md:py-14">
        <Wrap>
          <nav className="mb-8 flex flex-wrap gap-2 md:mb-12 md:gap-2.5">
            <Chip href={`/${lang}/collections`} active={!current}>
              {t.common.allCollections}
            </Chip>
            {withOutfits.map((c) => (
              <Chip key={c.id} href={`/${lang}/collections/${c.slug}`} active={current?.id === c.id}>
                {pick(c, "name", lang)}
              </Chip>
            ))}
          </nav>
          {shown.length ? (
            <OutfitGrid outfits={shown} lang={lang} t={t} />
          ) : (
            <p className="py-20 text-center text-sourd">{t.collections.empty}</p>
          )}
        </Wrap>
      </section>
    </main>
  )
}

function Chip({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "rounded-[2px] border px-4 py-2 text-sm transition-colors",
        active ? "border-noir bg-noir text-or-clair" : "border-[#d9ceb8] text-texte hover:border-noir",
      )}
    >
      {children}
    </Link>
  )
}

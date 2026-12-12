import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { getDictionary, localeFrom, pick, type Locale } from "@/lib/i18n"
import { getOutfit, getOutfits } from "@/lib/catalog"
import { bookingWindow } from "@/lib/site"
import { BookingForm } from "@/components/site/booking-form"
import { ProductLayout } from "@/components/site/product-layout"
import { OutfitGrid, Wrap } from "@/components/site/ui"

export async function generateStaticParams() {
  return (await getOutfits()).map((o) => ({ slug: o.slug }))
}

export async function generateMetadata({ params }: PageProps<"/[lang]/tenue/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params
  const outfit = await getOutfit(slug)
  if (!outfit) return {}
  return {
    title: pick(outfit, "name", lang as Locale),
    description: pick(outfit, "description", lang as Locale) ?? undefined,
    openGraph: { images: outfit.photos.slice(0, 1) },
    alternates: { languages: { fr: `/fr/tenue/${slug}`, ar: `/ar/tenue/${slug}` } },
  }
}

export default async function OutfitPage({ params }: PageProps<"/[lang]/tenue/[slug]">) {
  const lang = await localeFrom(params)
  const { slug } = await params
  const t = getDictionary(lang)
  const [outfit, all, range] = await Promise.all([getOutfit(slug), getOutfits(), bookingWindow()])
  if (!outfit) notFound()

  const similar = all.filter((o) => o.id !== outfit.id && o.category?.id === outfit.category?.id)
  const more = similar.length >= 4 ? similar : [...similar, ...all.filter((o) => o.id !== outfit.id && !similar.includes(o))]

  return (
    <ProductLayout
      t={t}
      kicker={outfit.category ? pick(outfit.category, "name", lang) : t.common.allCollections}
      kickerHref={outfit.category ? `/${lang}/collections/${outfit.category.slug}` : `/${lang}/collections`}
      title={pick(outfit, "name", lang)}
      description={pick(outfit, "description", lang)}
      photos={outfit.photos}
      price={outfit.price}
      deposit={outfit.deposit}
      includesTitle={t.outfit.includes}
      includes={pick(outfit, "includes", lang)}
      booking={
        <>
          <h2 className="mb-4 font-display text-[22px] sm:text-[length:calc(28*var(--u))] font-semibold">{t.booking.title}</h2>
          <BookingForm kind="outfit" id={outfit.id} sizes={outfit.sizes} t={t.booking} window={range} />
        </>
      }
    >
      {more.length > 0 && (
        <section className="bg-ivoire-2 py-12 md:py-20">
          <Wrap>
            <h2 className="mb-6 font-display md:mb-10 text-[length:calc(36*var(--u))] font-semibold">{t.outfit.similar}</h2>
            <OutfitGrid outfits={more.slice(0, 4)} lang={lang} t={t} />
          </Wrap>
        </section>
      )}
    </ProductLayout>
  )
}

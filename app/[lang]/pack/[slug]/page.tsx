import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { getDictionary, localeFrom, pick, type Locale } from "@/lib/i18n"
import { getPack, getPacks } from "@/lib/catalog"
import { bookingWindow } from "@/lib/site"
import { BookingForm } from "@/components/site/booking-form"
import { ProductLayout } from "@/components/site/product-layout"
import { OutfitGrid, Wrap } from "@/components/site/ui"

export async function generateStaticParams() {
  return (await getPacks()).map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: PageProps<"/[lang]/pack/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params
  const pack = await getPack(slug)
  if (!pack) return {}
  return {
    title: pick(pack, "name", lang as Locale),
    description: pick(pack, "description", lang as Locale) ?? undefined,
    openGraph: { images: pack.cover ? [pack.cover] : [] },
  }
}

export default async function PackPage({ params }: PageProps<"/[lang]/pack/[slug]">) {
  const lang = await localeFrom(params)
  const { slug } = await params
  const t = getDictionary(lang)
  const [pack, range] = await Promise.all([getPack(slug), bookingWindow()])
  if (!pack) notFound()

  return (
    <ProductLayout
      t={t}
      kicker={t.packs.kicker}
      kickerHref={`/${lang}#packs`}
      title={pick(pack, "name", lang)}
      description={pick(pack, "description", lang)}
      photos={pack.outfits.flatMap((o) => o.photos.slice(0, 2)).slice(0, 6)}
      price={pack.price}
      deposit={pack.deposit}
      includesTitle={t.packs.includes}
      includes={pack.outfits.map((o) => (
        <Link key={o.id} href={`/${lang}/tenue/${o.slug}`} className="underline-offset-4 hover:underline">
          {pick(o, "name", lang)}
        </Link>
      ))}
      booking={
        <>
          <h2 className="mb-4 font-display text-[22px] sm:text-[length:calc(28*var(--u))] font-semibold">{t.booking.titlePack}</h2>
          <BookingForm kind="pack" id={pack.id} sizes={pack.sizes} t={t.booking} window={range} />
        </>
      }
    >
      <section className="bg-ivoire-2 py-12 md:py-20">
        <Wrap>
          <h2 className="mb-6 font-display md:mb-10 text-[length:calc(36*var(--u))] font-semibold">{t.packs.includes}</h2>
          <OutfitGrid outfits={pack.outfits} lang={lang} t={t} />
        </Wrap>
      </section>
    </ProductLayout>
  )
}

import Image from "next/image"
import Link from "next/link"
import { CalendarCheck, Check, Clock, Crown, MapPin, Phone, RotateCcw, Ruler, Search, Shirt, ShoppingBag, Wallet } from "lucide-react"
import { getDictionary, localeFrom, pick } from "@/lib/i18n"
import { getCategories, getOutfits, getPacks } from "@/lib/catalog"
import { getShop, prettyPhone } from "@/lib/site"
import { cn } from "@/lib/utils"
import { InstagramIcon, WhatsAppIcon } from "@/components/site/brand-icons"
import { Arrow, Kicker, money, OutfitGrid, SectionHead, Wrap } from "@/components/site/ui"

const btn = "inline-flex h-[52px] items-center gap-2.5 rounded-[2px] px-[26px] text-[15px] font-semibold tracking-[0.02em] transition-colors"
const btnGold = `${btn} bg-or text-noir hover:bg-or-clair`
const btnLine = `${btn} border border-or-clair/50 text-ivoire hover:border-or-clair`

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const lang = await localeFrom(params)
  const t = getDictionary(lang)
  const [shop, categories, outfits, packs] = await Promise.all([getShop(), getCategories(), getOutfits(), getPacks()])

  const heroPack = packs.find((p) => p.featured) ?? packs[0]
  const heroOutfit = heroPack?.outfits[0] ?? outfits[0]
  const heroPhoto = heroOutfit?.photos[0]

  // Pack image: a different outfit of the pack than the hero, so the two photos don't repeat.
  const packPhoto = packs[0]?.outfits.map((o) => o.photos[0]).find((p) => p && p !== heroPhoto) ?? packs[0]?.cover

  // Category tiles: the four clothing collections, each with its first outfit's photo.
  const tiles = categories
    .filter((c) => c.slug !== "chaussures")
    .map((c) => ({ ...c, cover: outfits.find((o) => o.category?.id === c.id)?.photos[0] }))
    .filter((c) => c.cover)
    .slice(0, 4)

  // Gallery: catalogue photos not already shown above (hero, pack, category tiles), at most one per outfit
  // first, so the mosaic shows four different looks.
  const used = new Set([heroPhoto, packPhoto, ...tiles.map((c) => c.cover)])
  const spare = outfits.filter((o) => o.category?.slug !== "chaussures").flatMap((o) => o.photos.filter((p) => !used.has(p)).map((p, i) => ({ p, i, o })))
  const gallery = [...spare.filter((x) => x.i === 0), ...spare.filter((x) => x.i > 0)].slice(0, 4)

  return (
    <main>
      {/* Hero */}
      <section className="relative overflow-hidden bg-noir text-ivoire">
        <div className="absolute inset-0 bg-[radial-gradient(800px_500px_at_78%_30%,rgba(201,165,76,.16),transparent_70%)] rtl:bg-[radial-gradient(800px_500px_at_22%_30%,rgba(201,165,76,.16),transparent_70%)]" />
        <Wrap className="relative grid grid-cols-[1.05fr_.95fr] items-center gap-[calc(70*var(--u))] pt-20 pb-24">
          <div>
            <Kicker>{t.hero.kicker}</Kicker>
            <h1 className="mt-[22px] mb-[26px] font-display text-[length:calc(74*var(--u))] leading-[1.05] font-semibold">
              {t.hero.title1} <em className="font-medium text-or-clair italic rtl:not-italic">{t.hero.em}</em> {t.hero.title2}
            </h1>
            <p className="max-w-[500px] text-lg leading-relaxed text-ivoire/70">{t.hero.text}</p>
            <div className="mt-[38px] flex gap-3.5">
              <Link href={`/${lang}/collections`} className={btnGold}>
                <CalendarCheck className="size-5 stroke-[1.6]" />
                {t.hero.book}
              </Link>
              <a href={shop.wa()} target="_blank" rel="noreferrer" className={btnLine}>
                <WhatsAppIcon className="size-[18px]" />
                {t.common.writeWhatsapp}
              </a>
            </div>
            <div className="mt-[52px] flex gap-[34px] border-t border-ivoire/10 pt-7 text-sm text-ivoire/70">
              <Trust icon={Shirt}>{t.hero.trustCollections}</Trust>
              <Trust icon={Ruler}>{t.hero.trustFitting}</Trust>
              <Trust icon={Wallet}>{t.hero.trustDeposit}</Trust>
            </div>
          </div>
          {heroPhoto && (
            <div className="relative h-[calc(640*var(--u))]">
              <div className="absolute inset-[26px_-26px_-26px_26px] border border-or opacity-55 rtl:inset-[26px_26px_-26px_-26px]" />
              <div className="absolute inset-0 overflow-hidden">
                <Image src={heroPhoto} alt={pick(heroOutfit, "name", lang)} fill priority sizes="560px" className="object-cover object-[50%_22%]" />
              </div>
              {heroPack && (
                <Link
                  href={`/${lang}/pack/${heroPack.slug}`}
                  className="absolute bottom-11 -start-[34px] flex items-center gap-3.5 bg-ivoire px-5 py-4 text-texte shadow-[0_20px_40px_rgba(0,0,0,.35)]"
                >
                  <Crown className="size-7 stroke-[1.6] text-or-sombre" />
                  <div>
                    <small className="block text-xs tracking-[0.08em] text-sourd uppercase">{t.hero.badgeSmall}</small>
                    <strong className="font-display text-lg">{pick(heroPack, "name", lang)}</strong>
                  </div>
                </Link>
              )}
            </div>
          )}
        </Wrap>
      </section>

      {/* Collections */}
      <section className="py-[calc(110*var(--u))]">
        <Wrap>
          <SectionHead kicker={t.collections.kicker} title={t.collections.title} text={t.collections.text} />
          <div className="grid grid-cols-4 gap-[22px]">
            {tiles.map((c, i) => (
              <Link key={c.id} href={`/${lang}/collections/${c.slug}`} className="group relative block h-[calc(460*var(--u))] overflow-hidden text-ivoire">
                <Image src={c.cover!} alt="" fill sizes="285px" className="object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
                <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(14,13,11,.88),rgba(14,13,11,0)_55%)]" />
                <span className="absolute start-6 top-5 text-[13px] tracking-[0.1em] text-ivoire/85" dir="ltr">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="absolute inset-x-6 bottom-[22px]">
                  <h3 className="font-display text-[length:calc(27*var(--u))] font-semibold">{pick(c, "name", lang)}</h3>
                  <span className="mt-2 flex items-center gap-2 text-sm text-or-clair">
                    {t.common.see} <Arrow />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </Wrap>
      </section>

      {/* Packs */}
      {packs.length > 0 && (
        <section id="packs" className="scroll-mt-[84px] bg-noir py-[calc(110*var(--u))] text-ivoire">
          <Wrap>
            <SectionHead kicker={t.packs.kicker} title={t.packs.title} text={t.packs.text} dark />
            <div className={cn("grid gap-[22px]", packs.length === 1 ? "grid-cols-[1fr_1fr]" : "grid-cols-3")}>
              {packs.slice(0, 3).map((p) => (
                <div
                  key={p.id}
                  className={cn(
                    "relative border border-ivoire/15 bg-noir-2 px-[34px] py-9",
                    p.featured && "border-or bg-[linear-gradient(180deg,#221d12,var(--color-noir-2))]",
                  )}
                >
                  {p.featured && (
                    <span className="absolute -top-[13px] start-[34px] bg-or px-3 py-[5px] text-xs font-semibold tracking-[0.06em] text-noir uppercase">
                      {t.packs.star}
                    </span>
                  )}
                  <h3 className="font-display text-[length:calc(30*var(--u))] font-semibold">{pick(p, "name", lang)}</h3>
                  <div className="mt-1.5 text-sm text-ivoire/60">{pick(p, "description", lang)}</div>
                  {p.price != null && (
                    <div className="my-7 flex items-baseline gap-2">
                      <small className="text-sm text-ivoire/60">{t.common.from}</small>
                      <b className="font-display text-[length:calc(44*var(--u))] font-semibold text-or-clair">{money(p.price, t)}</b>
                    </div>
                  )}
                  <ul className="grid gap-[13px] border-t border-ivoire/10 pt-[26px] text-[15px] text-ivoire/80">
                    {p.outfits.map((o) => (
                      <li key={o.id} className="flex items-center gap-3">
                        <Check className="size-[18px] text-or" />
                        {pick(o, "name", lang)}
                      </li>
                    ))}
                  </ul>
                  <Link
                    href={`/${lang}/pack/${p.slug}`}
                    className={cn(p.featured ? btnGold : btnLine, "mt-8 w-full justify-center")}
                  >
                    {t.packs.choose}
                  </Link>
                </div>
              ))}
              {packs.length === 1 && packPhoto && (
                <div className="relative min-h-[calc(420*var(--u))] overflow-hidden">
                  <Image src={packPhoto} alt="" fill sizes="590px" className="object-cover object-[50%_25%]" />
                </div>
              )}
            </div>
          </Wrap>
        </section>
      )}

      {/* Featured outfits */}
      <section className="py-[calc(110*var(--u))]">
        <Wrap>
          <div className="mb-12 flex items-end justify-between">
            <div>
              <Kicker>{t.featured.kicker}</Kicker>
              <h2 className="mt-3.5 font-display text-[length:calc(46*var(--u))] leading-[1.1] font-semibold">{t.featured.title}</h2>
            </div>
            <Link href={`/${lang}/collections`} className="flex items-center gap-2 font-semibold text-or-sombre hover:text-texte">
              {t.common.allCollections} <Arrow />
            </Link>
          </div>
          <OutfitGrid outfits={outfits.filter((o) => o.category?.slug !== "chaussures").slice(0, 8)} lang={lang} t={t} />
        </Wrap>
      </section>

      {/* How it works */}
      <section id="how" className="scroll-mt-[84px] bg-ivoire-2 py-[calc(110*var(--u))]">
        <Wrap>
          <SectionHead kicker={t.how.kicker} title={t.how.title} />
          <div className="grid grid-cols-4 border-t border-[#d9ceb8]">
            {t.how.steps.map((s, i) => {
              const Icon = [Search, Ruler, ShoppingBag, RotateCcw][i]
              return (
                <div key={s.title} className="pe-[30px] pt-9">
                  <div className="mb-6 grid size-[58px] place-items-center rounded-full border border-or bg-ivoire text-or-sombre">
                    <Icon className="size-6 stroke-[1.6]" />
                  </div>
                  <small className="text-xs font-semibold tracking-[0.14em] text-or-sombre">
                    {t.how.step} {i + 1}
                  </small>
                  <h4 className="mt-2 mb-2.5 font-display text-[23px] font-semibold">{s.title}</h4>
                  <p className="text-[15px] leading-relaxed text-sourd">{s.text}</p>
                </div>
              )
            })}
          </div>
        </Wrap>
      </section>

      {/* Gallery */}
      {gallery.length === 4 && (
        <section id="galerie" className="scroll-mt-[84px] py-[calc(110*var(--u))]">
          <Wrap>
            <div className="mb-12 flex items-end justify-between gap-10">
              <div>
                <Kicker>{t.gallery.kicker}</Kicker>
                <h2 className="mt-3.5 font-display text-[length:calc(46*var(--u))] leading-[1.1] font-semibold">{t.gallery.title}</h2>
              </div>
              {shop.instagram && (
                <a
                  href={`https://instagram.com/${shop.instagram}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2.5 text-[15px] text-sourd hover:text-texte"
                >
                  <InstagramIcon className="size-[18px] text-or-sombre" />
                  {t.gallery.follow} <span dir="ltr" className="font-semibold text-texte">@{shop.instagram}</span>
                </a>
              )}
            </div>
            <div className="grid grid-cols-[1.3fr_1fr_1fr] grid-rows-[repeat(2,calc(300*var(--u)))] gap-4">
              {gallery.map(({ p, o }, i) => (
                <Link
                  key={p}
                  href={`/${lang}/tenue/${o.slug}`}
                  aria-label={pick(o, "name", lang)}
                  className={cn("group relative overflow-hidden", (i === 0 || i === 2) && "row-span-2")}
                >
                  <Image
                    src={p}
                    alt=""
                    fill
                    sizes={i === 0 ? "470px" : "360px"}
                    className="object-cover object-[50%_25%] transition-transform duration-700 group-hover:scale-[1.04]"
                  />
                </Link>
              ))}
            </div>
          </Wrap>
        </section>
      )}

      {/* Contact */}
      <section id="contact" className="scroll-mt-[84px] bg-noir py-[calc(110*var(--u))] text-ivoire">
        <Wrap className="grid grid-cols-[1fr_1.1fr] gap-[calc(70*var(--u))]">
          <div>
            <Kicker>{t.contact.kicker}</Kicker>
            <h2 className="mt-3.5 max-w-[440px] font-display text-[length:calc(46*var(--u))] leading-[1.1] font-semibold">{t.contact.title}</h2>
            <div className="mt-10 grid gap-[26px]">
              {shop.address && (
                <Info icon={<MapPin className="size-5 stroke-[1.6]" />} label={t.contact.address}>
                  <span dir="ltr">{shop.address}</span>
                </Info>
              )}
              {shop.phones.length > 0 && (
                <Info icon={<Phone className="size-5 stroke-[1.6]" />} label={t.contact.phone}>
                  {shop.phones.map((p, i) => (
                    <span key={p}>
                      {i > 0 && " · "}
                      <a href={`tel:${p}`} dir="ltr" className="hover:text-or-clair">
                        {prettyPhone(p)}
                      </a>
                    </span>
                  ))}
                </Info>
              )}
              {shop.instagram && (
                <Info icon={<InstagramIcon className="size-5" />} label={t.contact.instagram}>
                  <a href={`https://instagram.com/${shop.instagram}`} target="_blank" rel="noreferrer" dir="ltr" className="hover:text-or-clair">
                    @{shop.instagram}
                  </a>
                </Info>
              )}
              <Info icon={<Clock className="size-5 stroke-[1.6]" />} label={t.contact.hours}>
                {shop.hours[lang] ?? <span className="font-normal text-ivoire/45 italic">{t.contact.hoursMissing}</span>}
              </Info>
            </div>
          </div>
          <div className="relative min-h-[calc(440*var(--u))] overflow-hidden border border-ivoire/10 bg-noir-3">
            {shop.address ? (
              <iframe
                title={t.contact.kicker}
                src={`https://maps.google.com/maps?q=${encodeURIComponent(shop.address)}&z=16&output=embed&hl=${lang}`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="absolute inset-0 size-full [filter:grayscale(1)_invert(.9)_contrast(.9)]"
              />
            ) : null}
            {shop.mapsUrl && (
              <a
                href={shop.mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="absolute end-4 bottom-4 inline-flex items-center gap-2 bg-or px-4 py-2.5 text-sm font-semibold text-noir hover:bg-or-clair"
              >
                <MapPin className="size-4" />
                {t.contact.openMaps}
              </a>
            )}
          </div>
        </Wrap>
      </section>
    </main>
  )
}

function Trust({ icon: Icon, children }: { icon: typeof Shirt; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2.5">
      <Icon className="size-5 stroke-[1.6] text-or" />
      {children}
    </div>
  )
}

function Info({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-[18px]">
      <span className="mt-[3px] shrink-0 text-or">{icon}</span>
      <span>
        <small className="mb-[5px] block text-xs tracking-[0.14em] text-ivoire/50 uppercase">{label}</small>
        <strong className="text-lg font-medium">{children}</strong>
      </span>
    </div>
  )
}

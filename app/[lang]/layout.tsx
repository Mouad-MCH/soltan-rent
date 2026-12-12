import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { El_Messiri, Inter, Playfair_Display, Tajawal } from "next/font/google"
import { Direction } from "radix-ui"
import { lang as rootLang } from "next/root-params"
import { dir, getDictionary, isLocale, LOCALES, type Locale } from "@/lib/i18n"
import { getShop } from "@/lib/site"
import { SiteHeader } from "@/components/site/header"
import { SiteFooter } from "@/components/site/footer"
import { WhatsAppIcon } from "@/components/site/brand-icons"
import "../globals.css"

const playfair = Playfair_Display({ variable: "--font-display-fr", subsets: ["latin"], weight: ["500", "600", "700"], style: ["normal", "italic"] })
const inter = Inter({ variable: "--font-sans-fr", subsets: ["latin"] })
const messiri = El_Messiri({ variable: "--font-display-ar", subsets: ["arabic", "latin"], weight: ["500", "600", "700"] })
const tajawal = Tajawal({ variable: "--font-sans-ar", subsets: ["arabic", "latin"], weight: ["400", "500", "700"] })

export async function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }))
}

export async function generateMetadata(): Promise<Metadata> {
  const lang = await currentLang()
  const t = getDictionary(lang)
  const shop = await getShop()
  return {
    title: { default: `${shop.name} — ${t.meta.title}`, template: `%s · ${shop.name}` },
    description: t.meta.description,
    alternates: { languages: { fr: "/fr", ar: "/ar" } },
  }
}

async function currentLang(): Promise<Locale> {
  const value = await rootLang()
  if (!value || !isLocale(value)) notFound()
  return value
}

export default async function SiteLayout({ children }: LayoutProps<"/[lang]">) {
  const lang = await currentLang()
  const t = getDictionary(lang)
  const shop = await getShop()
  const fonts = `${playfair.variable} ${inter.variable} ${messiri.variable} ${tajawal.variable}`

  return (
    <html lang={lang} dir={dir(lang)} className={`${fonts} site-${lang} scroll-smooth antialiased`}>
      <body className="min-h-svh bg-ivoire font-sans text-texte">
        <Direction.Provider dir={dir(lang)}>
          <SiteHeader lang={lang} t={t} shopName={shop.name} whatsappHref={shop.wa()} />
          {children}
          <SiteFooter lang={lang} t={t} shop={shop} />
          <a
            href={shop.wa()}
            target="_blank"
            rel="noreferrer"
            aria-label={t.common.writeWhatsapp}
            className="fixed end-[34px] bottom-[34px] z-50 grid size-[62px] place-items-center rounded-full bg-whatsapp text-white shadow-[0_12px_30px_rgba(0,0,0,.35)] transition-transform hover:scale-105"
          >
            <WhatsAppIcon className="size-[30px]" />
          </a>
        </Direction.Provider>
      </body>
    </html>
  )
}

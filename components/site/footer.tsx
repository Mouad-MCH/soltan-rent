import Link from "next/link"
import { cacheLife } from "next/cache"
import type { Dictionary, Locale } from "@/lib/i18n"
import type { Shop } from "@/lib/site"

export function SiteFooter({ lang, t, shop }: { lang: Locale; t: Dictionary; shop: Shop }) {
  return (
    <footer className="bg-[#080807] text-[13px] text-ivoire/50">
      <div className="mx-auto flex w-full max-w-[1200px] flex-col items-center gap-3 px-6 py-[26px] text-center sm:flex-row sm:justify-between sm:text-start">
        <span>
          © <Year /> {shop.name} — {t.footer.rights}
        </span>
        <span className="flex gap-3">
          <Link href="/fr" hrefLang="fr" className={lang === "fr" ? "text-or-clair" : "hover:text-ivoire"}>
            Français
          </Link>
          ·
          <Link href="/ar" hrefLang="ar" lang="ar" className={lang === "ar" ? "text-or-clair" : "hover:text-ivoire"}>
            عربي
          </Link>
        </span>
      </div>
    </footer>
  )
}

async function Year() {
  "use cache"
  cacheLife("days")
  return <>{new Date().getFullYear()}</>
}

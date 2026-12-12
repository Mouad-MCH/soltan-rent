import Link from "next/link"
import { Kicker, Wrap } from "@/components/site/ui"

// Root params are not available here, so this page is bilingual.
export default function NotFound() {
  return (
    <main className="bg-noir py-32 text-center text-ivoire">
      <Wrap>
        <Kicker>404</Kicker>
        <h1 className="mt-4 font-display text-5xl font-semibold">Page introuvable · الصفحة غير موجودة</h1>
        <p className="mt-5 text-ivoire/70">Cette page n&apos;existe pas (ou plus). · هاد الصفحة ما كايناش.</p>
        <div className="mt-10 flex justify-center gap-4">
          <Link href="/fr/collections" className="bg-or px-6 py-3 font-semibold text-noir hover:bg-or-clair">
            Voir les tenues
          </Link>
          <Link href="/ar/collections" lang="ar" className="border border-or-clair/50 px-6 py-3 hover:border-or-clair">
            شوف الملابس
          </Link>
        </div>
      </Wrap>
    </main>
  )
}

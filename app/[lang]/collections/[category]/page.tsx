import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { getDictionary, localeFrom, pick, type Locale } from "@/lib/i18n"
import { getCategories } from "@/lib/catalog"
import { CollectionView } from "@/components/site/collection-view"

export async function generateStaticParams() {
  return (await getCategories()).map((c) => ({ category: c.slug }))
}

export async function generateMetadata({ params }: PageProps<"/[lang]/collections/[category]">): Promise<Metadata> {
  const { lang, category } = await params
  const t = getDictionary(lang as Locale)
  const c = (await getCategories()).find((x) => x.slug === category)
  return { title: c ? pick(c, "name", lang as Locale) : t.collections.pageTitle, description: t.collections.pageText }
}

export default async function CategoryPage({ params }: PageProps<"/[lang]/collections/[category]">) {
  const lang = await localeFrom(params)
  const { category } = await params
  if (!(await getCategories()).some((c) => c.slug === category)) notFound()
  return <CollectionView lang={lang} category={category} />
}

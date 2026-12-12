import type { Metadata } from "next"
import { getDictionary, localeFrom, type Locale } from "@/lib/i18n"
import { CollectionView } from "@/components/site/collection-view"

export async function generateMetadata({ params }: PageProps<"/[lang]/collections">): Promise<Metadata> {
  const t = getDictionary((await params).lang as Locale)
  return { title: t.collections.pageTitle, description: t.collections.pageText }
}

export default async function CollectionsPage({ params }: PageProps<"/[lang]/collections">) {
  return <CollectionView lang={await localeFrom(params)} />
}

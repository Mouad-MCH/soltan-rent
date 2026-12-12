import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Suspense } from "react"
import { ExternalLink } from "lucide-react"
import { getPack, outfitChoices } from "@/lib/packs"
import { PageHeader } from "@/components/admin/page-header"
import { DeletePackButton } from "@/components/admin/packs/pack-controls"
import { PackForm } from "@/components/admin/packs/pack-form"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"

export const metadata: Metadata = { title: "تعديل الباقة" }

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export default function EditPackPage({ params }: PageProps<"/admin/packs/[id]">) {
  return (
    <Suspense fallback={<Skeleton className="h-[640px] w-full rounded-xl" />}>
      <EditPack params={params} />
    </Suspense>
  )
}

async function EditPack({ params }: { params: PageProps<"/admin/packs/[id]">["params"] }) {
  const { id } = await params
  if (!UUID.test(id)) notFound()
  const [pack, choices] = await Promise.all([getPack(id), outfitChoices()])
  if (!pack) notFound()

  return (
    <>
      <PageHeader
        title={pack.name_ar}
        description={pack.published ? "منشورة في الموقع" : "مخفية من الموقع"}
        actions={
          <>
            {pack.published && (
              <Button variant="ghost" asChild>
                <a href={`/ar/pack/${pack.slug}`} target="_blank" rel="noreferrer">
                  <ExternalLink />
                  عرض في الموقع
                </a>
              </Button>
            )}
            <DeletePackButton id={pack.id} name={pack.name_ar} />
            <Button variant="outline" asChild>
              <Link href="/admin/packs">رجوع</Link>
            </Button>
          </>
        }
      />
      {/* key: reset the form (selection included) when the saved pack changes */}
      <PackForm key={pack.updated_at} pack={pack} choices={choices} />
    </>
  )
}

import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"
import { outfitChoices } from "@/lib/packs"
import { PageHeader } from "@/components/admin/page-header"
import { PackForm } from "@/components/admin/packs/pack-form"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"

export const metadata: Metadata = { title: "باقة جديدة" }

export default function NewPackPage() {
  return (
    <>
      <PageHeader
        title="باقة جديدة"
        actions={
          <Button variant="outline" asChild>
            <Link href="/admin/packs">رجوع</Link>
          </Button>
        }
      />
      <Suspense fallback={<Skeleton className="h-[600px] w-full rounded-xl" />}>
        <NewPack />
      </Suspense>
    </>
  )
}

async function NewPack() {
  return <PackForm choices={await outfitChoices()} />
}

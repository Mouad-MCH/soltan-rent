import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"
import { listCategories } from "@/lib/outfits"
import { PageHeader } from "@/components/admin/page-header"
import { OutfitForm } from "@/components/admin/outfits/outfit-form"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"

export const metadata: Metadata = { title: "زي جديد" }

export default function NewOutfitPage() {
  return (
    <div className="grid max-w-4xl gap-5">
      <PageHeader
        title="زي جديد"
        description="بعد الإنشاء يمكنك إضافة الصور والقطع بالمقاسات."
        actions={
          <Button variant="outline" asChild>
            <Link href="/admin/outfits">رجوع</Link>
          </Button>
        }
      />
      <Suspense fallback={<Skeleton className="h-96 w-full" />}>
        <NewOutfitForm />
      </Suspense>
    </div>
  )
}

async function NewOutfitForm() {
  const categories = await listCategories()
  return <OutfitForm categories={categories} />
}

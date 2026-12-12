import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Suspense } from "react"
import { getOutfit, listCategories } from "@/lib/outfits"
import { PageHeader } from "@/components/admin/page-header"
import { DeleteOutfitButton } from "@/components/admin/outfits/delete-outfit-button"
import { OutfitForm } from "@/components/admin/outfits/outfit-form"
import { PhotoManager } from "@/components/admin/outfits/photo-manager"
import { PiecesManager } from "@/components/admin/outfits/pieces-manager"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

export const metadata: Metadata = { title: "تعديل الزي" }

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export default function EditOutfitPage({ params }: PageProps<"/admin/outfits/[id]">) {
  return (
    <div className="grid max-w-4xl gap-5">
      <Suspense fallback={<Skeleton className="h-[600px] w-full" />}>
        <EditOutfit params={params} />
      </Suspense>
    </div>
  )
}

async function EditOutfit({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!UUID.test(id)) notFound()
  const [outfit, categories] = await Promise.all([getOutfit(id), listCategories()])
  if (!outfit) notFound()

  return (
    <>
      <PageHeader
        title={outfit.name_ar}
        description={outfit.published ? "منشور في الموقع" : "مخفي من الموقع"}
        actions={
          <>
            <DeleteOutfitButton id={outfit.id} name={outfit.name_ar} />
            <Button variant="outline" asChild>
              <Link href="/admin/outfits">رجوع</Link>
            </Button>
          </>
        }
      />
      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>الصور</CardTitle>
          </CardHeader>
          <CardContent>
            <PhotoManager outfitId={outfit.id} photos={outfit.photos.map((p) => ({ id: p.id, url: p.url }))} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>القطع والمقاسات</CardTitle>
            <CardDescription>
              كل قطعة يملكها المحل. القطعة المحجوزة بطلب مؤكد أو خارج المحل لا تظهر متاحة للزبائن في نفس التاريخ.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <PiecesManager outfitId={outfit.id} pieces={outfit.pieces} />
          </CardContent>
        </Card>

        <OutfitForm categories={categories} outfit={outfit} />
      </div>
    </>
  )
}

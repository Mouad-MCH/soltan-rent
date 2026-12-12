import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"
import { ImageOff, Plus } from "lucide-react"
import { listOutfits } from "@/lib/outfits"
import { PageHeader } from "@/components/admin/page-header"
import { PublishSwitch } from "@/components/admin/outfits/publish-switch"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

export const metadata: Metadata = { title: "الملابس" }

export default function OutfitsPage() {
  return (
    <>
      <PageHeader
        title="الملابس"
        description="الأزياء المعروضة في الموقع، صورها وقطعها بالمقاسات."
        actions={
          <Button asChild>
            <Link href="/admin/outfits/new">
              <Plus />
              زي جديد
            </Link>
          </Button>
        }
      />
      <div className="rounded-xl border bg-card">
        <Suspense fallback={<TableSkeleton />}>
          <OutfitsTable />
        </Suspense>
      </div>
    </>
  )
}

async function OutfitsTable() {
  const outfits = await listOutfits()

  if (outfits.length === 0) {
    return (
      <div className="p-12 text-center">
        <p className="font-medium">لا توجد أزياء بعد</p>
        <p className="mt-1 text-sm text-muted-foreground">ابدأ بإضافة أول زي مع صوره ومقاساته.</p>
      </div>
    )
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-20 ps-4">الصورة</TableHead>
          <TableHead>الاسم</TableHead>
          <TableHead>الصنف</TableHead>
          <TableHead>الثمن</TableHead>
          <TableHead>القطع المتاحة</TableHead>
          <TableHead>منشور</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {outfits.map((o) => (
          <TableRow key={o.id}>
            <TableCell className="ps-4">
              <Link href={`/admin/outfits/${o.id}`} className="block size-12 overflow-hidden rounded-md border bg-muted">
                {o.coverUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={o.coverUrl} alt="" className="size-full object-cover" />
                ) : (
                  <ImageOff className="m-auto mt-3.5 size-5 text-muted-foreground" />
                )}
              </Link>
            </TableCell>
            <TableCell>
              <Link href={`/admin/outfits/${o.id}`} className="font-medium hover:underline">
                {o.name_ar}
              </Link>
              <div className="text-xs text-muted-foreground" dir="ltr">{o.name_fr}</div>
            </TableCell>
            <TableCell>{o.category?.name_ar}</TableCell>
            <TableCell>
              {o.price_from == null ? "—" : <span className="tabular-nums">{o.price_from} درهم</span>}
              {!o.show_price && <div className="text-xs text-muted-foreground">مخفي في الموقع</div>}
            </TableCell>
            <TableCell className="tabular-nums">{o.activePieces}</TableCell>
            <TableCell>
              <PublishSwitch id={o.id} published={o.published} label={`نشر ${o.name_ar}`} />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

function TableSkeleton() {
  return (
    <div className="grid gap-3 p-4">
      {Array.from({ length: 4 }, (_, i) => (
        <Skeleton key={i} className="h-12 w-full" />
      ))}
    </div>
  )
}

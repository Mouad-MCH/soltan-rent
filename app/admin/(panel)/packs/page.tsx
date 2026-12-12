import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"
import { ImageOff, Plus } from "lucide-react"
import { listPacks } from "@/lib/packs"
import { dh } from "@/lib/format"
import { PageHeader } from "@/components/admin/page-header"
import { PackFlagSwitch } from "@/components/admin/packs/pack-controls"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

export const metadata: Metadata = { title: "الباقات" }

export default function PacksPage() {
  return (
    <>
      <PageHeader
        title="الباقات"
        description="لباس كامل بثمن واحد: مثلاً سموكينغ + جابادور + حذاء."
        actions={
          <Button asChild>
            <Link href="/admin/packs/new">
              <Plus />
              باقة جديدة
            </Link>
          </Button>
        }
      />
      <div className="rounded-xl border bg-card">
        <Suspense fallback={<Skeleton className="m-4 h-40" />}>
          <PacksTable />
        </Suspense>
      </div>
    </>
  )
}

async function PacksTable() {
  const packs = await listPacks()
  if (packs.length === 0) {
    return (
      <div className="p-12 text-center">
        <p className="font-medium">لا توجد باقات بعد</p>
        <p className="mt-1 text-sm text-muted-foreground">أنشئ باقة واختر الملابس التي تأتي معها.</p>
      </div>
    )
  }
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-20 ps-4">الصورة</TableHead>
          <TableHead>الاسم</TableHead>
          <TableHead>المحتوى</TableHead>
          <TableHead>الثمن</TableHead>
          <TableHead>الضمان</TableHead>
          <TableHead>مميزة</TableHead>
          <TableHead>منشورة</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {packs.map((p) => (
          <TableRow key={p.id}>
            <TableCell className="ps-4">
              <Link href={`/admin/packs/${p.id}`} className="block size-12 overflow-hidden rounded-md border bg-muted">
                {p.coverUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.coverUrl} alt="" className="size-full object-cover" />
                ) : (
                  <ImageOff className="m-auto mt-3.5 size-5 text-muted-foreground" />
                )}
              </Link>
            </TableCell>
            <TableCell>
              <Link href={`/admin/packs/${p.id}`} className="font-medium hover:underline">
                {p.name_ar}
              </Link>
              <div className="text-xs text-muted-foreground" dir="ltr">
                {p.name_fr}
              </div>
            </TableCell>
            <TableCell className="max-w-72 text-[13px] text-muted-foreground">
              {p.outfits.length === 0 ? (
                <span className="text-amber-700">فارغة</span>
              ) : (
                p.outfits.map((o) => o.name).join(" + ")
              )}
            </TableCell>
            <TableCell>
              <span className="num">{dh(p.price)}</span>
            </TableCell>
            <TableCell>
              <span className="num">{dh(p.deposit)}</span>
            </TableCell>
            <TableCell>
              <PackFlagSwitch id={p.id} flag="featured" value={p.featured} label={`تمييز ${p.name_ar}`} />
            </TableCell>
            <TableCell>
              <PackFlagSwitch id={p.id} flag="published" value={p.published} label={`نشر ${p.name_ar}`} />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

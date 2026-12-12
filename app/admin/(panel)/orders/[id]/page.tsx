import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Suspense } from "react"
import { io } from "next/cache"
import { MessageCircle, Phone } from "lucide-react"
import { PageHeader } from "@/components/admin/page-header"
import { StatusBadge } from "@/components/admin/status-badge"
import { Thumb } from "@/components/admin/dashboard/latest-orders"
import { DetailsForm } from "@/components/admin/orders/details-form"
import { DeleteOrderButton, PiecePicker, StatusActions } from "@/components/admin/orders/order-controls"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { dh, shopToday, shortDateAr, timeAgoAr, whatsappUrl } from "@/lib/format"
import { getOrder, type OrderDetail } from "@/lib/orders"

export const metadata: Metadata = { title: "طلب" }

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export default function OrderPage({ params }: PageProps<"/admin/orders/[id]">) {
  return (
    <Suspense fallback={<Skeleton className="h-[640px] w-full rounded-xl" />}>
      <Order params={params} />
    </Suspense>
  )
}

async function Order({ params }: { params: PageProps<"/admin/orders/[id]">["params"] }) {
  const { id } = await params
  if (!UUID.test(id)) notFound()
  await io()
  const order = await getOrder(id, shopToday())
  if (!order) notFound()

  const missing = order.items.filter((i) => !i.pieceId).length

  return (
    <>
      <PageHeader
        title={`طلب #${order.number}`}
        description={`${order.title} · وصل ${timeAgoAr(order.created_at)}`}
        actions={
          <Button variant="outline" asChild>
            <Link href="/admin/orders">كل الطلبات</Link>
          </Button>
        }
      />

      <div className="grid items-start gap-5 lg:grid-cols-[1fr_320px]">
        <div className="grid gap-5">
          <Card>
            <CardHeader>
              <CardTitle>المطلوب</CardTitle>
              <CardDescription>
                حدّد القطعة التي ستُسلَّم لكل لباس. القطعة المحددة في طلب مؤكد أو عند الزبون تظهر محجوزة في الموقع
                من الاستلام إلى الإرجاع.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3">
              {order.items.map((item) => (
                <div key={item.id} className="grid items-center gap-4 rounded-lg border p-3 md:grid-cols-[1fr_260px]">
                  <div className="flex items-center gap-3">
                    <Thumb url={item.outfit?.thumbUrl ?? null} className="h-16 w-12 rounded-md" />
                    <div className="grid gap-0.5">
                      {item.outfit ? (
                        <Link href={`/admin/outfits/${item.outfit.id}`} className="font-bold hover:underline">
                          {item.outfit.name}
                        </Link>
                      ) : (
                        <span className="font-bold text-muted-foreground">لباس محذوف</span>
                      )}
                      <span className="text-[13px] text-muted-foreground">
                        المقاس المطلوب:{" "}
                        {item.requestedSize ? <b className="num text-foreground">{item.requestedSize}</b> : "لا يعرفه، يُقاس في المحل"}
                      </span>
                    </div>
                  </div>
                  {item.outfit && (
                    <PiecePicker itemId={item.id} pieceId={item.pieceId} requestedSize={item.requestedSize} pieces={item.pieces} />
                  )}
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>تفاصيل الطلب</CardTitle>
            </CardHeader>
            <CardContent>
              <DetailsForm order={order} suggested={order.suggested} />
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-5">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>الحالة</CardTitle>
              <StatusBadge status={order.status} />
            </CardHeader>
            <CardContent className="grid gap-3">
              {order.status === "new" && missing > 0 && (
                <p className="rounded-md bg-amber-50 px-3 py-2 text-[13px] text-amber-800">
                  عند التأكيد تُحدَّد القطع المتاحة بالمقاس المطلوب تلقائياً.
                </p>
              )}
              <StatusActions id={order.id} status={order.status} />
              {order.status === "cancelled" && <DeleteOrderButton id={order.id} number={order.number} />}
            </CardContent>
          </Card>

          <CustomerCard order={order} />

          <Card>
            <CardHeader>
              <CardTitle>ملخص</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2.5 text-sm">
                <Row label="العرس">{shortDateAr(order.wedding_date)}</Row>
                <Row label="الاستلام">{shortDateAr(order.pickup_date)}</Row>
                <Row label="الإرجاع">{shortDateAr(order.return_date)}</Row>
                <Row label="الثمن">
                  <span className="num">{dh(order.price)}</span>
                </Row>
                <Row label="العربون">
                  <span className="num">{dh(order.deposit)}</span>
                </Row>
              </dl>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  )
}

function CustomerCard({ order }: { order: OrderDetail }) {
  const message = `السلام عليكم ${order.customer_name}، بخصوص الطلب ديالكم رقم #${order.number}.`
  return (
    <Card>
      <CardHeader>
        <CardTitle>الزبون</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-3">
        <div>
          <div className="font-bold">{order.customer_name}</div>
          <div className="num text-sm text-muted-foreground" dir="ltr">
            {order.phone}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Button variant="outline" asChild className="text-[#1a9e4b]">
            <a href={whatsappUrl(order.phone, message)} target="_blank" rel="noreferrer">
              <MessageCircle />
              واتساب
            </a>
          </Button>
          <Button variant="outline" asChild>
            <a href={`tel:${order.phone}`}>
              <Phone />
              اتصال
            </a>
          </Button>
        </div>
        {order.note && (
          <div className="rounded-md bg-muted px-3 py-2 text-sm">
            <div className="mb-1 text-xs font-bold text-muted-foreground">رسالة الزبون</div>
            {order.note}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <>
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-medium">{children}</dd>
    </>
  )
}

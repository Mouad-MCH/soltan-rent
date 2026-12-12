import Link from "next/link"
import { ArrowUpLeft, CalendarDays, Heart, MessageCircle, NotebookPen, PackageCheck, Pencil, Phone, StickyNote, Undo2, Wallet, X } from "lucide-react"
import { StatusBadge } from "@/components/admin/status-badge"
import { Thumb } from "@/components/admin/dashboard/latest-orders"
import { StatusActions } from "@/components/admin/orders/order-controls"
import { Button } from "@/components/ui/button"
import { SheetClose, SheetDescription, SheetTitle } from "@/components/ui/sheet"
import { dh, shopToday, shortDateAr, timeAgoAr, whatsappUrl } from "@/lib/format"
import { getOrder } from "@/lib/orders"

const fullDate = (d: string) =>
  new Intl.DateTimeFormat("ar-MA", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC", numberingSystem: "latn" }).format(
    new Date(`${d}T00:00:00Z`),
  )

/** Order details in the calendar's side panel (layout after Square UI's event panel). */
export async function OrderPanel({ id }: { id: string }) {
  const order = await getOrder(id, shopToday())
  if (!order) {
    return (
      <div className="grid gap-4 p-6">
        <SheetTitle>الطلب غير موجود</SheetTitle>
        <SheetDescription>ربما حُذف هذا الطلب.</SheetDescription>
      </div>
    )
  }

  const href = `/admin/orders/${order.id}`
  const message = `السلام عليكم ${order.customer_name}، بخصوص الطلب ديالكم رقم #${order.number}.`
  const icon = "grid size-9 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"

  return (
    <div className="grid">
      {/* Top icons */}
      <div className="flex items-center gap-1 px-5 pt-4">
        <Link href={href} className={icon} title="تعديل الطلب" aria-label="تعديل الطلب">
          <Pencil className="size-[18px]" />
        </Link>
        <a href={whatsappUrl(order.phone, message)} target="_blank" rel="noreferrer" className={icon} title="واتساب" aria-label="واتساب">
          <MessageCircle className="size-[18px]" />
        </a>
        <a href={`tel:${order.phone}`} className={icon} title="اتصال" aria-label="اتصال">
          <Phone className="size-[18px]" />
        </a>
        <SheetClose className={`${icon} ms-auto rounded-full bg-muted`} aria-label="إغلاق">
          <X className="size-[18px]" />
        </SheetClose>
      </div>

      {/* Title */}
      <div className="grid gap-1.5 px-5 pt-4 pb-5">
        <SheetTitle className="text-[22px] leading-snug font-bold">{order.title}</SheetTitle>
        <SheetDescription asChild>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[14px] text-muted-foreground">
            <span className="num font-semibold text-foreground">#{order.number}</span>
            <span>•</span>
            <span>العرس {fullDate(order.wedding_date)}</span>
            <span>•</span>
            <StatusBadge status={order.status} />
          </div>
        </SheetDescription>
        <Button variant="outline" asChild className="mt-3 h-11 w-full text-[15px]">
          <Link href={href}>
            فتح صفحة الطلب
            <ArrowUpLeft />
          </Link>
        </Button>
      </div>

      {/* Customer + status */}
      <section className="grid gap-4 border-t px-5 py-5">
        <div className="flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-full bg-[linear-gradient(135deg,#f3e3b5,#c9a54c)] text-[17px] font-bold text-[#5a4210]">
            {order.customer_name.trim().charAt(0)}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="truncate text-[15px] font-bold">{order.customer_name}</span>
              <span className="text-[12px] font-semibold text-[var(--gold)]">الزبون</span>
            </div>
            <div className="num text-[13.5px] text-muted-foreground" dir="ltr">
              {order.phone}
            </div>
          </div>
        </div>
        <StatusActions id={order.id} status={order.status} row />
      </section>

      {/* Items */}
      <section className="grid gap-2.5 border-t px-5 py-5">
        <h4 className="text-[13px] font-bold text-muted-foreground">المطلوب</h4>
        {order.items.map((item) => {
          const piece = item.pieces.find((p) => p.id === item.pieceId)
          return (
            <div key={item.id} className="flex items-center gap-3">
              <Thumb url={item.outfit?.thumbUrl ?? null} className="h-14 w-11 rounded-md" />
              <div className="min-w-0 flex-1">
                <div className="truncate text-[14px] font-semibold">{item.outfit?.name ?? "لباس محذوف"}</div>
                <div className="text-[12.5px] text-muted-foreground">
                  المقاس <b className="num text-foreground">{item.requestedSize ?? "يُقاس في المحل"}</b>
                </div>
              </div>
              {piece ? (
                <span className="num rounded-md border px-2 py-0.5 text-[12px]" dir="ltr">
                  {piece.label ?? piece.size}
                </span>
              ) : (
                <span className="rounded-md bg-amber-50 px-2 py-0.5 text-[12px] font-semibold text-amber-800">بدون قطعة</span>
              )}
            </div>
          )
        })}
      </section>

      {/* Contact (like the reference's meeting block) */}
      <section className="grid gap-3 border-t px-5 py-5">
        <div className="flex items-center gap-2.5 text-[14px] text-muted-foreground">
          <span className="grid size-6 place-items-center rounded-full bg-[#25D366] text-white">
            <MessageCircle className="size-3.5" />
          </span>
          التواصل مع الزبون
          <span className="num ms-auto" dir="ltr">
            {order.phone}
          </span>
        </div>
        <div className="grid grid-cols-[1fr_auto] gap-2">
          <Button asChild className="h-11 text-[15px]">
            <a href={whatsappUrl(order.phone, message)} target="_blank" rel="noreferrer">
              مراسلة على واتساب
            </a>
          </Button>
          <Button variant="outline" asChild className="h-11 px-4">
            <a href={`tel:${order.phone}`}>
              <Phone />
              اتصال
            </a>
          </Button>
        </div>
      </section>

      {/* Details */}
      <section className="grid gap-3.5 border-t px-5 py-5 text-[14px]">
        <Info icon={PackageCheck}>الاستلام: {shortDateAr(order.pickup_date)}</Info>
        <Info icon={Heart}>العرس: {shortDateAr(order.wedding_date)}</Info>
        <Info icon={Undo2}>الإرجاع: {shortDateAr(order.return_date)}</Info>
        <Info icon={Wallet}>
          الثمن <span className="num">{dh(order.price)}</span> · العربون <span className="num">{dh(order.deposit)}</span>
        </Info>
        {order.note && <Info icon={StickyNote}>رسالة الزبون: {order.note}</Info>}
        {order.admin_note && <Info icon={NotebookPen}>ملاحظة داخلية: {order.admin_note}</Info>}
        <Info icon={CalendarDays}>وصل الطلب {timeAgoAr(order.created_at)}</Info>
      </section>
    </div>
  )
}

function Info({ icon: Icon, children }: { icon: typeof Pencil; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3 text-muted-foreground">
      <Icon className="mt-0.5 size-[18px] shrink-0" />
      <span className="text-foreground/85">{children}</span>
    </div>
  )
}

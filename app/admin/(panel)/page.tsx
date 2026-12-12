import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"
import { io } from "next/cache"
import { CalendarHeart, ChevronLeft, Inbox, PackageCheck, RotateCcw, Shirt } from "lucide-react"
import { getDashboard, type OrderRow } from "@/lib/orders"
import { dh, parsePeriod, PERIOD_LABEL, periodRange, shopToday, shortDateAr, timeAgoAr, whatsappUrl } from "@/lib/format"
import { PeriodPicker } from "@/components/admin/dashboard/period-picker"
import { LatestOrders, Thumb } from "@/components/admin/dashboard/latest-orders"
import { NewOrderActions, TodayCheck } from "@/components/admin/dashboard/order-actions"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

export const metadata: Metadata = { title: "الرئيسية" }

export default function AdminHome({ searchParams }: PageProps<"/admin">) {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <Dashboard searchParams={searchParams} />
    </Suspense>
  )
}

function greeting(hour: number) {
  return hour < 12 ? "صباح الخير" : "مساء الخير"
}

async function Dashboard({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const period = parsePeriod((await searchParams).period)
  await io()
  const now = new Date()
  const today = shopToday(now)
  const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hourCycle: "h23", timeZone: "Africa/Casablanca" }).format(now))
  const d = await getDashboard(today, periodRange(period, today))

  const waitingOverHour = d.newOrders.filter((o) => now.getTime() - new Date(o.created_at).getTime() > 3_600_000).length
  const pickedUp = d.pickups.filter((o) => o.status === "out").length
  const returned = d.returns.filter((o) => o.status === "returned").length
  const pickupsToday = d.pickups.filter((o) => o.pickup_date === today)
  const returnsToday = d.returns.filter((o) => o.return_date === today)
  const periodLabel = PERIOD_LABEL[period]

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-[22px] font-bold">{greeting(hour)} 👋</h2>
          <p className="mt-1 text-muted-foreground">هذا ما ينتظرك اليوم في المحل.</p>
        </div>
        <PeriodPicker value={period} />
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <Stat hot label="طلبات جديدة" icon={Inbox} value={d.newOrders.length}>
          {waitingOverHour > 0 ? (
            <>
              <em className="font-bold text-[var(--gold)] not-italic">{waitingOverHour}</em> منها منذ أكثر من ساعة
            </>
          ) : (
            "لا شيء ينتظر طويلاً"
          )}
        </Stat>
        <Stat label={`استلام ${periodLabel}`} icon={PackageCheck} value={d.pickups.length}>
          {pickedUp} تم استلامه
        </Stat>
        <Stat label={`إرجاع ${periodLabel}`} icon={RotateCcw} value={d.returns.length}>
          {returned} تم إرجاعه
        </Stat>
        <Stat
          label="ملابس عند الزبناء"
          icon={Shirt}
          value={
            <>
              {d.piecesOut}
              <span className="text-base text-muted-foreground"> / {d.piecesTotal}</span>
            </>
          }
        >
          {Math.max(0, d.piecesTotal - d.piecesOut)} متوفرة في المحل
        </Stat>
      </div>

      <div className="grid items-start gap-4 xl:grid-cols-[1.55fr_1fr]">
        <Card title="طلبات تنتظر ردك" count={d.newOrders.length} link={{ href: "/admin/orders", label: "كل الطلبات" }}>
          {d.newOrders.length === 0 ? (
            <Empty>لا توجد طلبات جديدة. ستظهر هنا فور وصولها من الموقع.</Empty>
          ) : (
            d.newOrders.slice(0, 5).map((o) => <NewOrderRow key={o.id} order={o} now={now.getTime()} />)
          )}
        </Card>

        <Card title="اليوم" link={{ href: "/admin/calendar", label: "الرزنامة" }}>
          <div className="px-[18px] pt-1.5 pb-2.5">
            <Group icon={PackageCheck} label="للاستلام" count={pickupsToday.length} />
            {pickupsToday.length === 0 && <p className="py-2 text-xs text-muted-foreground">لا استلام اليوم.</p>}
            {pickupsToday.map((o) => (
              <TodayItem key={o.id} order={o} kind="pickup" done={o.status === "out"} />
            ))}
            <Group icon={RotateCcw} label="للإرجاع" count={returnsToday.length} />
            {returnsToday.length === 0 && <p className="py-2 text-xs text-muted-foreground">لا إرجاع اليوم.</p>}
            {returnsToday.map((o) => (
              <TodayItem key={o.id} order={o} kind="return" done={o.status === "returned"} />
            ))}
          </div>
        </Card>
      </div>

      <LatestOrders
        orders={d.latest.map((o) => ({
          id: o.id,
          number: o.number,
          customer_name: o.customer_name,
          title: o.title,
          thumbUrl: o.thumbUrl,
          weddingLabel: shortDateAr(o.wedding_date),
          size: o.size,
          priceLabel: dh(o.price),
          depositLabel: dh(o.deposit),
          status: o.status,
        }))}
      />
    </>
  )
}

function Stat({
  label,
  icon: Icon,
  value,
  hot,
  children,
}: {
  label: string
  icon: typeof Inbox
  value: React.ReactNode
  hot?: boolean
  children: React.ReactNode
}) {
  return (
    <div className="min-w-0 rounded-xl border bg-card px-3.5 py-3.5 sm:px-[18px] sm:py-4">
      <div className="flex items-center justify-between gap-2 text-[13px] text-muted-foreground sm:text-[13.5px]">
        <span className="min-w-0">{label}</span>
        <span
          className={cn(
            "grid size-8 shrink-0 place-items-center rounded-lg bg-muted text-[#4a463f]",
            hot && "bg-[var(--gold-bg)] text-[var(--gold)]",
          )}
        >
          <Icon className="size-[18px] stroke-[1.75]" />
        </span>
      </div>
      <b className="num mt-2.5 mb-1 block text-right text-[26px] font-semibold sm:text-[30px]">{value}</b>
      <small className="text-[12.5px] text-muted-foreground">{children}</small>
    </div>
  )
}

function Card({
  title,
  count,
  link,
  children,
}: {
  title: string
  count?: number
  link?: { href: string; label: string }
  children: React.ReactNode
}) {
  return (
    <div className="overflow-hidden rounded-xl border bg-card">
      <div className="flex items-center gap-2 border-b px-[18px] py-3.5">
        <h3 className="text-[15px] font-bold">{title}</h3>
        {!!count && (
          <span className="num rounded-full bg-[var(--gold-bg)] px-2 py-px text-[11.5px] font-semibold text-[var(--gold)]">
            {count}
          </span>
        )}
        {link && (
          <Link href={link.href} className="ms-auto flex items-center gap-1 text-[13px] text-muted-foreground hover:text-foreground">
            {link.label}
            <ChevronLeft className="size-4" />
          </Link>
        )}
      </div>
      {children}
    </div>
  )
}

function NewOrderRow({ order: o, now }: { order: OrderRow; now: number }) {
  return (
    <div className="flex flex-wrap items-center gap-3 border-b px-4 py-3 last:border-b-0 sm:px-[18px]">
      <Thumb url={o.thumbUrl} className="h-[52px] w-11 rounded-lg" />
      <div className="min-w-0 flex-1 basis-48">
        <Link href={`/admin/orders/${o.id}`} className="text-sm font-bold hover:underline">{o.customer_name}</Link>{" "}
        <span className="text-[11.5px] text-muted-foreground">· {timeAgoAr(o.created_at, now)}</span>
        <div className="mt-[3px] flex flex-wrap gap-3 text-[12.5px] text-muted-foreground">
          <span className="flex items-center gap-1">
            <Shirt className="size-3.5" />
            {o.title}
          </span>
          <span className="flex items-center gap-1">
            <CalendarHeart className="size-3.5" />
            العرس: {shortDateAr(o.wedding_date)}
          </span>
          {o.size && <span>مقاس <span className="num">{o.size}</span></span>}
        </div>
      </div>
      <NewOrderActions
        id={o.id}
        whatsapp={whatsappUrl(o.phone, `السلام عليكم ${o.customer_name}، بخصوص الطلب ديالكم رقم #${o.number}.`)}
      />
    </div>
  )
}

function Group({ icon: Icon, label, count }: { icon: typeof Inbox; label: string; count: number }) {
  return (
    <div className="mt-3 mb-1.5 flex items-center gap-2 text-[12.5px] font-bold text-muted-foreground">
      <Icon className="size-4" />
      {label} · <span className="num">{count}</span>
      <span className="h-px flex-1 bg-border" />
    </div>
  )
}

function TodayItem({ order: o, kind, done }: { order: OrderRow; kind: "pickup" | "return"; done: boolean }) {
  return (
    <div className="flex items-center gap-[11px] py-2">
      <TodayCheck id={o.id} kind={kind} done={done} />
      <div className="min-w-0 flex-1">
        <b className={cn("text-[13.5px] font-medium", done && "text-muted-foreground line-through")}>{o.customer_name}</b>
        <small className="block text-xs text-muted-foreground">
          {o.title}
          {kind === "return" && o.deposit ? ` · العربون ${dh(o.deposit)}` : ""}
        </small>
      </div>
      <span className="num rounded-md bg-muted px-[7px] py-0.5 text-xs text-muted-foreground">#{o.number}</span>
    </div>
  )
}

function Empty({ children }: { children: React.ReactNode }) {
  return <p className="p-8 text-center text-sm text-muted-foreground">{children}</p>
}

function DashboardSkeleton() {
  return (
    <div className="grid gap-5">
      <Skeleton className="h-14 w-72" />
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-[126px]" />
        ))}
      </div>
      <Skeleton className="h-72" />
    </div>
  )
}

import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"
import { io } from "next/cache"
import { ChevronLeft, ChevronRight, Heart, PackageCheck, Undo2, type LucideIcon } from "lucide-react"
import { PageHeader } from "@/components/admin/page-header"
import { CalendarToolbar } from "@/components/admin/calendar/toolbar"
import { OrderPanel } from "@/components/admin/calendar/order-panel"
import { OrderSheet } from "@/components/admin/calendar/order-sheet"
import { Skeleton } from "@/components/ui/skeleton"
import {
  addDays,
  CAL_KINDS,
  calHref,
  calRange,
  parseCalState,
  shiftMonth,
  WEEKDAYS_AR,
  WEEKDAYS_SHORT_AR,
  type CalKind,
  type CalState,
} from "@/lib/calendar"
import { shopToday } from "@/lib/format"
import { getCalendar, type CalendarEvent } from "@/lib/orders"
import { cn } from "@/lib/utils"

export const metadata: Metadata = { title: "الرزنامة" }

const KIND: Record<CalKind, { label: string; icon: LucideIcon; dot: string }> = {
  pickup: { label: "استلام", icon: PackageCheck, dot: "bg-[#C9A54C]" },
  wedding: { label: "عرس", icon: Heart, dot: "bg-[#2F5FD0]" },
  return: { label: "إرجاع", icon: Undo2, dot: "bg-[#1F8A4C]" },
}

export default function CalendarPage({ searchParams }: PageProps<"/admin/calendar">) {
  return (
    <Suspense fallback={<Skeleton className="h-[720px] w-full rounded-xl" />}>
      <Calendar searchParams={searchParams} />
    </Suspense>
  )
}

async function Calendar({ searchParams }: { searchParams: PageProps<"/admin/calendar">["searchParams"] }) {
  const sp = await searchParams
  await io()
  const today = shopToday()
  const state = parseCalState(sp, today)
  const range = calRange(state)
  const all = await getCalendar(range.from, range.to)

  // Search and filters
  const q = state.q.toLowerCase().replace(/^#/, "")
  const keep = (e: CalendarEvent) =>
    !state.hide.includes(e.kind) &&
    !(state.hide.includes("new") && e.order.status === "new") &&
    (!q ||
      e.order.customer_name.toLowerCase().includes(q) ||
      e.order.phone.includes(q.replace(/\s/g, "")) ||
      String(e.order.number) === q)
  const events = new Map([...all].map(([d, list]) => [d, list.filter(keep)]))

  const shown = [...events.values()].flat()
  const summary = CAL_KINDS.filter((k) => !state.hide.includes(k))
    .map((k) => `${shown.filter((e) => e.kind === k).length} ${KIND[k].label}`)
    .join(" · ")

  return (
    <>
      <PageHeader
        title="الرزنامة"
        description={`${state.view === "week" ? "في هذا الأسبوع" : "في هذا الشهر"}: ${summary || "لا شيء معروض"}. الطلبات غير المؤكدة تظهر بإطار متقطع.`}
      />
      <div className="overflow-hidden rounded-xl border bg-card">
        <CalendarToolbar state={state} today={today} range={range} />
        <div className="hidden lg:block">
          {state.view === "week" ? (
            <WeekView state={state} days={range.weeks[0]} today={today} events={events} />
          ) : (
            <MonthView state={state} weeks={range.weeks} today={today} events={events} />
          )}
        </div>
        <AgendaView state={state} days={range.weeks.flat()} today={today} events={events} />
      </div>
      <OrderSheet open={!!state.order} closeHref={calHref(state)}>
        {state.order && (
          <Suspense key={state.order} fallback={<Skeleton className="m-5 h-[600px]" />}>
            <OrderPanel id={state.order} />
          </Suspense>
        )}
      </OrderSheet>
    </>
  )
}

function WeekView({ state, days, today, events }: { state: CalState; days: string[]; today: string; events: Map<string, CalendarEvent[]> }) {
  const lanes = CAL_KINDS.filter((k) => !state.hide.includes(k))
  const grid = "grid grid-cols-[104px_repeat(7,minmax(0,1fr))]"
  return (
    <div className="overflow-x-auto">
      <div className="min-w-[860px]">
        <div className={cn(grid, "border-b")}>
          <div className="flex items-center justify-center gap-1">
            <NavArrow href={calHref(state, { date: addDays(days[0], -7) })} label="الأسبوع السابق" icon={ChevronRight} />
            <NavArrow href={calHref(state, { date: addDays(days[0], 7) })} label="الأسبوع التالي" icon={ChevronLeft} />
          </div>
          {days.map((d, i) => (
            <div key={d} className={cn("flex items-baseline gap-1.5 border-s px-3.5 py-4", d === today && "bg-[var(--gold-bg)]/50")}>
              <span className={cn("num text-lg font-semibold", d === today && "text-[var(--gold)]")}>{d.slice(8)}</span>
              <span className={cn("text-[13px] font-semibold text-muted-foreground", d === today && "text-[var(--gold)]")}>
                {WEEKDAYS_SHORT_AR[i]}
              </span>
              {d === today && <span className="ms-auto self-center rounded-full bg-[var(--noir)] px-2 py-px text-[10.5px] font-bold text-white">اليوم</span>}
            </div>
          ))}
        </div>

        {lanes.length === 0 && <p className="p-10 text-center text-sm text-muted-foreground">كل الأنواع مخفية. غيّر «تصفية».</p>}
        {lanes.map((k) => {
          const Icon = KIND[k].icon
          return (
            <div key={k} className={cn(grid, "border-b last:border-b-0")}>
              <div className="flex items-start gap-1.5 px-3.5 pt-3.5 text-[13px] text-muted-foreground">
                <Icon className="mt-0.5 size-3.5 shrink-0" />
                {KIND[k].label}
              </div>
              {days.map((d) => {
                const list = (events.get(d) ?? []).filter((e) => e.kind === k)
                return (
                  <div key={d} className={cn("grid min-h-[150px] content-start gap-2 border-s p-2", d === today && "bg-[var(--gold-bg)]/30")}>
                    {list.map((e) => (
                      <EventCard key={e.order.id} event={e} href={calHref(state, { order: e.order.id })} active={state.order === e.order.id} />
                    ))}
                  </div>
                )
              })}
            </div>
          )
        })}
      </div>
    </div>
  )
}

function EventCard({ event: { kind, order: o }, href, active }: { event: CalendarEvent; href: string; active: boolean }) {
  const pending = o.status === "new"
  return (
    <Link
      href={href}
      scroll={false}
      className={cn("block rounded-lg border bg-card px-2.5 py-2 transition-colors hover:bg-muted", pending && "border-dashed", active && "border-foreground bg-muted")}
      title={`${KIND[kind].label} · #${o.number} ${o.customer_name}`}
    >
      <div className="flex items-center gap-1.5">
        <span className={cn("size-1.5 shrink-0 rounded-full", KIND[kind].dot)} />
        <span className="truncate text-[12.5px] font-semibold">{o.customer_name}</span>
        <span className="num ms-auto text-[11px] text-muted-foreground">#{o.number}</span>
      </div>
      <div className="mt-1 flex items-center gap-1.5 text-[11.5px] text-muted-foreground">
        <span className="min-w-0 truncate">{o.title}</span>
        {o.size && <span className="num ms-auto shrink-0 rounded border px-1 text-[10.5px] text-foreground">{o.size}</span>}
      </div>
      {pending && <div className="mt-1 text-[10.5px] font-bold text-[#2F5FD0]">بانتظار التأكيد</div>}
    </Link>
  )
}

const MAX_PILLS = 3

function MonthView({ state, weeks, today, events }: { state: CalState; weeks: string[][]; today: string; events: Map<string, CalendarEvent[]> }) {
  const month = state.date.slice(0, 7)
  return (
    <div className="overflow-x-auto">
      <div className="min-w-[860px]">
        <div className="grid grid-cols-7 border-b">
          {WEEKDAYS_AR.map((w, i) => (
            <div key={w} className={cn("flex items-center px-3.5 py-3 text-[13px] font-semibold text-muted-foreground", i > 0 && "border-s")}>
              {i === 0 && (
                <span className="me-2 flex gap-0.5">
                  <NavArrow href={calHref(state, { date: `${shiftMonth(month, -1)}-01` })} label="الشهر السابق" icon={ChevronRight} />
                  <NavArrow href={calHref(state, { date: `${shiftMonth(month, 1)}-01` })} label="الشهر التالي" icon={ChevronLeft} />
                </span>
              )}
              {w}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7">
          {weeks.flat().map((d, i) => {
            const list = events.get(d) ?? []
            const outside = !d.startsWith(month)
            return (
              <div
                key={d}
                className={cn("grid min-h-[132px] content-start gap-1.5 border-b p-2", i % 7 > 0 && "border-s", outside && "bg-muted/30", d === today && "bg-[var(--gold-bg)]/40")}
              >
                <Link
                  href={calHref(state, { view: "week", date: d })}
                  title="عرض هذا الأسبوع"
                  className={cn(
                    "num grid size-6 place-items-center rounded-full text-[13px] font-semibold hover:bg-muted",
                    outside && "text-muted-foreground/50",
                    d === today && "bg-[var(--noir)] text-white hover:bg-[var(--noir)]",
                  )}
                >
                  {Number(d.slice(8))}
                </Link>
                {list.slice(0, MAX_PILLS).map((e) => (
                  <Link
                    key={`${e.kind}-${e.order.id}`}
                    href={calHref(state, { order: e.order.id })}
                    scroll={false}
                    title={`${KIND[e.kind].label} · #${e.order.number} ${e.order.customer_name}`}
                    className={cn("flex items-center gap-1.5 rounded-lg border bg-card px-2 py-1 text-[11.5px] transition-colors hover:bg-muted", e.order.status === "new" && "border-dashed")}
                  >
                    <span className={cn("size-1.5 shrink-0 rounded-full", KIND[e.kind].dot)} />
                    <span className="truncate font-semibold">{e.order.customer_name}</span>
                    <span className="num ms-auto text-[10.5px] text-muted-foreground">#{e.order.number}</span>
                  </Link>
                ))}
                {list.length > MAX_PILLS && (
                  <Link href={calHref(state, { view: "week", date: d })} className="px-1 text-[11px] font-bold text-muted-foreground hover:text-foreground">
                    +{list.length - MAX_PILLS} أخرى
                  </Link>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

/** Below 1024px: the days as a list instead of a grid. Month view lists only days with events. */
function AgendaView({ state, days, today, events }: { state: CalState; days: string[]; today: string; events: Map<string, CalendarEvent[]> }) {
  const month = state.date.slice(0, 7)
  const week = state.view === "week"
  const shown = week ? days : days.filter((d) => d.startsWith(month) && (events.get(d)?.length ?? 0) > 0)
  const prev = week ? addDays(days[0], -7) : `${shiftMonth(month, -1)}-01`
  const next = week ? addDays(days[0], 7) : `${shiftMonth(month, 1)}-01`
  return (
    <div className="lg:hidden">
      <div className="flex items-center justify-between border-b px-2 py-1.5">
        <NavArrow href={calHref(state, { date: prev })} label={week ? "الأسبوع السابق" : "الشهر السابق"} icon={ChevronRight} />
        <span className="text-[13px] font-semibold text-muted-foreground">{week ? "أيام الأسبوع" : "أيام فيها مواعيد"}</span>
        <NavArrow href={calHref(state, { date: next })} label={week ? "الأسبوع التالي" : "الشهر التالي"} icon={ChevronLeft} />
      </div>
      {shown.length === 0 && <p className="p-10 text-center text-sm text-muted-foreground">لا مواعيد في هذا الشهر.</p>}
      {shown.map((d) => {
        const list = events.get(d) ?? []
        const weekday = WEEKDAYS_AR[(days.indexOf(d) % 7 + 7) % 7]
        return (
          <section key={d} className={cn("border-b px-4 py-3 last:border-b-0", d === today && "bg-[var(--gold-bg)]/40")}>
            <h3 className="mb-2 flex items-center gap-2 text-[13.5px] font-semibold">
              <span className={cn("num text-lg", d === today && "text-[var(--gold)]")}>{Number(d.slice(8))}</span>
              <span className="text-muted-foreground">{weekday}</span>
              {d === today && <span className="rounded-full bg-[var(--noir)] px-2 py-px text-[10.5px] font-bold text-white">اليوم</span>}
            </h3>
            {list.length === 0 ? (
              <p className="text-xs text-muted-foreground">لا شيء.</p>
            ) : (
              <div className="grid gap-2 sm:grid-cols-2">
                {list.map((e) => {
                  const Icon = KIND[e.kind].icon
                  return (
                    <div key={`${e.kind}-${e.order.id}`}>
                      <span className="mb-1 flex items-center gap-1 text-[11.5px] text-muted-foreground">
                        <Icon className="size-3.5" />
                        {KIND[e.kind].label}
                      </span>
                      <EventCard event={e} href={calHref(state, { order: e.order.id })} active={state.order === e.order.id} />
                    </div>
                  )
                })}
              </div>
            )}
          </section>
        )
      })}
    </div>
  )
}

function NavArrow({ href, label, icon: Icon }: { href: string; label: string; icon: LucideIcon }) {
  return (
    <Link href={href} aria-label={label} className="grid size-8 place-items-center rounded-md text-foreground hover:bg-muted">
      <Icon className="size-5" />
    </Link>
  )
}

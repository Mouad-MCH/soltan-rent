import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"
import { io } from "next/cache"
import { ChevronLeft, ChevronRight, Search } from "lucide-react"
import { PageHeader } from "@/components/admin/page-header"
import { StatusBadge } from "@/components/admin/status-badge"
import { Thumb } from "@/components/admin/dashboard/latest-orders"
import { Skeleton } from "@/components/ui/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { dh, shopToday, shortDateAr } from "@/lib/format"
import { listOrders, PAGE_SIZE, parseOrdersQuery, STATUS_LABEL, type OrdersQuery } from "@/lib/orders"
import { cn } from "@/lib/utils"

export const metadata: Metadata = { title: "الطلبات" }

export default function OrdersPage({ searchParams }: PageProps<"/admin/orders">) {
  return (
    <>
      <PageHeader title="الطلبات" description="كل طلبات الزبائن: أكّدها، حدّد القطع، وتابع التسليم والإرجاع." />
      <Suspense fallback={<Skeleton className="h-[520px] w-full rounded-xl" />}>
        <Orders searchParams={searchParams} />
      </Suspense>
    </>
  )
}

const WHEN = [
  { key: "all", label: "الكل" },
  { key: "upcoming", label: "القادمة" },
  { key: "past", label: "المنتهية" },
] as const

function href(query: OrdersQuery, patch: Partial<OrdersQuery>) {
  const next = { ...query, page: 1, ...patch }
  const p = new URLSearchParams()
  if (next.status !== "all") p.set("status", next.status)
  if (next.when !== "all") p.set("when", next.when)
  if (next.q) p.set("q", next.q)
  if (next.page > 1) p.set("page", String(next.page))
  const s = p.toString()
  return s ? `/admin/orders?${s}` : "/admin/orders"
}

async function Orders({ searchParams }: { searchParams: PageProps<"/admin/orders">["searchParams"] }) {
  const query = parseOrdersQuery(await searchParams)
  await io()
  const today = shopToday()
  const { rows, total, counts } = await listOrders(query, today)
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const first = (query.page - 1) * PAGE_SIZE

  const tabs = [{ key: "all" as const, label: "الكل" }, ...Object.entries(STATUS_LABEL).map(([key, label]) => ({ key: key as keyof typeof STATUS_LABEL, label }))]

  return (
    <div className="overflow-hidden rounded-xl border bg-card">
      <div className="flex flex-wrap items-center gap-3 border-b px-[18px] py-3">
        <nav className="flex flex-wrap gap-1.5" aria-label="الحالة">
          {tabs.map((t) => (
            <Link
              key={t.key}
              href={href(query, { status: t.key })}
              aria-current={query.status === t.key ? "page" : undefined}
              className={cn(
                "flex items-center gap-1.5 rounded-[7px] px-2.5 py-1 text-[13px] text-muted-foreground hover:text-foreground",
                query.status === t.key && "bg-muted font-bold text-foreground",
              )}
            >
              {t.label}
              <span className={cn("num rounded-full bg-muted px-1.5 text-[11px]", t.key === "new" && counts.new > 0 && "bg-[#2F5FD0] text-white")}>
                {counts[t.key]}
              </span>
            </Link>
          ))}
        </nav>

        <div className="flex w-full flex-wrap items-center gap-2 lg:ms-auto lg:w-auto">
          <div className="flex rounded-lg border p-0.5">
            {WHEN.map((w) => (
              <Link
                key={w.key}
                href={href(query, { when: w.key })}
                aria-current={query.when === w.key ? "page" : undefined}
                className={cn("rounded-md px-2.5 py-1 text-[12.5px] text-muted-foreground", query.when === w.key && "bg-muted font-bold text-foreground")}
              >
                {w.label}
              </Link>
            ))}
          </div>
          <form action="/admin/orders" className="relative min-w-0 flex-1 lg:flex-none">
            {query.status !== "all" && <input type="hidden" name="status" value={query.status} />}
            {query.when !== "all" && <input type="hidden" name="when" value={query.when} />}
            <Search className="pointer-events-none absolute top-1/2 start-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              name="q"
              defaultValue={query.q}
              placeholder="اسم، هاتف أو رقم الطلب"
              className="h-8 w-full rounded-lg border bg-background ps-8 pe-2.5 text-[13px] outline-none focus:border-foreground/30 lg:w-60"
            />
          </form>
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="p-12 text-center">
          <p className="font-medium">لا توجد طلبات هنا</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {query.q || query.status !== "all" || query.when !== "all" ? (
              <Link href="/admin/orders" className="underline underline-offset-4">
                عرض كل الطلبات
              </Link>
            ) : (
              "الطلبات التي يرسلها الزبائن من الموقع ستظهر هنا."
            )}
          </p>
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="ps-[18px]">رقم</TableHead>
              <TableHead>الزبون</TableHead>
              <TableHead>اللباس</TableHead>
              <TableHead>العرس</TableHead>
              <TableHead>الاستلام ← الإرجاع</TableHead>
              <TableHead>المقاس</TableHead>
              <TableHead>الثمن</TableHead>
              <TableHead>الحالة</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((o) => (
              <TableRow key={o.id} className="relative cursor-pointer">
                <TableCell className="ps-[18px]">
                  {/* The link covers the whole row. */}
                  <Link href={`/admin/orders/${o.id}`} className="num font-bold after:absolute after:inset-0">
                    #{o.number}
                  </Link>
                </TableCell>
                <TableCell>
                  <div className="font-medium">{o.customer_name}</div>
                  <div className="num text-xs text-muted-foreground" dir="ltr">
                    {o.phone}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2.5">
                    <Thumb url={o.thumbUrl} className="h-9 w-[30px] rounded-md" />
                    <span className="max-w-56 truncate">{o.title}</span>
                  </div>
                </TableCell>
                <TableCell className={cn(o.wedding_date === today && "font-bold")}>{shortDateAr(o.wedding_date)}</TableCell>
                <TableCell className="text-muted-foreground">
                  {shortDateAr(o.pickup_date)} ← {shortDateAr(o.return_date)}
                </TableCell>
                <TableCell>
                  <span className="num">{o.size ?? "—"}</span>
                </TableCell>
                <TableCell>
                  <span className="num">{dh(o.price)}</span>
                </TableCell>
                <TableCell>
                  <StatusBadge status={o.status} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      {total > PAGE_SIZE && (
        <div className="flex items-center justify-between border-t px-[18px] py-3 text-[13px] text-muted-foreground">
          <span className="num">
            {first + 1}–{Math.min(first + PAGE_SIZE, total)} من {total}
          </span>
          <div className="flex gap-1.5">
            <PageLink href={query.page > 1 ? href(query, { page: query.page - 1 }) : null} label="السابق">
              <ChevronRight className="size-4" />
            </PageLink>
            <PageLink href={query.page < pages ? href(query, { page: query.page + 1 }) : null} label="التالي">
              <ChevronLeft className="size-4" />
            </PageLink>
          </div>
        </div>
      )}
    </div>
  )
}

function PageLink({ href, label, children }: { href: string | null; label: string; children: React.ReactNode }) {
  const cls = "grid size-8 place-items-center rounded-lg border bg-card"
  return href ? (
    <Link href={href} aria-label={label} className={cn(cls, "text-foreground hover:bg-muted")}>
      {children}
    </Link>
  ) : (
    <span aria-hidden className={cn(cls, "opacity-40")}>
      {children}
    </span>
  )
}

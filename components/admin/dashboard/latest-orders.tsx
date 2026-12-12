"use client"

import Link from "next/link"
import { useState } from "react"
import { StatusBadge } from "@/components/admin/status-badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { cn } from "@/lib/utils"
import type { OrderStatus } from "@/lib/orders"

export type LatestOrder = {
  id: string
  number: number
  customer_name: string
  title: string
  thumbUrl: string | null
  weddingLabel: string
  size: string | null
  priceLabel: string
  depositLabel: string
  status: OrderStatus
}

const TABS: { key: OrderStatus | "all"; label: string }[] = [
  { key: "all", label: "الكل" },
  { key: "new", label: "جديد" },
  { key: "confirmed", label: "مؤكد" },
  { key: "out", label: "عند الزبون" },
  { key: "returned", label: "مُرجع" },
]

export function LatestOrders({ orders }: { orders: LatestOrder[] }) {
  const [tab, setTab] = useState<(typeof TABS)[number]["key"]>("all")
  const rows = tab === "all" ? orders : orders.filter((o) => o.status === tab)

  return (
    <div className="overflow-hidden rounded-xl border bg-card">
      <div className="flex flex-wrap items-center gap-2 border-b px-[18px] py-3.5">
        <h3 className="text-[15px] font-bold">آخر الطلبات</h3>
        <div className="ms-auto flex flex-wrap gap-1.5" role="tablist">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={tab === t.key}
              onClick={() => setTab(t.key)}
              className={cn(
                "rounded-[7px] px-2.5 py-1 text-[12.5px] text-muted-foreground",
                tab === t.key && "bg-muted font-bold text-foreground",
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>
      {rows.length === 0 ? (
        <p className="p-8 text-center text-sm text-muted-foreground">لا توجد طلبات هنا بعد.</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>رقم</TableHead>
              <TableHead>الزبون</TableHead>
              <TableHead>اللباس</TableHead>
              <TableHead>تاريخ العرس</TableHead>
              <TableHead>المقاس</TableHead>
              <TableHead>الثمن</TableHead>
              <TableHead>العربون</TableHead>
              <TableHead>الحالة</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((o) => (
              <TableRow key={o.id} className="relative cursor-pointer">
                <TableCell>
                  <Link href={`/admin/orders/${o.id}`} className="num after:absolute after:inset-0">#{o.number}</Link>
                </TableCell>
                <TableCell>{o.customer_name}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2.5">
                    <Thumb url={o.thumbUrl} className="h-9 w-[30px] rounded-md" />
                    {o.title}
                  </div>
                </TableCell>
                <TableCell>{o.weddingLabel}</TableCell>
                <TableCell><span className="num">{o.size ?? "—"}</span></TableCell>
                <TableCell><span className="num">{o.priceLabel}</span></TableCell>
                <TableCell><span className="num">{o.depositLabel}</span></TableCell>
                <TableCell><StatusBadge status={o.status} /></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  )
}

export function Thumb({ url, className }: { url: string | null; className?: string }) {
  return (
    <div className={cn("shrink-0 overflow-hidden bg-muted", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {url && <img src={url} alt="" className="size-full object-cover" />}
    </div>
  )
}

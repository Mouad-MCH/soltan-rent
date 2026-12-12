"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import { CalendarDays, ChevronLeft, ChevronRight, ListFilter, Search, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  CAL_KINDS,
  calHref,
  monthTitleAr,
  monthWeeks,
  rangeTitleAr,
  shiftMonth,
  weekStart,
  WEEKDAYS_SHORT_AR,
  type CalHide,
  type CalState,
} from "@/lib/calendar"
import { cn } from "@/lib/utils"

const HIDE_LABEL: Record<CalHide, string> = { pickup: "الاستلام", wedding: "الأعراس", return: "الإرجاع", new: "الطلبات غير المؤكدة" }

export function CalendarToolbar({ state, today, range }: { state: CalState; today: string; range: { from: string; to: string } }) {
  const router = useRouter()

  return (
    <div className="flex flex-wrap items-center gap-2.5 border-b px-4 py-3.5 sm:px-[18px]">
      <SearchBox state={state} />

      <Button variant="outline" asChild>
        <Link href={calHref(state, { date: today })}>اليوم</Link>
      </Button>

      <WeekPicker state={state} today={today} label={state.view === "month" ? monthTitleAr(state.date.slice(0, 7)) : rangeTitleAr(range.from, range.to)} />

      <div className="ms-auto flex items-center gap-2.5">
        <div className="flex rounded-lg border p-0.5" role="tablist" aria-label="العرض">
          {(["week", "month"] as const).map((v) => (
            <Link
              key={v}
              href={calHref(state, { view: v })}
              role="tab"
              aria-selected={state.view === v}
              className={cn("rounded-md px-3 py-1 text-[13px] text-muted-foreground", state.view === v && "bg-muted font-bold text-foreground")}
            >
              {v === "week" ? "أسبوع" : "شهر"}
            </Link>
          ))}
        </div>

        <DropdownMenu dir="rtl">
          <DropdownMenuTrigger asChild>
            <Button variant="outline">
              <ListFilter />
              تصفية
              {state.hide.length > 0 && <span className="num rounded-full bg-[var(--noir)] px-1.5 text-[11px] text-white">{state.hide.length}</span>}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>إظهار</DropdownMenuLabel>
            {([...CAL_KINDS, "new"] as CalHide[]).map((h, i) => (
              <div key={h}>
                {i === CAL_KINDS.length && <DropdownMenuSeparator />}
                <DropdownMenuCheckboxItem
                  checked={!state.hide.includes(h)}
                  onSelect={(e) => e.preventDefault()}
                  onCheckedChange={(show) =>
                    router.replace(calHref(state, { hide: show ? state.hide.filter((x) => x !== h) : [...state.hide, h] }))
                  }
                >
                  {HIDE_LABEL[h]}
                </DropdownMenuCheckboxItem>
              </div>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  )
}

/** Filters by name, phone or order number; updates the URL as you type. */
function SearchBox({ state }: { state: CalState }) {
  const router = useRouter()
  const [value, setValue] = useState(state.q)
  const latest = useRef(state)
  useEffect(() => {
    latest.current = state
  }, [state])

  useEffect(() => {
    if (value.trim() === latest.current.q) return
    const t = setTimeout(() => router.replace(calHref(latest.current, { q: value.trim() })), 300)
    return () => clearTimeout(t)
  }, [value, router])

  return (
    <div className="relative w-full sm:max-w-[320px]">
      <Search className="pointer-events-none absolute top-1/2 start-3 size-4 -translate-y-1/2 text-muted-foreground" />
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="بحث في الرزنامة: اسم، هاتف، رقم الطلب…"
        className="h-9 w-full rounded-lg border bg-background ps-9 pe-8 text-[13.5px] outline-none focus:border-foreground/30"
      />
      {value && (
        <button type="button" aria-label="مسح" onClick={() => setValue("")} className="absolute top-1/2 end-2.5 -translate-y-1/2 text-muted-foreground hover:text-foreground">
          <X className="size-4" />
        </button>
      )}
    </div>
  )
}

/** The shown range as a button; opens a small month to jump to any week. */
function WeekPicker({ state, today, label }: { state: CalState; today: string; label: string }) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [month, setMonth] = useState(state.date.slice(0, 7))
  const { weeks } = monthWeeks(month)
  const current = weekStart(state.date)

  return (
    <DropdownMenu
      dir="rtl"
      open={open}
      onOpenChange={(o) => {
        setOpen(o)
        if (o) setMonth(state.date.slice(0, 7))
      }}
    >
      <DropdownMenuTrigger asChild>
        <Button variant="outline">
          <CalendarDays />
          {label}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-72 p-3">
        <div className="mb-2 flex items-center justify-between">
          <button type="button" aria-label="الشهر السابق" onClick={() => setMonth(shiftMonth(month, -1))} className="grid size-7 place-items-center rounded-md hover:bg-muted">
            <ChevronRight className="size-4" />
          </button>
          <span className="text-sm font-bold">{monthTitleAr(month)}</span>
          <button type="button" aria-label="الشهر التالي" onClick={() => setMonth(shiftMonth(month, 1))} className="grid size-7 place-items-center rounded-md hover:bg-muted">
            <ChevronLeft className="size-4" />
          </button>
        </div>
        <div className="grid grid-cols-7 text-center text-[11px] text-muted-foreground">
          {WEEKDAYS_SHORT_AR.map((w) => (
            <span key={w} className="py-1">
              {w}
            </span>
          ))}
        </div>
        {weeks.map((week) => {
          const selected = state.view === "week" && week[0] === current
          return (
            <div key={week[0]} className={cn("grid grid-cols-7 rounded-md", selected && "bg-[var(--gold-bg)]")}>
              {week.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => {
                    setOpen(false)
                    router.push(calHref(state, { date: d }))
                  }}
                  className={cn(
                    "num m-0.5 grid h-8 place-items-center rounded-md text-[13px] hover:bg-muted",
                    !d.startsWith(month) && "text-muted-foreground/50",
                    d === today && "bg-[var(--noir)] font-bold text-white hover:bg-[var(--noir)]",
                  )}
                >
                  {Number(d.slice(8))}
                </button>
              ))}
            </div>
          )
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/** Month grid helpers. Dates are YYYY-MM-DD strings, handled in UTC so no timezone can shift a day. */

const iso = (d: Date) => d.toISOString().slice(0, 10)
const utc = (s: string) => new Date(`${s}T00:00:00Z`)

export const WEEKDAYS_AR = ["الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت", "الأحد"]

export function parseDay(value: unknown) {
  // Round-trip check refuses dates that don't exist, like 2026-02-30.
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && iso(utc(value)) === value ? value : null
}

export function shiftMonth(month: string, by: number) {
  const d = utc(`${month}-01`)
  d.setUTCMonth(d.getUTCMonth() + by)
  return iso(d).slice(0, 7)
}

/** The weeks (Monday → Sunday) that cover the month, as rows of 7 dates. */
export function monthWeeks(month: string) {
  const first = utc(`${month}-01`)
  const start = new Date(first)
  start.setUTCDate(1 - ((first.getUTCDay() + 6) % 7))
  const last = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0))
  const end = new Date(last)
  end.setUTCDate(last.getUTCDate() + (6 - ((last.getUTCDay() + 6) % 7)))

  const weeks: string[][] = []
  for (const d = new Date(start); d <= end; d.setUTCDate(d.getUTCDate() + 7)) {
    weeks.push(
      Array.from({ length: 7 }, (_, i) => {
        const x = new Date(d)
        x.setUTCDate(d.getUTCDate() + i)
        return iso(x)
      }),
    )
  }
  return { weeks, from: iso(start), to: iso(end) }
}

/** "دجنبر 2026" */
export function monthTitleAr(month: string) {
  return new Intl.DateTimeFormat("ar-MA", { month: "long", year: "numeric", timeZone: "UTC", numberingSystem: "latn" }).format(
    utc(`${month}-01`),
  )
}

export const WEEKDAYS_SHORT_AR = ["إثن", "ثلا", "أرب", "خمي", "جمع", "سبت", "أحد"]

/** Monday of the week containing `day`. */
export function weekStart(day: string) {
  const d = utc(day)
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7))
  return iso(d)
}

export function addDays(day: string, n: number) {
  const d = utc(day)
  d.setUTCDate(d.getUTCDate() + n)
  return iso(d)
}

export function weekDays(monday: string) {
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i))
}

/** "07 – 13 دجنبر 2026", or "28 دجنبر – 03 يناير 2027" across months. */
export function rangeTitleAr(from: string, to: string) {
  const f = (s: string, o: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("ar-MA", { ...o, timeZone: "UTC", numberingSystem: "latn" }).format(utc(s))
  const sameMonth = from.slice(0, 7) === to.slice(0, 7)
  return sameMonth
    ? `${from.slice(8)} – ${to.slice(8)} ${f(to, { month: "long", year: "numeric" })}`
    : `${from.slice(8)} ${f(from, { month: "long" })} – ${to.slice(8)} ${f(to, { month: "long", year: "numeric" })}`
}

// ---------------------------------------------------------------------------
// Calendar page state, kept in the URL: ?view=week|month&date=YYYY-MM-DD&q=…&hide=pickup,new&order=<id>
// ---------------------------------------------------------------------------

export const CAL_KINDS = ["pickup", "wedding", "return"] as const
export type CalKind = (typeof CAL_KINDS)[number]
export type CalHide = CalKind | "new"
/** `order`: the order open in the side panel. */
export type CalState = { view: "week" | "month"; date: string; q: string; hide: CalHide[]; order: string | null }

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export function parseCalState(sp: Record<string, string | string[] | undefined>, today: string): CalState {
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? ""
  const hide = one(sp.hide)
    .split(",")
    .filter((h): h is CalHide => (CAL_KINDS as readonly string[]).includes(h) || h === "new")
  return {
    view: one(sp.view) === "month" ? "month" : "week",
    date: parseDay(one(sp.date)) ?? today,
    q: one(sp.q).trim().slice(0, 60),
    hide: [...new Set(hide)],
    order: UUID.test(one(sp.order)) ? one(sp.order) : null,
  }
}

export function calHref(state: CalState, patch: Partial<CalState> = {}) {
  const s = { ...state, ...patch }
  const p = new URLSearchParams()
  if (s.view === "month") p.set("view", "month")
  p.set("date", s.date)
  if (s.q) p.set("q", s.q)
  if (s.hide.length) p.set("hide", s.hide.join(","))
  // The side panel stays open only when the link asks for it: moving around the calendar closes it.
  if ("order" in patch && patch.order) p.set("order", patch.order)
  return `/admin/calendar?${p}`
}

/** Days shown for the state: the week (Mon → Sun) or the month's full weeks. */
export function calRange(state: CalState) {
  if (state.view === "month") return monthWeeks(state.date.slice(0, 7))
  const from = weekStart(state.date)
  return { weeks: [weekDays(from)], from, to: addDays(from, 6) }
}

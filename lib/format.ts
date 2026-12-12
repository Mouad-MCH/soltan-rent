export const SHOP_TZ = "Africa/Casablanca"

/** Today in the shop's timezone, as YYYY-MM-DD. */
export function shopToday(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: SHOP_TZ }).format(now)
}

/** "السبت 12 دجنبر 2026" */
export function longDateAr(now = new Date()) {
  return new Intl.DateTimeFormat("ar-MA", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: SHOP_TZ,
    numberingSystem: "latn",
  }).format(now)
}

/** "27 دجنبر" from a YYYY-MM-DD date column. */
export function shortDateAr(isoDate: string) {
  return new Intl.DateTimeFormat("ar-MA", {
    day: "numeric",
    month: "long",
    timeZone: "UTC",
    numberingSystem: "latn",
  }).format(new Date(`${isoDate}T00:00:00Z`))
}

/** "منذ 12 دقيقة" */
export function timeAgoAr(iso: string, now = Date.now()) {
  const rtf = new Intl.RelativeTimeFormat("ar", { numeric: "auto", numberingSystem: "latn" } as Intl.RelativeTimeFormatOptions)
  const minutes = Math.round((new Date(iso).getTime() - now) / 60000)
  if (Math.abs(minutes) < 60) return rtf.format(minutes, "minute")
  const hours = Math.round(minutes / 60)
  if (Math.abs(hours) < 24) return rtf.format(hours, "hour")
  return rtf.format(Math.round(hours / 24), "day")
}

/** "1 200 DH" */
export function dh(amount: number | null | undefined) {
  if (amount == null) return "—"
  return `${groupThousands(amount)} DH`
}

/** Moroccan number → wa.me link. 06…/07… → 2126…/2127… */
export function whatsappUrl(phone: string, text?: string) {
  let digits = phone.replace(/\D/g, "")
  if (digits.startsWith("00")) digits = digits.slice(2)
  else if (digits.startsWith("0")) digits = `212${digits.slice(1)}`
  return `https://wa.me/${digits}${text ? `?text=${encodeURIComponent(text)}` : ""}`
}

export type Period = "today" | "week" | "month"

export const PERIOD_LABEL: Record<Period, string> = {
  today: "اليوم",
  week: "هذا الأسبوع",
  month: "هذا الشهر",
}

export function parsePeriod(value: unknown): Period {
  return value === "week" || value === "month" ? value : "today"
}

/** Date range [from, to] (YYYY-MM-DD, inclusive) for a period containing `today`. Weeks start on Monday. */
export function periodRange(period: Period, today: string): { from: string; to: string } {
  if (period === "today") return { from: today, to: today }
  const d = new Date(`${today}T00:00:00Z`)
  const iso = (x: Date) => x.toISOString().slice(0, 10)
  if (period === "week") {
    const monday = new Date(d)
    monday.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7))
    const sunday = new Date(monday)
    sunday.setUTCDate(monday.getUTCDate() + 6)
    return { from: iso(monday), to: iso(sunday) }
  }
  const first = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1))
  const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0))
  return { from: iso(first), to: iso(last) }
}

/** 1300 → "1 300" (space between thousands, like Moroccan price tags) */
export function groupThousands(n: number) {
  return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, "\u202F") // narrow no-break space: bidi class CS keeps "1 300" together in RTL
}

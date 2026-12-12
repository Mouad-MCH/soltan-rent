"use client"

import { useActionState, useState, useTransition } from "react"
import { CheckCircle2, Loader2 } from "lucide-react"
import { getAvailability, submitBooking, type SizeAvailability } from "@/app/[lang]/actions"
import { WhatsAppIcon } from "@/components/site/brand-icons"
import { cn } from "@/lib/utils"
import type { Dictionary } from "@/lib/i18n"

type Props = {
  kind: "outfit" | "pack"
  id: string
  sizes: string[]
  t: Dictionary["booking"]
  window: { min: string; max: string }
}

const field =
  "h-12 w-full rounded-[2px] border border-[#d9ceb8] bg-white px-3.5 text-[15px] outline-none transition-colors focus:border-or-sombre"
const label = "mb-2 block text-[13px] font-semibold tracking-[0.06em] text-texte"

export function BookingForm({ kind, id, sizes, t, window: range }: Props) {
  const [state, action, sending] = useActionState(submitBooking, undefined)
  const [date, setDate] = useState("")
  const [size, setSize] = useState("")
  const [availability, setAvailability] = useState<SizeAvailability[] | null>(null)
  const [checking, startChecking] = useTransition()
  const [formKey, setFormKey] = useState(0)

  function onDate(value: string) {
    setDate(value)
    setAvailability(null)
    if (!value) return
    startChecking(async () => {
      const result = await getAvailability(kind, id, value)
      setAvailability(result)
      // Keep the chosen size only if it is still free on the new date.
      setSize((s) => (s === "unknown" || result.some((r) => r.size === s && r.available) ? s : ""))
    })
  }

  if (state?.ok) {
    return (
      <div className="grid justify-items-center gap-4 border border-or/50 bg-white p-6 text-center sm:p-8">
        <CheckCircle2 className="size-12 stroke-[1.4] text-or-sombre" />
        <h3 className="font-display text-2xl font-semibold">{t.successTitle}</h3>
        <p className="text-[15px] leading-relaxed text-sourd">{t.successText.replace("{number}", String(state.number))}</p>
        <a
          href={state.whatsappHref}
          target="_blank"
          rel="noreferrer"
          className="inline-flex h-[52px] w-full items-center justify-center gap-2.5 rounded-[2px] bg-whatsapp px-6 text-[15px] font-semibold text-white hover:brightness-95"
        >
          <WhatsAppIcon className="size-5" />
          {t.sendWhatsapp}
        </a>
        <button
          type="button"
          onClick={() => {
            setFormKey((k) => k + 1)
            setDate("")
            setSize("")
            setAvailability(null)
          }}
          className="text-sm text-sourd underline-offset-4 hover:underline"
        >
          {t.another}
        </button>
      </div>
    )
  }

  const list: SizeAvailability[] = availability ?? sizes.map((s) => ({ size: s, available: true }))
  const allBooked = availability !== null && availability.length > 0 && availability.every((a) => !a.available)
  const error = state && !state.ok ? t.errors[state.error] : null

  return (
    <form key={formKey} action={action} className="grid gap-5 border border-[#e4dac6] bg-white p-5 sm:p-7">
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="size" value={size} />
      {/* Honeypot, hidden from people */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />

      <div>
        <label htmlFor="wedding_date" className={label}>
          {t.weddingDate}
        </label>
        <input
          id="wedding_date"
          name="wedding_date"
          type="date"
          required
          min={range.min}
          max={range.max}
          value={date}
          onChange={(e) => onDate(e.target.value)}
          className={field}
        />
      </div>

      {sizes.length > 0 && (
        <fieldset>
          <legend className={cn(label, "flex items-center gap-2")}>
            {t.size}
            {checking && (
              <span className="flex items-center gap-1 font-normal text-sourd">
                <Loader2 className="size-3.5 animate-spin" />
                {t.checking}
              </span>
            )}
          </legend>
          {!date && <p className="mb-3 text-[13px] text-sourd">{t.pickDate}</p>}
          <div className="flex flex-wrap gap-2">
            {list.map(({ size: s, available }) => {
              const disabled = !date || checking || !available
              return (
                <button
                  key={s}
                  type="button"
                  disabled={disabled}
                  aria-pressed={size === s}
                  onClick={() => setSize(s)}
                  title={date ? (available ? t.available : t.booked) : undefined}
                  className={cn(
                    "grid min-w-14 justify-items-center rounded-[2px] border px-3 py-2 text-[15px] font-semibold transition-colors",
                    size === s ? "border-noir bg-noir text-or-clair" : "border-[#d9ceb8] hover:border-noir",
                    disabled && "cursor-not-allowed opacity-45 hover:border-[#d9ceb8]",
                    date && !available && "line-through",
                  )}
                >
                  <span dir="ltr">{s}</span>
                  {date && availability && (
                    <small className={cn("text-[10px] font-medium", available ? "text-emerald-700" : "text-sourd")}>
                      {available ? t.available : t.booked}
                    </small>
                  )}
                </button>
              )
            })}
          </div>
          <label className="mt-3 flex cursor-pointer items-center gap-2.5 text-sm text-sourd">
            <input
              type="checkbox"
              checked={size === "unknown"}
              onChange={(e) => setSize(e.target.checked ? "unknown" : "")}
              className="size-4 accent-[var(--color-or-sombre)]"
            />
            {t.sizeUnknown}
          </label>
          {allBooked && <p className="mt-3 text-[13px] text-or-sombre">{t.allBooked}</p>}
        </fieldset>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className={label}>
            {t.name}
          </label>
          <input id="name" name="name" required minLength={2} maxLength={80} autoComplete="name" className={field} />
        </div>
        <div>
          <label htmlFor="phone" className={label}>
            {t.phone}
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            required
            inputMode="tel"
            autoComplete="tel"
            placeholder={t.phonePlaceholder}
            dir="ltr"
            className={cn(field, "rtl:text-right")}
          />
        </div>
      </div>

      <div>
        <label htmlFor="note" className={label}>
          {t.note}
        </label>
        <textarea
          id="note"
          name="note"
          rows={2}
          maxLength={500}
          placeholder={t.notePlaceholder}
          className={cn(field, "h-auto py-3")}
        />
      </div>

      {error && (
        <p role="alert" className="bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={sending || (sizes.length > 0 && !size)}
        className="inline-flex h-[52px] items-center justify-center gap-2.5 rounded-[2px] bg-or px-6 text-[15px] font-semibold text-noir transition-colors hover:bg-or-clair disabled:cursor-not-allowed disabled:opacity-50"
      >
        {sending && <Loader2 className="size-4 animate-spin" />}
        {sending ? t.sending : t.submit}
      </button>
      <p className="text-center text-xs text-sourd">{t.finalNote}</p>
    </form>
  )
}

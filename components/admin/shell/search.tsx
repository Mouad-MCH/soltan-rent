"use client"

import { useEffect, useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { Inbox, Search, Shirt } from "lucide-react"
import { searchAdmin, type SearchResult } from "@/app/admin/(panel)/search/actions"
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"

const EMPTY: SearchResult = { orders: [], outfits: [] }

export function AdminSearch() {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<SearchResult>(EMPTY)
  const [pending, startTransition] = useTransition()

  // ⌘K / Ctrl+K opens the search.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setOpen((o) => !o)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  // Search 250 ms after typing stops.
  useEffect(() => {
    const q = query.trim()
    const timer = setTimeout(() => {
      if (!q) return setResults(EMPTY)
      startTransition(async () => setResults(await searchAdmin(q)))
    }, 250)
    return () => clearTimeout(timer)
  }, [query])

  function go(href: string) {
    setOpen(false)
    setQuery("")
    router.push(href)
  }

  const nothing = query.trim() && !pending && !results.orders.length && !results.outfits.length

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="بحث"
        className="flex h-[38px] items-center gap-2 rounded-[9px] border bg-background px-[9px] text-muted-foreground hover:border-foreground/20 md:w-[220px] md:px-3 xl:w-[300px]"
      >
        <Search className="size-[18px] shrink-0 stroke-[1.75]" />
        <span className="hidden truncate md:inline">ابحث عن زبون أو لباس…</span>
        <kbd className="num ms-auto hidden rounded border bg-card px-[5px] text-[11px] xl:inline">⌘K</kbd>
      </button>

      <CommandDialog open={open} onOpenChange={setOpen} title="بحث" description="ابحث عن زبون أو لباس">
        <Command shouldFilter={false} dir="rtl">
          <CommandInput placeholder="اسم الزبون، الهاتف، رقم الطلب أو اسم اللباس…" value={query} onValueChange={setQuery} />
          <CommandList>
            {/* Results come from the server, so cmdk's own filtering is off. */}
            {nothing && <CommandEmpty>لا توجد نتائج.</CommandEmpty>}
            {!query.trim() && (
              <p className="py-6 text-center text-sm text-muted-foreground">اكتب اسماً أو رقم هاتف أو رقم طلب.</p>
            )}
            {results.orders.length > 0 && (
              <CommandGroup heading="الطلبات">
                {results.orders.map((o) => (
                  <CommandItem key={o.id} value={`order-${o.id}`} onSelect={() => go(`/admin/orders?q=${o.number}`)}>
                    <Inbox />
                    <span>{o.customer_name}</span>
                    <span className="num ms-auto text-xs text-muted-foreground">#{o.number} · {o.phone}</span>
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
            {results.outfits.length > 0 && (
              <CommandGroup heading="الملابس">
                {results.outfits.map((o) => (
                  <CommandItem key={o.id} value={`outfit-${o.id}`} onSelect={() => go(`/admin/outfits/${o.id}`)}>
                    <Shirt />
                    <span>{o.name_ar}</span>
                    <span className="ms-auto text-xs text-muted-foreground" dir="ltr">{o.name_fr}</span>
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  )
}

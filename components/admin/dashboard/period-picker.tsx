"use client"

import Link from "next/link"
import { Calendar, Check, ChevronDown } from "lucide-react"
import { PERIOD_LABEL, type Period } from "@/lib/format"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export function PeriodPicker({ value }: { value: Period }) {
  return (
    <DropdownMenu dir="rtl">
      <DropdownMenuTrigger className="inline-flex h-[38px] items-center gap-[7px] rounded-[9px] border bg-card px-3.5 text-[13.5px] font-bold">
        <Calendar className="size-[18px] stroke-[1.75]" />
        {PERIOD_LABEL[value]}
        <ChevronDown className="size-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-40">
        {(Object.keys(PERIOD_LABEL) as Period[]).map((p) => (
          <DropdownMenuItem key={p} asChild>
            <Link href={p === "today" ? "/admin" : `/admin?period=${p}`} replace scroll={false}>
              {PERIOD_LABEL[p]}
              {p === value && <Check className="ms-auto" />}
            </Link>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

"use client"

import { useRouter } from "next/navigation"
import { Sheet, SheetContent } from "@/components/ui/sheet"

/** Side panel for the order picked in the calendar. Closing it removes ?order= from the URL. */
export function OrderSheet({ open, closeHref, children }: { open: boolean; closeHref: string; children: React.ReactNode }) {
  const router = useRouter()
  return (
    <Sheet open={open} onOpenChange={(o) => !o && router.replace(closeHref, { scroll: false })}>
      <SheetContent side="left" showCloseButton={false} className="w-full gap-0 overflow-y-auto p-0 sm:max-w-[460px]">
        {children}
      </SheetContent>
    </Sheet>
  )
}

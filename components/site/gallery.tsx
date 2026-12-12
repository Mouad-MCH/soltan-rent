"use client"

import { useState } from "react"
import Image from "next/image"
import { cn } from "@/lib/utils"

export function Gallery({ photos, alt }: { photos: string[]; alt: string }) {
  const [active, setActive] = useState(0)
  if (!photos.length) return <div className="aspect-[4/5] bg-ivoire-2" />

  return (
    <div className="grid gap-3">
      <div className="relative aspect-[4/5] overflow-hidden bg-ivoire-2">
        <Image src={photos[active]} alt={alt} fill priority sizes="(min-width: 1024px) 600px, 100vw" className="object-cover" />
      </div>
      {photos.length > 1 && (
        <div className="grid grid-cols-5 gap-2 sm:grid-cols-6 sm:gap-3">
          {photos.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`${alt} ${i + 1}`}
              aria-current={i === active}
              className={cn(
                "relative aspect-[3/4] overflow-hidden bg-ivoire-2 outline-offset-2 transition-opacity",
                i === active ? "outline outline-2 outline-or" : "opacity-70 hover:opacity-100",
              )}
            >
              <Image src={src} alt="" fill sizes="90px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

"use client"

import { useRef, useState, useTransition } from "react"
import { ArrowLeft, ArrowRight, ImagePlus, Loader2, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { createClient } from "@/lib/supabase/client"
import { addPhoto, deletePhoto, reorderPhotos } from "@/app/admin/(panel)/outfits/actions"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type Photo = { id: string; url: string }

const MAX_PHOTOS = 6
const MAX_SIDE = 1600

/** Shrink to at most 1600px and convert to WebP before upload (bucket limit 5 MB). */
async function toWebp(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement("canvas")
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("encode failed"))), "image/webp", 0.85),
  )
}

export function PhotoManager({ outfitId, photos }: { outfitId: string; photos: Photo[] }) {
  const [order, setOrder] = useState(photos)
  const [uploading, setUploading] = useState(0)
  const [dragId, setDragId] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()
  const inputRef = useRef<HTMLInputElement>(null)

  // Server data wins after each refresh (reset local order when props change).
  const [prevPhotos, setPrevPhotos] = useState(photos)
  if (photos !== prevPhotos) {
    setPrevPhotos(photos)
    setOrder(photos)
  }

  const free = MAX_PHOTOS - order.length

  async function upload(files: FileList | null) {
    if (!files?.length) return
    const list = Array.from(files).slice(0, free)
    if (files.length > free) toast.warning(`الحد الأقصى ${MAX_PHOTOS} صور. سيتم رفع ${list.length} فقط.`)
    setUploading(list.length)
    const supabase = createClient()
    for (const file of list) {
      try {
        const blob = await toWebp(file)
        const path = `${outfitId}/${crypto.randomUUID()}.webp`
        const { error } = await supabase.storage
          .from("outfits")
          .upload(path, blob, { contentType: "image/webp", cacheControl: "31536000" })
        if (error) throw error
        const result = await addPhoto(outfitId, path)
        if (result.error) throw new Error(result.error)
      } catch (e) {
        toast.error(`تعذر رفع ${file.name}`, { description: e instanceof Error ? e.message : undefined })
      } finally {
        setUploading((n) => n - 1)
      }
    }
    if (inputRef.current) inputRef.current.value = ""
  }

  function saveOrder(next: Photo[]) {
    setOrder(next)
    startTransition(async () => {
      const { error } = await reorderPhotos(outfitId, next.map((p) => p.id))
      if (error) toast.error(error)
    })
  }

  function move(index: number, delta: number) {
    const target = index + delta
    if (target < 0 || target >= order.length) return
    const next = [...order]
    ;[next[index], next[target]] = [next[target], next[index]]
    saveOrder(next)
  }

  function dropOn(targetId: string) {
    if (!dragId || dragId === targetId) return
    const next = order.filter((p) => p.id !== dragId)
    const at = next.findIndex((p) => p.id === targetId)
    next.splice(at, 0, order.find((p) => p.id === dragId)!)
    setDragId(null)
    saveOrder(next)
  }

  function remove(id: string) {
    setOrder((o) => o.filter((p) => p.id !== id))
    startTransition(async () => {
      const { error } = await deletePhoto(id)
      if (error) toast.error(error)
    })
  }

  return (
    <div className="grid gap-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {order.map((photo, i) => (
          <div
            key={photo.id}
            draggable
            onDragStart={() => setDragId(photo.id)}
            onDragEnd={() => setDragId(null)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => dropOn(photo.id)}
            className={cn(
              "group relative aspect-[3/4] cursor-grab overflow-hidden rounded-lg border bg-muted",
              dragId === photo.id && "opacity-40",
            )}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo.url} alt="" className="size-full object-cover" draggable={false} />
            {i === 0 && (
              <span className="absolute start-2 top-2 rounded bg-[#141210]/85 px-1.5 py-0.5 text-[11px] text-[#E4C97F]">
                الغلاف
              </span>
            )}
            <div className="absolute inset-x-0 bottom-0 flex justify-between gap-1 bg-gradient-to-t from-black/60 p-1.5 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
              <div className="flex gap-1">
                <IconButton label="تقديم" onClick={() => move(i, -1)} disabled={i === 0 || pending}>
                  <ArrowRight />
                </IconButton>
                <IconButton label="تأخير" onClick={() => move(i, 1)} disabled={i === order.length - 1 || pending}>
                  <ArrowLeft />
                </IconButton>
              </div>
              <IconButton label="حذف الصورة" onClick={() => remove(photo.id)} disabled={pending}>
                <Trash2 />
              </IconButton>
            </div>
          </div>
        ))}

        {Array.from({ length: uploading }, (_, i) => (
          <div key={`up-${i}`} className="grid aspect-[3/4] place-items-center rounded-lg border bg-muted">
            <Loader2 className="size-5 animate-spin text-muted-foreground" />
          </div>
        ))}

        {free - uploading > 0 && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading > 0}
            className="grid aspect-[3/4] place-items-center rounded-lg border-2 border-dashed text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground"
          >
            <span className="grid justify-items-center gap-1 text-xs">
              <ImagePlus className="size-6" />
              إضافة صور
            </span>
          </button>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        hidden
        onChange={(e) => upload(e.target.files)}
      />
      <p className="text-xs text-muted-foreground">
        حتى {MAX_PHOTOS} صور. الصورة الأولى هي الغلاف. اسحب الصور لتغيير ترتيبها.
      </p>
    </div>
  )
}

function IconButton({
  label,
  children,
  ...props
}: { label: string; children: React.ReactNode } & React.ComponentProps<"button">) {
  return (
    <Button type="button" size="icon-sm" variant="secondary" aria-label={label} title={label} {...props}>
      {children}
    </Button>
  )
}

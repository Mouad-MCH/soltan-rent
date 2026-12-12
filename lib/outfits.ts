import "server-only"
import { createClient } from "@/lib/supabase/server"

export const MAX_PHOTOS = 6
export const PHOTO_BUCKET = "outfits"

export function photoUrl(path: string) {
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${PHOTO_BUCKET}/${path}`
}

export async function listCategories() {
  const supabase = await createClient()
  const { data, error } = await supabase.from("categories").select("id, slug, name_ar, name_fr").order("sort")
  if (error) throw error
  return data
}

export async function listOutfits() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("outfits")
    .select(
      "id, slug, name_ar, name_fr, price_from, show_price, published, created_at, category:categories(name_ar), photos:outfit_photos(path, sort), pieces(id, active)",
    )
    .order("sort")
    .order("created_at", { ascending: false })
  if (error) throw error
  return data.map((o) => {
    const cover = [...o.photos].sort((a, b) => a.sort - b.sort)[0]
    return {
      ...o,
      coverUrl: cover ? photoUrl(cover.path) : null,
      activePieces: o.pieces.filter((p) => p.active).length,
    }
  })
}

export async function getOutfit(id: string) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("outfits")
    .select("*, photos:outfit_photos(id, path, sort), pieces(id, size, label, active, created_at)")
    .eq("id", id)
    .maybeSingle()
  if (error) throw error
  if (!data) return null
  return {
    ...data,
    photos: [...data.photos].sort((a, b) => a.sort - b.sort).map((p) => ({ ...p, url: photoUrl(p.path) })),
    pieces: [...data.pieces].sort(
      (a, b) => a.size.localeCompare(b.size, "fr", { numeric: true }) || a.created_at.localeCompare(b.created_at),
    ),
  }
}

export type OutfitDetail = NonNullable<Awaited<ReturnType<typeof getOutfit>>>

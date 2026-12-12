import "server-only"
import { createClient } from "@/lib/supabase/server"
import { photoUrl } from "@/lib/outfits"

type PhotoRow = { path: string; sort: number }
const cover = (photos: PhotoRow[]) => {
  const p = [...photos].sort((a, b) => a.sort - b.sort)[0]
  return p ? photoUrl(p.path) : null
}

export async function listPacks() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("packs")
    .select(
      "id, slug, name_ar, name_fr, price, deposit, featured, published, sort, created_at, outfits:pack_outfits(outfit:outfits(id, name_ar, published, photos:outfit_photos(path, sort)))",
    )
    .order("sort")
    .order("created_at", { ascending: false })
  if (error) throw error
  return data.map((p) => {
    const outfits = p.outfits.map((x) => x.outfit)
    return {
      ...p,
      outfits: outfits.map((o) => ({ id: o.id, name: o.name_ar, published: o.published })),
      coverUrl: outfits.map((o) => cover(o.photos)).find(Boolean) ?? null,
    }
  })
}

export async function getPack(id: string) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("packs")
    .select("*, outfits:pack_outfits(outfit_id)")
    .eq("id", id)
    .maybeSingle()
  if (error) throw error
  if (!data) return null
  const { outfits, ...pack } = data
  return { ...pack, outfitIds: outfits.map((o) => o.outfit_id) }
}

/** Every outfit, grouped by category, to choose a pack's contents from. */
export async function outfitChoices() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("outfits")
    .select("id, name_ar, price_from, deposit, published, category:categories(id, name_ar, sort), photos:outfit_photos(path, sort), pieces(size, active)")
    .order("sort")
    .order("created_at", { ascending: false })
  if (error) throw error
  return data.map((o) => ({
    id: o.id,
    name: o.name_ar,
    price: o.price_from,
    deposit: o.deposit,
    published: o.published,
    category: o.category,
    thumbUrl: cover(o.photos),
    sizes: [...new Set(o.pieces.filter((p) => p.active).map((p) => p.size))].sort((a, b) =>
      a.localeCompare(b, "fr", { numeric: true }),
    ),
  }))
}

export type PackDetail = NonNullable<Awaited<ReturnType<typeof getPack>>>
export type OutfitChoice = Awaited<ReturnType<typeof outfitChoices>>[number]

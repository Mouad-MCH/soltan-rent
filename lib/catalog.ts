// Public catalogue data for the website. Cached (no cookies, publishable key);
// admin changes call updateTag(CATALOGUE_TAG) so the site updates at once.
import { createClient } from "@supabase/supabase-js"
import { cacheLife, cacheTag } from "next/cache"
import type { Database } from "@/lib/database.types"

export const CATALOGUE_TAG = "catalogue"

export function publicClient() {
  return createClient<Database>(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}

export function publicPhotoUrl(path: string) {
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/outfits/${path}`
}

function sortPhotos<T extends { sort: number; path: string }>(photos: T[]) {
  return [...photos].sort((a, b) => a.sort - b.sort).map((p) => publicPhotoUrl(p.path))
}

function sortSizes(sizes: string[]) {
  return [...new Set(sizes)].sort((a, b) => a.localeCompare(b, "fr", { numeric: true }))
}

export async function getSettings() {
  "use cache"
  cacheTag(CATALOGUE_TAG)
  cacheLife("hours")
  const { data, error } = await publicClient().from("settings").select("*").eq("id", 1).single()
  if (error) throw error
  return data
}

export async function getCategories() {
  "use cache"
  cacheTag(CATALOGUE_TAG)
  cacheLife("hours")
  const { data, error } = await publicClient().from("categories").select("id, slug, name_fr, name_ar").order("sort")
  if (error) throw error
  return data
}

const OUTFIT_FIELDS =
  "id, slug, name_fr, name_ar, description_fr, description_ar, price_from, deposit, includes_fr, includes_ar, show_price, sort, category:categories(id, slug, name_fr, name_ar), photos:outfit_photos(path, sort), pieces(size)"

type RawOutfit = {
  id: string
  slug: string
  name_fr: string
  name_ar: string
  description_fr: string | null
  description_ar: string | null
  price_from: number | null
  deposit: number | null
  includes_fr: string[]
  includes_ar: string[]
  show_price: boolean
  sort: number
  category: { id: number; slug: string; name_fr: string; name_ar: string } | null
  photos: { path: string; sort: number }[]
  pieces: { size: string }[]
}

function shapeOutfit(o: RawOutfit) {
  const { photos, pieces, ...rest } = o
  return {
    ...rest,
    price: o.show_price ? o.price_from : null,
    deposit: o.show_price ? o.deposit : null,
    photos: sortPhotos(photos),
    sizes: sortSizes(pieces.map((p) => p.size)),
  }
}

export type PublicOutfit = ReturnType<typeof shapeOutfit>

/** All published outfits (RLS only returns published ones and active pieces). */
export async function getOutfits() {
  "use cache"
  cacheTag(CATALOGUE_TAG)
  cacheLife("hours")
  const { data, error } = await publicClient().from("outfits").select(OUTFIT_FIELDS).order("sort").order("created_at")
  if (error) throw error
  return (data as unknown as RawOutfit[]).map(shapeOutfit)
}

export async function getOutfit(slug: string) {
  const outfits = await getOutfits()
  return outfits.find((o) => o.slug === slug) ?? null
}

export async function getPacks() {
  "use cache"
  cacheTag(CATALOGUE_TAG)
  cacheLife("hours")
  const { data, error } = await publicClient()
    .from("packs")
    .select("id, slug, name_fr, name_ar, description_fr, description_ar, price, deposit, featured, sort, items:pack_outfits(outfit_id)")
    .order("featured", { ascending: false })
    .order("sort")
  if (error) throw error
  const outfits = await getOutfits()
  return data
    .map((p) => {
      const members = p.items.map((i) => outfits.find((o) => o.id === i.outfit_id)).filter((o): o is PublicOutfit => !!o)
      // Sizes for the clothes in the pack (shoes have their own sizes).
      const clothes = members.filter((o) => o.category?.slug !== "chaussures")
      return {
        ...p,
        outfits: members,
        cover: clothes[0]?.photos[0] ?? members[0]?.photos[0] ?? null,
        sizes: sortSizes(clothes.flatMap((o) => o.sizes)),
      }
    })
    .filter((p) => p.outfits.length > 0)
}

export type PublicPack = Awaited<ReturnType<typeof getPacks>>[number]

export async function getPack(slug: string) {
  const packs = await getPacks()
  return packs.find((p) => p.slug === slug) ?? null
}

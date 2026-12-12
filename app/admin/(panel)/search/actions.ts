"use server"

import { requireAdmin } from "@/lib/auth"
import { orderSearch } from "@/lib/orders"
import { createClient } from "@/lib/supabase/server"

export type SearchResult = {
  orders: { id: string; number: number; customer_name: string; phone: string; status: string }[]
  outfits: { id: string; name_ar: string; name_fr: string; published: boolean }[]
}

export async function searchAdmin(query: string): Promise<SearchResult> {
  await requireAdmin()
  const search = orderSearch(query)
  if (!search) return { orders: [], outfits: [] }
  const { q, filter } = search

  const supabase = await createClient()
  const [orders, outfits] = await Promise.all([
    supabase
      .from("orders")
      .select("id, number, customer_name, phone, status")
      .or(filter)
      .order("created_at", { ascending: false })
      .limit(6),
    supabase
      .from("outfits")
      .select("id, name_ar, name_fr, published")
      .or(`name_ar.ilike.%${q}%,name_fr.ilike.%${q}%`)
      .order("sort")
      .limit(6),
  ])
  return { orders: orders.data ?? [], outfits: outfits.data ?? [] }
}

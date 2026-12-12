"use server"

import { requireAdmin } from "@/lib/auth"
import { createClient } from "@/lib/supabase/server"

export type SearchResult = {
  orders: { id: string; number: number; customer_name: string; phone: string; status: string }[]
  outfits: { id: string; name_ar: string; name_fr: string; published: boolean }[]
}

export async function searchAdmin(query: string): Promise<SearchResult> {
  await requireAdmin()
  // Keep only characters that are safe inside a PostgREST or() filter.
  const q = query.replace(/[,()%*\\:"']/g, " ").trim().slice(0, 60)
  if (q.length < 2 && !/^\d+$/.test(q)) return { orders: [], outfits: [] }

  const supabase = await createClient()
  const number = q.replace(/^#/, "")
  const orderFilter = [`customer_name.ilike.%${q}%`, `phone.ilike.%${q.replace(/\s/g, "")}%`]
  if (/^\d{1,9}$/.test(number)) orderFilter.push(`number.eq.${number}`)

  const [orders, outfits] = await Promise.all([
    supabase
      .from("orders")
      .select("id, number, customer_name, phone, status")
      .or(orderFilter.join(","))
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

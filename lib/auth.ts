import "server-only"
import { io } from "next/cache"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"

export type Admin = { id: string; email: string }

/** Verified admin for the current request, or null. */
export async function getAdmin(): Promise<Admin | null> {
  // The Supabase client reads the clock (token expiry): render this at request time.
  await io()
  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()
  const claims = data?.claims
  if (!claims || claims.app_metadata?.role !== "admin") return null
  return { id: claims.sub, email: claims.email ?? "" }
}

/** Use in admin pages, layouts and every Server Action. */
export async function requireAdmin(): Promise<Admin> {
  const admin = await getAdmin()
  if (!admin) redirect("/admin/login")
  return admin
}

/** Only allow redirects back into the admin panel (no open redirect). */
export function safeAdminPath(next: unknown): string {
  if (typeof next !== "string") return "/admin"
  if (!next.startsWith("/admin") || next.startsWith("//") || next.includes("\\")) return "/admin"
  return next
}

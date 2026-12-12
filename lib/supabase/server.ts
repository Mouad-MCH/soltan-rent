import "server-only"
import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"
import { io } from "next/cache"
import type { Database } from "@/lib/database.types"

export async function createClient() {
  // The Supabase client reads the clock (token expiry), so it must run at
  // request time under Cache Components. io() resolves at once in actions/routes.
  await io()
  const cookieStore = await cookies()

  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            for (const { name, value, options } of cookiesToSet) {
              cookieStore.set(name, value, options)
            }
          } catch {
            // Called from a Server Component, where cookies are read-only.
            // The proxy refreshes the session, so this is safe to ignore.
          }
        },
      },
    },
  )
}

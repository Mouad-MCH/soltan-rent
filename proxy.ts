import { createServerClient } from "@supabase/ssr"
import { NextResponse, type NextRequest } from "next/server"

// Admin pages anyone may open (sign-in and password recovery).
const PUBLIC_ADMIN_PATHS = ["/admin/login", "/admin/forgot-password", "/admin/auth/confirm"]

export async function proxy(request: NextRequest) {
  // Public site: every page lives under /fr or /ar. Anything else ("/", "/collections", …)
  // goes to the same path in the browser's language. No session work needed.
  const path = request.nextUrl.pathname
  if (path !== "/admin" && !path.startsWith("/admin/")) {
    if (/^\/(fr|ar)(\/|$)/.test(path)) return NextResponse.next()
    const prefersArabic = /^\s*ar\b/i.test(request.headers.get("accept-language") ?? "")
    const url = request.nextUrl.clone()
    url.pathname = `/${prefersArabic ? "ar" : "fr"}${path === "/" ? "" : path}`
    return NextResponse.redirect(url)
  }

  let response = NextResponse.next({ request })
  let cacheHeaders: Record<string, string> = {}

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet, headers) {
          for (const { name, value } of cookiesToSet) request.cookies.set(name, value)
          response = NextResponse.next({ request })
          for (const { name, value, options } of cookiesToSet) {
            response.cookies.set(name, value, options)
          }
          cacheHeaders = headers
          for (const [key, value] of Object.entries(headers)) response.headers.set(key, value)
        },
      },
    },
  )

  // Refreshes the session if needed. Do not put code between this and createServerClient.
  const { data } = await supabase.auth.getClaims()
  const isAdmin = data?.claims?.app_metadata?.role === "admin"

  const { pathname, search } = request.nextUrl
  const isPublic = PUBLIC_ADMIN_PATHS.some((p) => pathname === p || pathname.startsWith(p + "/"))

  if (!isPublic && !isAdmin) {
    const url = request.nextUrl.clone()
    url.pathname = "/admin/login"
    url.search = ""
    if (data?.claims) url.searchParams.set("error", "not_admin")
    else if (pathname !== "/admin") url.searchParams.set("next", pathname + search)
    return redirectKeepingSession(url, response, cacheHeaders)
  }

  if (isAdmin && (pathname === "/admin/login" || pathname === "/admin/forgot-password")) {
    const url = request.nextUrl.clone()
    url.pathname = "/admin"
    url.search = ""
    return redirectKeepingSession(url, response, cacheHeaders)
  }

  return response
}

function redirectKeepingSession(url: URL, from: NextResponse, headers: Record<string, string>) {
  const redirect = NextResponse.redirect(url)
  for (const cookie of from.cookies.getAll()) redirect.cookies.set(cookie)
  for (const [key, value] of Object.entries(headers)) redirect.headers.set(key, value)
  return redirect
}

export const config = {
  matcher: [
    // Everything except Next internals and files with an extension (images, icons, …)
    "/((?!_next/|.*\\.[a-zA-Z0-9]+$).*)",
  ],
}

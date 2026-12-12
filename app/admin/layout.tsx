import type { Metadata } from "next"
import { Inter, Tajawal } from "next/font/google"
import { Direction } from "radix-ui"
import { Toaster } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"
import { SIDEBAR_INIT } from "@/components/admin/shell/sidebar-init"
import "../globals.css"

const tajawal = Tajawal({
  variable: "--font-sans",
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "700"],
})

const inter = Inter({ variable: "--font-num", subsets: ["latin"] })

export const metadata: Metadata = {
  title: { default: "لوحة التحكم", template: "%s · لوحة التحكم" },
  robots: { index: false, follow: false },
}

export default function AdminRootLayout({ children }: LayoutProps<"/admin">) {
  return (
    <html lang="ar" dir="rtl" className={`${tajawal.variable} ${inter.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: SIDEBAR_INIT }} />
      </head>
      <body className="admin-theme min-h-full bg-background font-sans text-foreground">
        <Direction.Provider dir="rtl">
          <TooltipProvider>{children}</TooltipProvider>
          <Toaster position="top-center" richColors />
        </Direction.Provider>
      </body>
    </html>
  )
}

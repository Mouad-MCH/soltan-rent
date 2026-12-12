import type { Metadata } from "next"
import { Tajawal } from "next/font/google"
import { Direction } from "radix-ui"
import { Toaster } from "@/components/ui/sonner"
import "../globals.css"

const tajawal = Tajawal({
  variable: "--font-sans",
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "700"],
})

export const metadata: Metadata = {
  title: { default: "لوحة التحكم", template: "%s · لوحة التحكم" },
  robots: { index: false, follow: false },
}

export default function AdminRootLayout({ children }: LayoutProps<"/admin">) {
  return (
    <html lang="ar" dir="rtl" className={`${tajawal.variable} h-full antialiased`}>
      <body className="min-h-full bg-muted/40 font-sans">
        <Direction.Provider dir="rtl">
          {children}
          <Toaster position="top-center" richColors />
        </Direction.Provider>
      </body>
    </html>
  )
}

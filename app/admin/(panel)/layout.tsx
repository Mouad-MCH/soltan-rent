import { Suspense } from "react"
import { requireAdmin } from "@/lib/auth"
import { Sidebar } from "@/components/admin/shell/sidebar"
import { Topbar } from "@/components/admin/shell/topbar"

export default function PanelLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="flex min-h-svh">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar />
        <Suspense fallback={<div className="px-7 py-6 text-sm text-muted-foreground">جارٍ التحميل…</div>}>
          <AdminGate>{children}</AdminGate>
        </Suspense>
      </div>
    </div>
  )
}

async function AdminGate({ children }: { children: React.ReactNode }) {
  await requireAdmin()
  return <main className="grid content-start gap-5 px-7 py-6">{children}</main>
}

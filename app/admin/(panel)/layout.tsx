import { Suspense } from "react"
import { LogOut } from "lucide-react"
import { requireAdmin } from "@/lib/auth"
import { signOut } from "@/app/admin/(auth)/actions"
import { Button } from "@/components/ui/button"

export default function PanelLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="min-h-svh">
      <header className="flex h-14 items-center justify-between border-b bg-background px-6">
        <span className="font-bold tracking-[0.2em]" dir="ltr">DAR SOLTAN</span>
        <Suspense>
          <AccountMenu />
        </Suspense>
      </header>
      <Suspense fallback={<div className="p-6 text-sm text-muted-foreground">جارٍ التحميل…</div>}>
        <AdminGate>{children}</AdminGate>
      </Suspense>
    </div>
  )
}

async function AdminGate({ children }: { children: React.ReactNode }) {
  await requireAdmin()
  return <main className="p-6">{children}</main>
}

async function AccountMenu() {
  const admin = await requireAdmin()
  return (
    <div className="flex items-center gap-3 text-sm">
      <span className="text-muted-foreground" dir="ltr">{admin.email}</span>
      <form action={signOut}>
        <Button type="submit" variant="outline" size="sm">
          <LogOut />
          خروج
        </Button>
      </form>
    </div>
  )
}

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-svh items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <p className="mb-6 text-center text-xl font-bold tracking-[0.25em]" dir="ltr">
          DAR SOLTAN
        </p>
        {children}
      </div>
    </main>
  )
}

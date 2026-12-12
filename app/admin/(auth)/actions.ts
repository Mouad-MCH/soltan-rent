"use server"

import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { requireAdmin, safeAdminPath } from "@/lib/auth"

export type FormState = { error?: string; success?: string; email?: string } | undefined

export async function signIn(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get("email") ?? "").trim()
  const password = String(formData.get("password") ?? "")
  if (!email || !password) return { error: "أدخل البريد الإلكتروني وكلمة المرور.", email }

  const supabase = await createClient()
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error || !data.user) return { error: "البريد الإلكتروني أو كلمة المرور غير صحيحة.", email }

  if (data.user.app_metadata?.role !== "admin") {
    await supabase.auth.signOut()
    return { error: "هذا الحساب ليست له صلاحية الدخول إلى لوحة التحكم.", email }
  }

  redirect(safeAdminPath(formData.get("next")))
}

export async function requestPasswordReset(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get("email") ?? "").trim()
  if (!email) return { error: "أدخل البريد الإلكتروني." }

  const supabase = await createClient()
  const h = await headers()
  const origin = h.get("origin") ?? `http://${h.get("host")}`
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${origin}/admin/auth/confirm?next=/admin/reset-password`,
  })
  if (error?.status === 429) return { error: "طلبات كثيرة. حاول مرة أخرى بعد قليل." }

  // Same answer whether or not the account exists.
  return { success: "إذا كان هذا البريد مسجلاً، ستصلك رسالة فيها رابط لتعيين كلمة مرور جديدة." }
}

export async function updatePassword(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin()
  const password = String(formData.get("password") ?? "")
  const confirm = String(formData.get("confirm") ?? "")
  if (password.length < 10) return { error: "كلمة المرور يجب أن تكون 10 أحرف على الأقل." }
  if (password !== confirm) return { error: "كلمتا المرور غير متطابقتين." }

  const supabase = await createClient()
  const { error } = await supabase.auth.updateUser({ password })
  if (error) {
    if (error.code === "same_password") return { error: "اختر كلمة مرور مختلفة عن القديمة." }
    if (error.code === "weak_password") return { error: "كلمة المرور ضعيفة. اختر كلمة أقوى." }
    return { error: "تعذر تغيير كلمة المرور. حاول مرة أخرى." }
  }

  redirect("/admin?password=updated")
}

export async function signOut() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect("/admin/login")
}

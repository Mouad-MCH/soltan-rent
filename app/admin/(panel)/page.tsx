import type { Metadata } from "next"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export const metadata: Metadata = { title: "الرئيسية" }

export default function AdminHome() {
  return (
    <Card className="max-w-xl">
      <CardHeader>
        <CardTitle>مرحباً بك في لوحة التحكم</CardTitle>
        <CardDescription>الطلبات والأزياء والتقويم ستظهر هنا قريباً.</CardDescription>
      </CardHeader>
    </Card>
  )
}

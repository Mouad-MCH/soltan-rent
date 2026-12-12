"use client"

import { useOptimistic, useTransition } from "react"
import { Trash2 } from "lucide-react"
import { toast } from "sonner"
import { deletePack, setPackFlag } from "@/app/admin/(panel)/packs/actions"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"

export function PackFlagSwitch({
  id,
  flag,
  value,
  label,
}: {
  id: string
  flag: "published" | "featured"
  value: boolean
  label: string
}) {
  const [optimistic, setOptimistic] = useOptimistic(value)
  const [pending, start] = useTransition()
  return (
    <Switch
      checked={optimistic}
      disabled={pending}
      aria-label={label}
      onCheckedChange={(next) =>
        start(async () => {
          setOptimistic(next)
          const { error } = await setPackFlag(id, flag, next)
          if (error) toast.error(error)
        })
      }
    />
  )
}

export function DeletePackButton({ id, name }: { id: string; name: string }) {
  const [pending, start] = useTransition()
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="outline" className="text-destructive" disabled={pending}>
          <Trash2 />
          حذف
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>حذف «{name}»؟</AlertDialogTitle>
          <AlertDialogDescription>
            تُحذف الباقة فقط، الملابس التي فيها تبقى. إذا أردت فقط إخفاءها من الموقع، أوقف «منشورة في الموقع» بدل الحذف.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>إلغاء</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            onClick={() =>
              start(async () => {
                const res = await deletePack(id)
                if (res?.error) toast.error(res.error)
              })
            }
          >
            حذف نهائياً
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

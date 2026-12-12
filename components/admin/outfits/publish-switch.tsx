"use client"

import { useOptimistic, useTransition } from "react"
import { toast } from "sonner"
import { setPublished } from "@/app/admin/(panel)/outfits/actions"
import { Switch } from "@/components/ui/switch"

export function PublishSwitch({ id, published, label }: { id: string; published: boolean; label: string }) {
  const [optimistic, setOptimistic] = useOptimistic(published)
  const [pending, startTransition] = useTransition()

  return (
    <Switch
      checked={optimistic}
      disabled={pending}
      aria-label={label}
      onCheckedChange={(value) =>
        startTransition(async () => {
          setOptimistic(value)
          const { error } = await setPublished(id, value)
          if (error) toast.error(error)
        })
      }
    />
  )
}

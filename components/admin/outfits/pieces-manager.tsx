"use client"

import { useActionState, useEffect, useRef, useTransition } from "react"
import { Plus, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { addPieces, deletePiece, setPieceActive } from "@/app/admin/(panel)/outfits/actions"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { FormMessage } from "@/components/admin/form-message"

type Piece = { id: string; size: string; label: string | null; active: boolean }

const SIZE_HINTS = ["44", "46", "48", "50", "52", "54", "56", "58", "60", "39", "40", "41", "42", "43", "45"]

export function PiecesManager({ outfitId, pieces }: { outfitId: string; pieces: Piece[] }) {
  const [state, action, adding] = useActionState(addPieces, undefined)
  const formRef = useRef<HTMLFormElement>(null)
  const [pending, startTransition] = useTransition()

  useEffect(() => {
    if (state?.success) {
      toast.success(state.success)
      formRef.current?.reset()
    }
  }, [state])

  const bySize = new Map<string, number>()
  for (const p of pieces) if (p.active) bySize.set(p.size, (bySize.get(p.size) ?? 0) + 1)

  function run(fn: () => Promise<{ error?: string }>) {
    startTransition(async () => {
      const { error } = await fn()
      if (error) toast.error(error)
    })
  }

  return (
    <div className="grid gap-5">
      {bySize.size > 0 && (
        <div className="flex flex-wrap gap-2">
          {[...bySize].map(([size, n]) => (
            <Badge key={size} variant="secondary" className="text-sm">
              <span dir="ltr">{size}</span> × {n}
            </Badge>
          ))}
        </div>
      )}

      <form ref={formRef} action={action} className="grid gap-3">
        <input type="hidden" name="outfit_id" value={outfitId} />
        <div className="flex flex-wrap items-end gap-3">
          <div className="grid gap-2">
            <Label htmlFor="size">المقاس</Label>
            <Input id="size" name="size" list="size-hints" required maxLength={10} className="w-28" dir="ltr" />
            <datalist id="size-hints">
              {SIZE_HINTS.map((s) => (
                <option key={s} value={s} />
              ))}
            </datalist>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="count">العدد</Label>
            <Input id="count" name="count" type="number" min={1} max={20} defaultValue={1} className="w-20" dir="ltr" />
          </div>
          <div className="grid flex-1 gap-2">
            <Label htmlFor="label">مرجع المحل (اختياري)</Label>
            <Input id="label" name="label" maxLength={40} placeholder="SMK-48-1" dir="ltr" className="min-w-40" />
          </div>
          <Button type="submit" disabled={adding}>
            <Plus />
            إضافة
          </Button>
        </div>
        <FormMessage error={state?.error} />
      </form>

      {pieces.length > 0 ? (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>المقاس</TableHead>
              <TableHead>المرجع</TableHead>
              <TableHead>متاحة للكراء</TableHead>
              <TableHead className="w-12" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {pieces.map((p) => (
              <TableRow key={p.id} className={p.active ? undefined : "text-muted-foreground"}>
                <TableCell className="font-medium" dir="ltr">{p.size}</TableCell>
                <TableCell dir="ltr">{p.label ?? "—"}</TableCell>
                <TableCell>
                  <Switch
                    checked={p.active}
                    disabled={pending}
                    aria-label="متاحة للكراء"
                    onCheckedChange={(v) => run(() => setPieceActive(p.id, v))}
                  />
                </TableCell>
                <TableCell>
                  <Button
                    type="button"
                    size="icon-sm"
                    variant="ghost"
                    aria-label="حذف القطعة"
                    title="حذف القطعة"
                    disabled={pending}
                    onClick={() => run(() => deletePiece(p.id))}
                  >
                    <Trash2 />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      ) : (
        <p className="text-sm text-muted-foreground">لا توجد قطع بعد. أضف كل قطعة يملكها المحل بمقاسها.</p>
      )}
    </div>
  )
}

import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2 } from "lucide-react"
import type { StrategicAlignment } from "@/api-config/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useUpdateStrategicAlignment } from "@/api-config/queries/strategic-alignments.queries"
import { StrategicAlignmentIconPicker } from "@/pages/strategic-alignments/components/icon-picker"
import {
  STRATEGIC_ALIGNMENT_ICON_SLUGS,
  type StrategicAlignmentIconSlug,
} from "@/pages/strategic-alignments/constants/strategic-alignment-icons"
import {
  strategicAlignmentSchema,
  type StrategicAlignmentFormValues,
} from "@/pages/strategic-alignments/schema/strategic-alignment.schema"
import { cn } from "@/lib/utils"
import { useToast } from "@/components/ui/toast"
import { crudToast } from "@/lib/crud-toast"

function resolveIconSlug(icon: string): StrategicAlignmentIconSlug {
  return STRATEGIC_ALIGNMENT_ICON_SLUGS.includes(icon as StrategicAlignmentIconSlug)
    ? (icon as StrategicAlignmentIconSlug)
    : "digital-transformation"
}

interface EditStrategicAlignmentDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  item: StrategicAlignment | null
}

export function EditStrategicAlignmentDialog({
  open,
  onOpenChange,
  item,
}: EditStrategicAlignmentDialogProps) {
  const { mutate: updateItem, isPending } = useUpdateStrategicAlignment()
  const toast = useToast()

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<StrategicAlignmentFormValues>({
    resolver: zodResolver(strategicAlignmentSchema),
    values: item
      ? {
          icon: resolveIconSlug(item.icon),
          name: item.name,
          description: item.description ?? "",
        }
      : undefined,
  })

  const onSubmit = (values: StrategicAlignmentFormValues) => {
    if (!item) return

    updateItem(
      {
        id: item.id,
        payload: {
          icon: values.icon.trim(),
          name: values.name.trim(),
          description: values.description?.trim() || null,
        },
      },
      { onSuccess: () => {
          toast.success(
            crudToast.updated("Strategic alignment", values.name.trim())
          )
          onOpenChange(false)
        } }
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Edit Strategic Alignment</DialogTitle>
          <DialogDescription>
            Update icon, name, and description.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <Controller
            name="icon"
            control={control}
            render={({ field }) => (
              <StrategicAlignmentIconPicker
                id="edit-sa-icon"
                value={field.value}
                onChange={field.onChange}
                error={errors.icon?.message}
              />
            )}
          />

          <div className="space-y-2">
            <Label htmlFor="edit-sa-name">Name</Label>
            <Input
              id="edit-sa-name"
              placeholder="Strategic alignment name"
              className={cn(errors.name && "border-danger")}
              {...register("name")}
            />
            {errors.name && (
              <p className="text-sm text-danger">{errors.name.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-sa-description">Description</Label>
            <Input
              id="edit-sa-description"
              placeholder="Optional description"
              className={cn(errors.description && "border-danger")}
              {...register("description")}
            />
            {errors.description && (
              <p className="text-sm text-danger">{errors.description.message}</p>
            )}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isPending || !item}>
              {isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save changes"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

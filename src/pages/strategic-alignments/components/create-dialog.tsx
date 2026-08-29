import { useEffect } from "react"
import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2 } from "lucide-react"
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
import { useCreateStrategicAlignment } from "@/api-config/queries/strategic-alignments.queries"
import { StrategicAlignmentIconPicker } from "@/pages/strategic-alignments/components/icon-picker"
import {
  strategicAlignmentSchema,
  defaultStrategicAlignmentFormValues,
  type StrategicAlignmentFormValues,
} from "@/pages/strategic-alignments/schema/strategic-alignment.schema"
import { cn } from "@/lib/utils"
import { useToast } from "@/components/ui/toast"
import { crudToast } from "@/lib/crud-toast"

interface CreateStrategicAlignmentDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess?: () => void
}

export function CreateStrategicAlignmentDialog({
  open,
  onOpenChange,
  onSuccess,
}: CreateStrategicAlignmentDialogProps) {
  const { mutate: createItem, isPending } = useCreateStrategicAlignment()
  const toast = useToast()

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<StrategicAlignmentFormValues>({
    resolver: zodResolver(strategicAlignmentSchema),
    defaultValues: defaultStrategicAlignmentFormValues,
  })

  useEffect(() => {
    if (open) {
      reset(defaultStrategicAlignmentFormValues)
    }
  }, [open, reset])

  const onSubmit = (values: StrategicAlignmentFormValues) => {
    createItem(
      {
        icon: values.icon.trim(),
        name: values.name.trim(),
        description: values.description?.trim() || null,
      },
      { onSuccess: () => {
          toast.success(
            crudToast.created("Strategic alignment", values.name.trim())
          )
          onSuccess?.()
          onOpenChange(false)
        } }
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Add Strategic Alignment</DialogTitle>
          <DialogDescription>
            Create a new strategic alignment with icon, name, and description.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <Controller
            name="icon"
            control={control}
            render={({ field }) => (
              <StrategicAlignmentIconPicker
                id="create-sa-icon"
                value={field.value}
                onChange={field.onChange}
                error={errors.icon?.message}
              />
            )}
          />

          <div className="space-y-2">
            <Label htmlFor="create-sa-name">Name</Label>
            <Input
              id="create-sa-name"
              placeholder="Strategic alignment name"
              className={cn(errors.name && "border-danger")}
              {...register("name")}
            />
            {errors.name && (
              <p className="text-sm text-danger">{errors.name.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="create-sa-description">Description</Label>
            <Input
              id="create-sa-description"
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
            <Button type="submit" disabled={isPending}>
              {isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Creating...
                </>
              ) : (
                "Create"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

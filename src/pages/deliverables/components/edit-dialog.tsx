import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2 } from "lucide-react"
import type { Deliverable } from "@/api-config/types"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useUpdateDeliverable } from "@/api-config/queries/deliverables.queries"
import { DeliverableFormFields } from "@/pages/deliverables/components/deliverable-form-fields"
import {
  deliverableSchema,
  defaultDeliverableFormValues,
  deliverableToFormValues,
  formValuesToPayload,
  type DeliverableFormValues,
} from "@/pages/deliverables/schema/deliverable.schema"

interface EditDeliverableDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  deliverable: Deliverable | null
}

export function EditDeliverableDialog({
  open,
  onOpenChange,
  deliverable,
}: EditDeliverableDialogProps) {
  const { mutate: updateDeliverable, isPending, error } = useUpdateDeliverable()

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<DeliverableFormValues>({
    resolver: zodResolver(deliverableSchema),
    defaultValues: defaultDeliverableFormValues,
  })

  useEffect(() => {
    if (!open || !deliverable) return
    reset(deliverableToFormValues(deliverable))
  }, [open, deliverable, reset])

  const onSubmit = (values: DeliverableFormValues) => {
    if (!deliverable) return

    updateDeliverable(
      { id: deliverable.id, payload: formValuesToPayload(values) },
      { onSuccess: () => onOpenChange(false) }
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Edit Deliverable</DialogTitle>
          <DialogDescription>
            Update deliverable details and progress.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <DeliverableFormFields
            idPrefix="edit-deliverable"
            selectKey={deliverable?.id}
            register={register}
            control={control}
            errors={errors}
          />

          {error && (
            <p className="rounded-lg border border-danger/20 bg-danger/10 px-3 py-2.5 text-sm text-danger">
              Failed to update deliverable. Please try again.
            </p>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isPending || !deliverable}>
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

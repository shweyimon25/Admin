import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useCreateDeliverable } from "@/api-config/queries/deliverables.queries"
import { DeliverableFormFields } from "@/pages/deliverables/components/deliverable-form-fields"
import {
  deliverableSchema,
  defaultDeliverableFormValues,
  formValuesToPayload,
  type DeliverableFormValues,
} from "@/pages/deliverables/schema/deliverable.schema"

interface CreateDeliverableDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CreateDeliverableDialog({
  open,
  onOpenChange,
}: CreateDeliverableDialogProps) {
  const { mutate: createDeliverable, isPending, error } = useCreateDeliverable()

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
    if (open) {
      reset(defaultDeliverableFormValues)
    }
  }, [open, reset])

  const onSubmit = (values: DeliverableFormValues) => {
    createDeliverable(formValuesToPayload(values), {
      onSuccess: () => onOpenChange(false),
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Add Deliverable</DialogTitle>
          <DialogDescription>
            Create a new deliverable linked to a project.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <DeliverableFormFields
            idPrefix="create-deliverable"
            register={register}
            control={control}
            errors={errors}
          />

          {error && (
            <p className="rounded-lg border border-danger/20 bg-danger/10 px-3 py-2.5 text-sm text-danger">
              Failed to create deliverable. Please try again.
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
            <Button type="submit" disabled={isPending}>
              {isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Creating...
                </>
              ) : (
                "Create deliverable"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

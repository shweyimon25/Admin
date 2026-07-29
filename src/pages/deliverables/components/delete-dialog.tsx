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
import { useDeleteDeliverable } from "@/api-config/queries/deliverables.queries"
import { useToast } from "@/components/ui/toast"

interface DeleteDeliverableDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  deliverable: Deliverable | null
}

export function DeleteDeliverableDialog({
  open,
  onOpenChange,
  deliverable,
}: DeleteDeliverableDialogProps) {
  const { mutate: deleteDeliverable, isPending, error } = useDeleteDeliverable()
  const toast = useToast()

  const handleDelete = () => {
    if (!deliverable) return

    deleteDeliverable(deliverable.id, {
      onSuccess: () => {
        toast.success({
          title: "Deliverable deleted",
          description: `"${deliverable.deliverable}" has been removed.`,
        })
        onOpenChange(false)
      },
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Delete Deliverable</DialogTitle>
          <DialogDescription>
            Are you sure you want to delete{" "}
            <span className="font-medium text-foreground">
              {deliverable?.deliverable}
            </span>
            ? This action cannot be undone.
          </DialogDescription>
        </DialogHeader>

        {error && (
          <p className="rounded-lg border border-danger/20 bg-danger/10 px-3 py-2.5 text-sm text-danger">
            {error.message}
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
          <Button
            type="button"
            variant="destructive"
            onClick={handleDelete}
            disabled={isPending || !deliverable}
          >
            {isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Deleting...
              </>
            ) : (
              "Delete deliverable"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

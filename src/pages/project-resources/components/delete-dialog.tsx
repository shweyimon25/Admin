import { Loader2 } from "lucide-react"
import type { ProjectResource } from "@/api-config/types"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useDeleteProjectResource } from "@/api-config/queries/project-resources.queries"
import { useToast } from "@/components/ui/toast"
import { crudToast } from "@/lib/crud-toast"

interface DeleteProjectResourceDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  item: ProjectResource | null
}

export function DeleteProjectResourceDialog({
  open,
  onOpenChange,
  item,
}: DeleteProjectResourceDialogProps) {
  const { mutate: deleteItem, isPending } = useDeleteProjectResource()
  const toast = useToast()

  const handleDelete = () => {
    if (!item) return

    deleteItem(item.id, {
      onSuccess: () => {
        toast.success(crudToast.deleted("Project resource", item.name))
        onOpenChange(false)
      },
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Delete Project Resource</DialogTitle>
          <DialogDescription>
            Are you sure you want to delete{" "}
            <span className="font-medium text-foreground">{item?.name}</span>?
            This action cannot be undone.
          </DialogDescription>
        </DialogHeader>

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
            disabled={isPending || !item}
          >
            {isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Deleting...
              </>
            ) : (
              "Delete"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

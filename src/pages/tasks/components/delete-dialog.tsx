import { Loader2 } from "lucide-react"
import type { Subtask, Task } from "@/api-config/types"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useDeleteTask } from "@/api-config/queries/tasks.queries"
import { useToast } from "@/components/ui/toast"

interface DeleteTaskDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  task: Task | Subtask | null
  itemLabel?: string
  onDeleted?: () => void
}

export function DeleteTaskDialog({
  open,
  onOpenChange,
  task,
  itemLabel = "Task",
  onDeleted,
}: DeleteTaskDialogProps) {
  const { mutate: deleteTask, isPending } = useDeleteTask()
  const toast = useToast()

  const handleDelete = () => {
    if (!task) return

    deleteTask(task.id, {
      onSuccess: () => {
        toast.success({
          title: `${itemLabel} deleted`,
          description: `"${task.name}" has been removed.`,
        })
        onDeleted?.()
        onOpenChange(false)
      },
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Delete {itemLabel}</DialogTitle>
          <DialogDescription>
            Are you sure you want to delete{" "}
            <span className="font-medium text-foreground">
              {task?.name}
            </span>
            ? This action cannot be undone.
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
            disabled={isPending || !task}
          >
            {isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Deleting...
              </>
            ) : (
              `Delete ${itemLabel.toLowerCase()}`
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

import type { Task } from "@/api-config/types"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { ViewDetailGrid, ViewDetailItem } from "@/components/view-detail"
import { formatEnumLabel } from "@/pages/projects/schema/project.constants"
import { getTaskStatusStyle } from "@/pages/tasks/schema/task.schema"
import { formatDate } from "@/lib/format-date"
import { formatPercentage } from "@/lib/format-percentage"
import { cn } from "@/lib/utils"

interface ViewTaskDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  task: Task | null
}

export function ViewTaskDialog({
  open,
  onOpenChange,
  task,
}: ViewTaskDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader className="mb-3">
          <DialogTitle>Task Details</DialogTitle>
          <DialogDescription>
            Details for this task.
          </DialogDescription>
        </DialogHeader>

        {task && (
          <ViewDetailGrid>
            <ViewDetailItem
              label="Task"
              value={task.name}
              fullWidth
            />
            <ViewDetailItem
              label="TAC"
              value={formatDate(task.tac)}
            />
            <ViewDetailItem
              label="Completed"
              value={formatPercentage(task.completedPercentage)}
            />
            <ViewDetailItem
              label="Project"
              value={task.project?.name}
              fullWidth
            />
            <ViewDetailItem
              label="Status"
              value={
                <Badge
                  variant="outline"
                  className={cn(
                    "font-medium",
                    getTaskStatusStyle(task.status)
                  )}
                >
                  {formatEnumLabel(task.status)}
                </Badge>
              }
            />
            <ViewDetailItem
              label="Created"
              value={formatDate(task.createdAt)}
            />
            <ViewDetailItem
              label="Updated"
              value={formatDate(task.updatedAt)}
            />
          </ViewDetailGrid>
        )}

        <DialogFooter>
          <Button type="button" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

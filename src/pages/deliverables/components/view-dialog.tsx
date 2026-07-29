import type { Deliverable } from "@/api-config/types"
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
import { getDeliverableStatusStyle } from "@/pages/deliverables/schema/deliverable.schema"
import { formatDate } from "@/lib/format-date"
import { formatPercentage } from "@/lib/format-percentage"
import { cn } from "@/lib/utils"

interface ViewDeliverableDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  deliverable: Deliverable | null
}

export function ViewDeliverableDialog({
  open,
  onOpenChange,
  deliverable,
}: ViewDeliverableDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader className="mb-3">
          <DialogTitle>Deliverable Details</DialogTitle>
          <DialogDescription>
            Details for this deliverable.
          </DialogDescription>
        </DialogHeader>

        {deliverable && (
          <ViewDetailGrid>
            <ViewDetailItem
              label="Deliverable"
              value={deliverable.deliverable}
              fullWidth
            />
            <ViewDetailItem
              label="TAC"
              value={formatDate(deliverable.tac)}
            />
            <ViewDetailItem
              label="Completed"
              value={formatPercentage(deliverable.completedPercentage)}
            />
            <ViewDetailItem
              label="Project"
              value={deliverable.project?.name}
              fullWidth
            />
            <ViewDetailItem
              label="Status"
              value={
                <Badge
                  variant="outline"
                  className={cn(
                    "font-medium",
                    getDeliverableStatusStyle(deliverable.status)
                  )}
                >
                  {formatEnumLabel(deliverable.status)}
                </Badge>
              }
            />
            <ViewDetailItem
              label="Created"
              value={formatDate(deliverable.createdAt)}
            />
            <ViewDetailItem
              label="Updated"
              value={formatDate(deliverable.updatedAt)}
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

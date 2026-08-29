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
import { ViewDetailGrid, ViewDetailItem } from "@/components/view-detail"
import {
  ProjectResourceIcon,
  getProjectResourceIcon,
} from "@/pages/project-resources/constants/project-resource-icons"
import { formatDate } from "@/lib/format-date"

interface ViewProjectResourceDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  item: ProjectResource | null
}

export function ViewProjectResourceDialog({
  open,
  onOpenChange,
  item,
}: ViewProjectResourceDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader className="mb-3">
          <DialogTitle>Project Resource Details</DialogTitle>
          <DialogDescription>
            Details for this project resource.
          </DialogDescription>
        </DialogHeader>

        {item && (
          <ViewDetailGrid>
            <ViewDetailItem
              label="Icon"
              value={
                <div className="flex items-center gap-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-md border bg-muted/40">
                    <ProjectResourceIcon slug={item.icon} className="h-4 w-4" />
                  </div>
                  <span className="text-sm text-muted-foreground">
                    {getProjectResourceIcon(item.icon)?.label ?? item.icon}
                  </span>
                </div>
              }
            />
            <ViewDetailItem label="Name" value={item.name} fullWidth />
            <ViewDetailItem
              label="Roles"
              value={item.roles || "—"}
              fullWidth
            />
            <ViewDetailItem label="Created" value={formatDate(item.createdAt)} />
            <ViewDetailItem label="Updated" value={formatDate(item.updatedAt)} />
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

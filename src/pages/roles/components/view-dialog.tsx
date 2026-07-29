import type { Role } from "@/api-config/types"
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
import { PERMISSION_OPTIONS } from "@/pages/roles/schema/role.schema"
import { formatDate } from "@/lib/format-date"
import { cn } from "@/lib/utils"

interface ViewRoleDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  role: Role | null
}

function formatPermission(value: string) {
  const option = PERMISSION_OPTIONS.find((item) => item.value === value)
  return option?.label ?? value.replace(/_/g, " ")
}

function getPermissionStyle(permission: string) {
  switch (permission.toUpperCase()) {
    case "FULL_CONTROL":
      return "bg-primary/10 text-primary border-primary/25 dark:bg-primary/15 dark:border-primary/30"
    case "PROJECT_MANAGEMENT":
      return "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800/60 dark:text-slate-300 dark:border-slate-600"
    default:
      return "bg-muted text-muted-foreground border-border"
  }
}

export function ViewRoleDialog({
  open,
  onOpenChange,
  role,
}: ViewRoleDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader className="mb-3">
          <DialogTitle>Role Details</DialogTitle>
          <DialogDescription>
            Details for this role.
          </DialogDescription>
        </DialogHeader>

        {role && (
          <ViewDetailGrid>
            <ViewDetailItem label="Name" value={role.name} fullWidth />
            <ViewDetailItem
              label="Description"
              value={role.description}
              fullWidth
            />
            <ViewDetailItem
              label="Permission"
              value={
                <Badge
                  variant="outline"
                  className={cn(
                    "font-medium",
                    getPermissionStyle(role.permission)
                  )}
                >
                  {formatPermission(role.permission)}
                </Badge>
              }
            />
            <ViewDetailItem label="Created" value={formatDate(role.createdAt)} />
            <ViewDetailItem label="Updated" value={formatDate(role.updatedAt)} />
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

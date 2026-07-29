import type { User } from "@/api-config/types"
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
import { formatDate } from "@/lib/format-date"
import { cn } from "@/lib/utils"

interface ViewUserDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  user: User | null
}

function getStatusStyle(status: string) {
  switch (status.toUpperCase()) {
    case "ACTIVE":
      return "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
    case "INACTIVE":
      return "bg-muted text-muted-foreground border-border"
    default:
      return "bg-amber-500/10 text-amber-600 border-amber-500/20"
  }
}

export function ViewUserDialog({
  open,
  onOpenChange,
  user,
}: ViewUserDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader className="mb-3">
          <DialogTitle>User Details</DialogTitle>
          <DialogDescription>
            Details for this user account.
          </DialogDescription>
        </DialogHeader>

        {user && (
          <ViewDetailGrid>
            <ViewDetailItem label="Name" value={user.name} fullWidth />
            <ViewDetailItem label="Employee ID" value={user.employeeId} />
            <ViewDetailItem label="Email" value={user.email} />
            <ViewDetailItem label="Role" value={user.role.name} />
            <ViewDetailItem
              label="Status"
              value={
                <Badge
                  variant="outline"
                  className={cn(
                    "capitalize font-medium",
                    getStatusStyle(user.status)
                  )}
                >
                  {user.status.toLowerCase()}
                </Badge>
              }
            />
            <ViewDetailItem label="Created" value={formatDate(user.createdAt)} />
            <ViewDetailItem label="Updated" value={formatDate(user.updatedAt)} />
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

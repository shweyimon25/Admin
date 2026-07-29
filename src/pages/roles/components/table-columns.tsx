import type { ColumnDef } from "@tanstack/react-table"
import { Eye, MoreHorizontal, Pencil, Trash2 } from "lucide-react"
import type { Role } from "@/api-config/types"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { PERMISSION_OPTIONS } from "@/pages/roles/schema/role.schema"
import { formatDate } from "@/lib/format-date"
import { cn } from "@/lib/utils"

interface RoleColumnActions {
  onView: (role: Role) => void
  onEdit?: (role: Role) => void
  onDelete?: (role: Role) => void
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

export function getRoleColumns(
  pageIndex = 0,
  pageSize = 10,
  actions?: RoleColumnActions
): ColumnDef<Role>[] {
  return [
    {
      id: "no",
      header: "No",
      cell: ({ row }) => (
        <span className="font-medium text-foreground">
          {pageIndex * pageSize + row.index + 1}
        </span>
      ),
    },
    {
      accessorKey: "name",
      header: "Name",
      cell: ({ row }) => (
        <span className="font-medium text-foreground">{row.original.name}</span>
      ),
    },
    {
      accessorKey: "description",
      header: "Description",
      cell: ({ row }) => (
        <span className="text-muted-foreground">{row.original.description}</span>
      ),
    },
    {
      accessorKey: "permission",
      header: "Permission",
      cell: ({ row }) => {
        const permission = row.original.permission
        return (
          <Badge
            variant="outline"
            className={cn("font-medium", getPermissionStyle(permission))}
          >
            {formatPermission(permission)}
          </Badge>
        )
      },
    },
    {
      accessorKey: "createdAt",
      header: "Created",
      cell: ({ row }) => (
        <span className="text-muted-foreground whitespace-nowrap">
          {formatDate(row.original.createdAt)}
        </span>
      ),
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => actions?.onView(row.original)}>
              <Eye className="h-4 w-4" />
              View
            </DropdownMenuItem>
            {actions?.onEdit && (
              <DropdownMenuItem onClick={() => actions.onEdit?.(row.original)}>
                <Pencil className="h-4 w-4" />
                Edit
              </DropdownMenuItem>
            )}
            {actions?.onDelete && (
              <DropdownMenuItem
                className="text-destructive focus:text-destructive"
                onClick={() => actions.onDelete?.(row.original)}
              >
                <Trash2 className="h-4 w-4" />
                Delete
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ]
}

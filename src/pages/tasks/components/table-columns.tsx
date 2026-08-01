import type { ColumnDef } from "@tanstack/react-table"
import { Eye, MoreHorizontal, Pencil, Trash2 } from "lucide-react"
import type { Task } from "@/api-config/types"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { formatEnumLabel } from "@/pages/projects/schema/project.constants"
import { getTaskStatusStyle } from "@/pages/tasks/schema/task.schema"
import { formatDate } from "@/lib/format-date"
import { formatPercentage } from "@/lib/format-percentage"
import { cn } from "@/lib/utils"

interface TaskColumnActions {
  onView: (task: Task) => void
  onEdit: (task: Task) => void
  onDelete: (task: Task) => void
}

export function getTaskColumns(
  pageIndex = 0,
  pageSize = 10,
  actions?: TaskColumnActions
): ColumnDef<Task>[] {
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
      header: "Task",
      cell: ({ row }) => (
        <span className="font-medium text-foreground min-w-[160px]">
          {row.original.name}
        </span>
      ),
    },
    {
      accessorKey: "tac",
      header: "TAC",
      cell: ({ row }) => (
        <span className="text-muted-foreground whitespace-nowrap">
          {formatDate(row.original.tac)}
        </span>
      ),
    },
    {
      id: "project",
      header: "Project",
      cell: ({ row }) => (
        <span className="text-foreground">{row.original.project.name}</span>
      ),
    },
    {
      accessorKey: "completedPercentage",
      header: "Completed",
      cell: ({ row }) => (
        <span className="font-medium tabular-nums text-foreground">
          {formatPercentage(row.original.completedPercentage)}
        </span>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => (
        <Badge
          variant="outline"
          className={cn("font-medium", getTaskStatusStyle(row.original.status))}
        >
          {formatEnumLabel(row.original.status)}
        </Badge>
      ),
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
            <DropdownMenuItem onClick={() => actions?.onEdit(row.original)}>
              <Pencil className="h-4 w-4" />
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem
              className="text-destructive focus:text-destructive"
              onClick={() => actions?.onDelete(row.original)}
            >
              <Trash2 className="h-4 w-4" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ]
}

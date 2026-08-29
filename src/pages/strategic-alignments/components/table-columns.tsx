import type { ColumnDef } from "@tanstack/react-table"
import { Eye, MoreHorizontal, Pencil, Trash2 } from "lucide-react"
import type { StrategicAlignment } from "@/api-config/types"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  StrategicAlignmentIcon,
  getStrategicAlignmentIcon,
} from "@/pages/strategic-alignments/constants/strategic-alignment-icons"
import { formatDate } from "@/lib/format-date"

interface StrategicAlignmentColumnActions {
  onView: (item: StrategicAlignment) => void
  onEdit?: (item: StrategicAlignment) => void
  onDelete?: (item: StrategicAlignment) => void
}

export function getStrategicAlignmentColumns(
  pageIndex = 0,
  pageSize = 10,
  actions?: StrategicAlignmentColumnActions
): ColumnDef<StrategicAlignment>[] {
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
      accessorKey: "icon",
      header: "Icon",
      cell: ({ row }) => {
        const icon = getStrategicAlignmentIcon(row.original.icon)

        return (
          <div
            className="flex h-9 w-9 items-center justify-center rounded-md border bg-muted/40 text-foreground"
            title={icon?.label ?? row.original.icon}
          >
            <StrategicAlignmentIcon
              slug={row.original.icon}
              className="h-4 w-4"
            />
          </div>
        )
      },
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
        <span className="text-muted-foreground">
          {row.original.description || "—"}
        </span>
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

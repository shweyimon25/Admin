import { useEffect, useState } from "react"
import type { ColumnDef } from "@tanstack/react-table"
import { Eye, MoreHorizontal, Pencil } from "lucide-react"
import type { User } from "@/api-config/types"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { formatDate } from "@/lib/format-date"
import { resolveMediaUrl } from "@/lib/media"

interface UserColumnActions {
  onView: (user: User) => void
  onEdit?: (user: User) => void
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/)
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
  }
  return name.slice(0, 2).toUpperCase()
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

function UserAvatar({
  name,
  profileCover,
}: Pick<User, "name" | "profileCover">) {
  const imageSrc = resolveMediaUrl(profileCover)
  const [imageFailed, setImageFailed] = useState(false)

  useEffect(() => {
    setImageFailed(false)
  }, [imageSrc])

  return (
    <Avatar className="h-8 w-8 shrink-0">
      {imageSrc && !imageFailed ? (
        <AvatarImage
          src={imageSrc}
          alt={name}
          className="object-cover"
          onError={() => setImageFailed(true)}
        />
      ) : null}
      {(!imageSrc || imageFailed) && (
        <AvatarFallback className="text-xs bg-primary/10 text-primary font-medium">
          {getInitials(name)}
        </AvatarFallback>
      )}
    </Avatar>
  )
}

export function getUserColumns(
  pageIndex = 0,
  pageSize = 10,
  actions?: UserColumnActions
): ColumnDef<User>[] {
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
        <div className="flex items-center gap-3 min-w-[180px]">
          <UserAvatar
            name={row.original.name}
            profileCover={row.original.profileCover}
          />
          <span className="font-medium">{row.original.name}</span>
        </div>
      ),
    },
    {
      accessorKey: "email",
      header: "Email",
      cell: ({ row }) => (
        <span className="text-muted-foreground">{row.original.email}</span>
      ),
    },
    {
      accessorKey: "employeeId",
      header: "Employee ID",
      cell: ({ row }) => (
        <span className="font-mono text-sm">{row.original.employeeId}</span>
      ),
    },
    {
      id: "role",
      header: "Role",
      cell: ({ row }) => (
        <span className="text-foreground">{row.original.role.name}</span>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const status = row.original.status
        return (
          <Badge
            variant="outline"
            className={`capitalize font-medium ${getStatusStyle(status)}`}
          >
            {status.toLowerCase()}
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
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ]
}

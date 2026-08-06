import type { ColumnDef } from "@tanstack/react-table";
import { CalendarDays, Eye, MoreHorizontal, Package, Pencil } from "lucide-react";
import type { Project } from "@/api-config/types";
import { getProjectOwners } from "@/api-config/services/projects.service";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ProjectOwnerChips } from "@/pages/projects/components/project-owner-chips";
import { ProjectProgress } from "@/pages/projects/components/project-progress";
import {
  formatEnumLabel,
  getProjectStatusStyle,
  getProjectRagStyle,
} from "@/pages/projects/schema/project.constants";
import { formatDate } from "@/lib/format-date";
import { cn } from "@/lib/utils";

interface ProjectColumnActions {
  onView: (project: Project) => void;
  onEdit?: (project: Project) => void;
  onWeeklyUpdate?: (project: Project) => void;
  canEditProject?: (project: Project) => boolean;
  onViewTasks: (project: Project) => void;
}

function getStageStyle(stage: string) {
  switch (stage.toUpperCase()) {
    case "INITIATION":
      return "bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-950/30 dark:text-sky-300 dark:border-sky-800/40";
    case "PLANNING":
      return "bg-indigo-50 text-indigo-800 border-indigo-200 dark:bg-indigo-950/30 dark:text-indigo-300 dark:border-indigo-800/40";
    case "EXECUTION_AND_IMPLEMENTATION":
      return "bg-teal-50 text-teal-800 border-teal-200 dark:bg-teal-950/30 dark:text-teal-300 dark:border-teal-800/40";
    case "CLOSING_AND_DONE":
      return "bg-violet-50 text-violet-800 border-violet-200 dark:bg-violet-950/30 dark:text-violet-300 dark:border-violet-800/40";
    case "POST_IMPLEMENTATION":
      return "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800/60 dark:text-slate-300 dark:border-slate-600";
    default:
      return "bg-muted text-muted-foreground border-border";
  }
}

export function getProjectColumns(
  pageIndex = 0,
  pageSize = 10,
  actions?: ProjectColumnActions,
  userNameById: Map<number, string> = new Map(),
): ColumnDef<Project>[] {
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
      accessorKey: "code",
      header: "Code",
      cell: ({ row }) => (
        <Badge
          variant="outline"
          className={cn("font-medium whitespace-nowrap")}
        >
          {row.original.code}
        </Badge>
      ),
    },
    {
      accessorKey: "name",
      header: "Project",
      cell: ({ row }) => (
        <div className="min-w-[180px]">
          <p className="font-medium text-foreground">{row.original.name}</p>
        </div>
      ),
    },
    {
      accessorKey: "department",
      header: "Department",
      cell: ({ row }) => (
        <div className="min-w-[180px]">
          <p className="font-medium text-foreground">
            {row.original.department}
          </p>
        </div>
      ),
    },
    {
      id: "owners",
      header: "Project managers",
      cell: ({ row }) => (
        <div className="min-w-[180px] max-w-[260px]">
          <ProjectOwnerChips
            owners={getProjectOwners(row.original)}
            userNameById={userNameById}
          />
        </div>
      ),
    },
    {
      accessorKey: "projectPhase",
      header: "Phase",
      cell: ({ row }) => (
        <span className="text-muted-foreground">
          {row.original.projectPhase}
        </span>
      ),
    },
    {
      accessorKey: "rag",
      header: "RAG",
      cell: ({ row }) =>
        row.original.rag ? (
          <Badge
            variant="outline"
            className={cn("font-medium", getProjectRagStyle(row.original.rag))}
          >
            {formatEnumLabel(row.original.rag)}
          </Badge>
        ) : (
          <span className="text-muted-foreground">—</span>
        ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => (
        <div className="min-w-[130px]">
          <Badge
            variant="outline"
            className={cn("font-medium", getProjectStatusStyle(row.original.status))}
          >
            {formatEnumLabel(row.original.status)}
          </Badge>
        </div>
      ),
    },
    {
      accessorKey: "stage",
      header: "Stage",
      cell: ({ row }) => (
        <Badge
          variant="outline"
          className={cn(
            "font-medium whitespace-nowrap",
            getStageStyle(row.original.stage),
          )}
        >
          {formatEnumLabel(row.original.stage)}
        </Badge>
      ),
    },
    {
      accessorKey: "totalPercentage",
      header: "Progress",
      cell: ({ row }) => (
        <ProjectProgress
          value={row.original.totalPercentage}
          status={row.original.status}
          size="sm"
          showLabel={false}
        />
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
            {actions?.onEdit &&
              (actions.canEditProject?.(row.original) ?? true) && (
                <DropdownMenuItem onClick={() => actions.onEdit?.(row.original)}>
                  <Pencil className="h-4 w-4" />
                  Edit
                </DropdownMenuItem>
              )}
            {actions?.onWeeklyUpdate &&
              (actions.canEditProject?.(row.original) ?? true) && (
                <DropdownMenuItem
                  onClick={() => actions.onWeeklyUpdate?.(row.original)}
                >
                  <CalendarDays className="h-4 w-4" />
                  Weekly Update
                </DropdownMenuItem>
              )}
            <DropdownMenuItem
              onClick={() => actions?.onViewTasks(row.original)}
            >
              <Package className="h-4 w-4" />
              Tasks
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];
}

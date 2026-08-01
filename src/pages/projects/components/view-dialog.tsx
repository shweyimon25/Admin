import type { Project } from "@/api-config/types"
import { getProjectOwners } from "@/api-config/services/projects.service"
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
import { HtmlContent, isEmptyHtml } from "@/components/ui/rich-text-editor"
import { ProjectOwnerChips } from "@/pages/projects/components/project-owner-chips"
import { formatEnumLabel } from "@/pages/projects/schema/project.constants"
import { formatDate } from "@/lib/format-date"
import { formatPercentage } from "@/lib/format-percentage"
import { cn } from "@/lib/utils"

interface ViewProjectDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  project: Project | null
}

function getStatusStyle(status: string) {
  switch (status.toUpperCase()) {
    case "OPEN":
      return "bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-600"
    case "ON_TRACK":
      return "bg-emerald-500/15 text-emerald-700 border-emerald-500/25 dark:text-emerald-400"
    case "INDICATION_OF_DELAY":
      return "bg-amber-400/20 text-amber-700 border-amber-400/30 dark:text-amber-400"
    case "DELAYED":
      return "bg-red-500/15 text-red-700 border-red-500/25 dark:text-red-400"
    case "COMPLETED":
      return "bg-sky-500/15 text-sky-700 border-sky-500/25 dark:text-sky-400"
    case "CLOSE":
      return "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800/60 dark:text-slate-300 dark:border-slate-600"
    default:
      return "bg-muted text-muted-foreground border-border"
  }
}

function getStageStyle(stage: string) {
  switch (stage.toUpperCase()) {
    case "INITIATION":
      return "bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-950/30 dark:text-sky-300 dark:border-sky-800/40"
    case "PLANNING":
      return "bg-indigo-50 text-indigo-800 border-indigo-200 dark:bg-indigo-950/30 dark:text-indigo-300 dark:border-indigo-800/40"
    case "EXECUTION_AND_IMPLEMENTATION":
      return "bg-teal-50 text-teal-800 border-teal-200 dark:bg-teal-950/30 dark:text-teal-300 dark:border-teal-800/40"
    case "CLOSING_AND_DONE":
      return "bg-violet-50 text-violet-800 border-violet-200 dark:bg-violet-950/30 dark:text-violet-300 dark:border-violet-800/40"
    case "POST_IMPLEMENTATION":
      return "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800/60 dark:text-slate-300 dark:border-slate-600"
    default:
      return "bg-muted text-muted-foreground border-border"
  }
}

export function ViewProjectDialog({
  open,
  onOpenChange,
  project,
}: ViewProjectDialogProps) {
  const owners = project ? getProjectOwners(project) : []

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader className="mb-3">
          <DialogTitle>Project Details</DialogTitle>
          <DialogDescription>
            Details for this project.
          </DialogDescription>
        </DialogHeader>

        {project && (
          <ViewDetailGrid>
            <ViewDetailItem label="Name" value={project.name} fullWidth />
            <ViewDetailItem label="Code" value={project.code} />
            <ViewDetailItem label="Department" value={project.department} />
            <ViewDetailItem label="Project Phase" value={project.projectPhase} />
            <ViewDetailItem label="RAG" value={project.rag} />
            <ViewDetailItem label="Risk" value={project.risk} />
            <ViewDetailItem
              label="Status"
              value={
                <Badge
                  variant="outline"
                  className={cn("font-medium", getStatusStyle(project.status))}
                >
                  {formatEnumLabel(project.status)}
                </Badge>
              }
            />
            <ViewDetailItem
              label="Stage"
              value={
                <Badge
                  variant="outline"
                  className={cn("font-medium", getStageStyle(project.stage))}
                >
                  {formatEnumLabel(project.stage)}
                </Badge>
              }
            />
            <ViewDetailItem
              label="Progress"
              value={formatPercentage(project.totalPercentage)}
            />
            <ViewDetailItem
              label="Owners"
              value={
                <ProjectOwnerChips owners={owners} showAll />
              }
              fullWidth
            />
            <ViewDetailItem
              label="Objectives"
              value={
                isEmptyHtml(project.objectives) ? undefined : (
                  <HtmlContent html={project.objectives} />
                )
              }
              fullWidth
            />
            <ViewDetailItem
              label="Key Results"
              value={
                isEmptyHtml(project.keyResults) ? undefined : (
                  <HtmlContent html={project.keyResults} />
                )
              }
              fullWidth
            />
            <ViewDetailItem
              label="Achievements"
              value={
                isEmptyHtml(project.achievements) ? undefined : (
                  <HtmlContent html={project.achievements} />
                )
              }
              fullWidth
            />
            <ViewDetailItem
              label="Next Plans"
              value={
                isEmptyHtml(project.nextPlans) ? undefined : (
                  <HtmlContent html={project.nextPlans} />
                )
              }
              fullWidth
            />
            <ViewDetailItem
              label="Key Projects"
              value={
                isEmptyHtml(project.keyProjects) ? undefined : (
                  <HtmlContent html={project.keyProjects} />
                )
              }
              fullWidth
            />
            <ViewDetailItem
              label="Strategic Alignment"
              value={project.strategicAlignment}
              fullWidth
            />
            <ViewDetailItem
              label="Current Status"
              value={project.currentStatus}
              fullWidth
            />
            <ViewDetailItem
              label="Remark"
              value={
                isEmptyHtml(project.remark) ? undefined : (
                  <HtmlContent html={project.remark} />
                )
              }
              fullWidth
            />
            <ViewDetailItem
              label="Created"
              value={formatDate(project.createdAt)}
            />
            <ViewDetailItem
              label="Updated"
              value={formatDate(project.updatedAt)}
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

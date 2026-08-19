import { CalendarDays } from "lucide-react"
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
import { ProjectProgress } from "@/pages/projects/components/project-progress"
import {
  formatEnumLabel,
  getProjectStatusStyle,
  getProjectRagStyle,
} from "@/pages/projects/schema/project.constants"
import { formatDate } from "@/lib/format-date"
import { cn } from "@/lib/utils"

interface ViewProjectDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  project: Project | null
  canEdit?: boolean
  onWeeklyUpdate?: () => void
}

export function ViewProjectDialog({
  open,
  onOpenChange,
  project,
  canEdit = false,
  onWeeklyUpdate,
}: ViewProjectDialogProps) {
  const owners = project ? getProjectOwners(project) : []

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader className="mb-3">
          <DialogTitle>Project Details</DialogTitle>
          <DialogDescription>Details for this project.</DialogDescription>
        </DialogHeader>

        {project && (
          <ViewDetailGrid>
            <ViewDetailItem label="Name" value={project.name} fullWidth />
            <ViewDetailItem label="Code" value={project.code} />
            <ViewDetailItem label="Department" value={project.department} />
            <ViewDetailItem label="Project Phase" value={project.projectPhase} />
            <ViewDetailItem
              label="RAG"
              value={
                project.rag ? (
                  <Badge
                    variant="outline"
                    className={cn(
                      "font-medium",
                      getProjectRagStyle(project.rag)
                    )}
                  >
                    {formatEnumLabel(project.rag)}
                  </Badge>
                ) : undefined
              }
            />
            <ViewDetailItem
              label="Status"
              value={
                <Badge
                  variant="outline"
                  className={cn(
                    "font-medium",
                    getProjectStatusStyle(project.status)
                  )}
                >
                  {formatEnumLabel(project.status)}
                </Badge>
              }
            />
            <ViewDetailItem
              label="Progress"
              value={
                <ProjectProgress
                  value={project.totalPercentage}
                  status={project.status}
                  size="sm"
                  showLabel={false}
                  className="max-w-xs"
                />
              }
              fullWidth
            />
            <ViewDetailItem
              label="Project managers"
              value={<ProjectOwnerChips owners={owners} showAll />}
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

        <DialogFooter className="gap-2 sm:gap-0">
          {canEdit && onWeeklyUpdate ? (
            <Button
              type="button"
              variant="outline"
              onClick={onWeeklyUpdate}
              className="gap-1.5"
            >
              <CalendarDays className="h-4 w-4" />
              Weekly Update
            </Button>
          ) : null}
          <Button type="button" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

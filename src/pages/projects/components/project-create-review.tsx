import type { ReactNode } from "react"
import {
  Flag,
  Info,
  UsersRound,
  type LucideIcon,
} from "lucide-react"
import type { ProjectResource, StrategicAlignment } from "@/api-config/types"
import { Badge } from "@/components/ui/badge"
import { StrategicAlignmentIcon } from "@/pages/strategic-alignments/constants/strategic-alignment-icons"
import { ProjectResourceIcon } from "@/pages/project-resources/constants/project-resource-icons"
import { formatEnumLabel, getProjectRagStyle } from "@/pages/projects/schema/project.constants"
import type { ProjectFormValues } from "@/pages/projects/schema/project.schema"
import { cn } from "@/lib/utils"

interface ProjectCreateReviewProps {
  values: ProjectFormValues
  ownerNames: string[]
  strategicAlignments: StrategicAlignment[]
  projectResources: ProjectResource[]
}

function ReviewSection({
  icon: Icon,
  title,
  children,
}: {
  icon: LucideIcon
  title: string
  children: ReactNode
}) {
  return (
    <section className="rounded-lg border bg-card p-4">
      <div className="mb-3 flex items-center gap-2">
        <Icon className="h-4 w-4 text-muted-foreground" />
        <h3 className="text-sm font-semibold text-foreground">{title}</h3>
      </div>
      {children}
    </section>
  )
}

function ReviewField({
  label,
  value,
}: {
  label: string
  value?: string | null
}) {
  return (
    <div className="space-y-1">
      <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </p>
      <p className="text-sm font-medium text-foreground">{value || "—"}</p>
    </div>
  )
}

export function ProjectCreateReview({
  values,
  ownerNames,
  strategicAlignments,
  projectResources,
}: ProjectCreateReviewProps) {
  const selectedAlignments = strategicAlignments.filter((item) =>
    (values.strategicAlignmentIds ?? []).includes(item.id)
  )
  const selectedResources = projectResources.filter((item) =>
    (values.projectResourceIds ?? []).includes(item.id)
  )

  return (
    <div className="space-y-4">
      <ReviewSection icon={Info} title="Basic Information">
        <div className="grid gap-4 sm:grid-cols-2">
          <ReviewField label="Project Title" value={values.name} />
          <ReviewField label="Department" value={values.department} />
          <ReviewField
            label="Stage"
            value={formatEnumLabel(values.stage)}
          />
          <ReviewField label="Project Phase" value={values.projectPhase} />
          <ReviewField
            label="RAG"
            value={values.rag ? formatEnumLabel(values.rag) : undefined}
          />
          <ReviewField
            label="Project Managers"
            value={ownerNames.length ? ownerNames.join(", ") : undefined}
          />
        </div>
        {values.rag ? (
          <div className="mt-3">
            <Badge
              variant="outline"
              className={cn("font-medium", getProjectRagStyle(values.rag))}
            >
              {formatEnumLabel(values.rag)}
            </Badge>
          </div>
        ) : null}
      </ReviewSection>

      <ReviewSection icon={Flag} title="Strategic Alignment">
        {selectedAlignments.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {selectedAlignments.map((item) => (
              <Badge key={item.id} variant="outline" className="gap-1.5 py-1">
                <StrategicAlignmentIcon slug={item.icon} className="h-3.5 w-3.5" />
                {item.name}
              </Badge>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            No strategic alignments selected.
          </p>
        )}
      </ReviewSection>

      <ReviewSection icon={UsersRound} title="Resource Allocation">
        {selectedResources.length > 0 ? (
          <div className="space-y-2">
            {selectedResources.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-md border px-3 py-2"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <ProjectResourceIcon slug={item.icon} className="h-4 w-4 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-sm font-medium">{item.name}</p>
                    {item.roles ? (
                      <p className="truncate text-xs text-muted-foreground">
                        {item.roles}
                      </p>
                    ) : null}
                  </div>
                </div>
                <Badge variant="secondary" className="shrink-0">
                  Assigned
                </Badge>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            No project resources assigned.
          </p>
        )}
      </ReviewSection>
    </div>
  )
}

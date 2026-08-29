import { z } from "zod"
import {
  PROJECT_RAG,
  PROJECT_STAGE,
  parseProjectRag,
  type ProjectRag,
  type ProjectStage,
} from "@/pages/projects/schema/project.constants"
import { getProjectOwners, getProjectStrategicAlignments, getProjectResources } from "@/api-config/services/projects.service"
import type { Project } from "@/api-config/services/projects.service"

const optionalText = z.string().optional()

export const projectSchema = z.object({
  name: z.string().min(1, "Name is required"),
  department: z.string().min(1, "Department is required"),
  projectPhase: optionalText,
  objectives: optionalText,
  keyResults: optionalText,
  rag: z
    .enum(PROJECT_RAG as unknown as [ProjectRag, ...ProjectRag[]])
    .optional()
    .or(z.literal("")),
  achievements: optionalText,
  nextPlans: optionalText,
  remark: optionalText,
  keyProjects: optionalText,
  strategicAlignmentIds: z.array(z.number()).optional(),
  projectResourceIds: z.array(z.number()).optional(),
  currentStatus: optionalText,
  risk: optionalText,
  stage: z.enum(PROJECT_STAGE as unknown as [ProjectStage, ...ProjectStage[]], {
    message: "Stage is required",
  }),
  ownerIds: z
    .array(z.number())
    .min(1, "Select at least one project manager"),
  /** Edit-only: toggle project CLOSE status. */
  closed: z.boolean().optional(),
})

export type ProjectFormValues = z.infer<typeof projectSchema>

export const defaultProjectFormValues: ProjectFormValues = {
  name: "",
  department: "",
  projectPhase: "",
  objectives: "",
  keyResults: "",
  rag: "",
  achievements: "",
  nextPlans: "",
  remark: "",
  keyProjects: "",
  strategicAlignmentIds: [],
  projectResourceIds: [],
  currentStatus: "",
  risk: "",
  stage: "INITIATION",
  ownerIds: [],
  closed: false,
}

function parseProjectStage(value: string): ProjectFormValues["stage"] {
  const normalized = value.trim().toUpperCase()
  return PROJECT_STAGE.includes(normalized as ProjectStage)
    ? (normalized as ProjectFormValues["stage"])
    : "INITIATION"
}

function parseOwnerIds(project: Project): number[] {
  const owners = getProjectOwners(project)
  if (owners.length > 0) return owners.map((owner) => owner.id)
  return project.ownerIds ?? []
}

export function isProjectClosed(status: string | null | undefined) {
  return status?.trim().toUpperCase() === "CLOSE"
}

export function projectToFormValues(project: Project): ProjectFormValues {
  return {
    name: project.name,
    department: project.department,
    projectPhase: project.projectPhase ?? "",
    objectives: project.objectives ?? "",
    keyResults: project.keyResults ?? "",
    rag: parseProjectRag(project.rag),
    achievements: project.achievements ?? "",
    nextPlans: project.nextPlans ?? "",
    remark: project.remark ?? "",
    keyProjects: project.keyProjects ?? "",
    strategicAlignmentIds: getProjectStrategicAlignments(project).map(
      (item) => item.id
    ),
    projectResourceIds: getProjectResources(project).map((item) => item.id),
    currentStatus: project.currentStatus ?? "",
    risk: project.risk ?? "",
    stage: parseProjectStage(project.stage),
    ownerIds: parseOwnerIds(project),
    closed: isProjectClosed(project.status),
  }
}

type FormPayloadOptions = {
  /** When true, include status CLOSE/OPEN based on the closed switch. */
  applyCloseStatus?: boolean
  previousStatus?: string
}

export function formValuesToPayload(
  values: ProjectFormValues,
  options?: FormPayloadOptions
) {
  const payload: {
    name: string
    department: string
    projectPhase: string | null
    objectives: string
    keyResults: string
    rag: string | null
    achievements: string
    nextPlans: string
    remark: string
    keyProjects: string
    strategicAlignmentIds: number[]
    projectResourceIds: number[]
    currentStatus: string
    risk: string
    stage: string
    ownerIds: number[]
    status?: string
  } = {
    name: values.name,
    department: values.department,
    projectPhase: values.projectPhase?.trim() ? values.projectPhase : null,
    objectives: values.objectives ?? "",
    keyResults: values.keyResults ?? "",
    rag: values.rag ? values.rag : null,
    achievements: values.achievements ?? "",
    nextPlans: values.nextPlans ?? "",
    remark: values.remark ?? "",
    keyProjects: values.keyProjects ?? "",
    strategicAlignmentIds: values.strategicAlignmentIds ?? [],
    projectResourceIds: values.projectResourceIds ?? [],
    currentStatus: values.currentStatus ?? "",
    risk: values.risk ?? "",
    stage: values.stage,
    ownerIds: values.ownerIds,
  }

  if (options?.applyCloseStatus) {
    const wasClosed = isProjectClosed(options.previousStatus)
    const isClosed = Boolean(values.closed)

    if (isClosed !== wasClosed) {
      payload.status = isClosed ? "CLOSE" : "OPEN"
    }
  }

  return payload
}

export type ProjectFieldKey = "achievements" | "nextPlans" | "remark"

export const PROJECT_FIELD_META: Record<
  ProjectFieldKey,
  { label: string; placeholder: string }
> = {
  achievements: {
    label: "Achievements",
    placeholder: "Enter achievements",
  },
  nextPlans: {
    label: "Next Plans",
    placeholder: "Enter next plans",
  },
  remark: {
    label: "Remark",
    placeholder: "Enter remark",
  },
}

/** Full update payload from a project, with optional single-field override. */
export function projectToPayload(
  project: Project,
  patch?: Partial<Pick<Project, ProjectFieldKey>>
) {
  const formValues = projectToFormValues(project)
  return formValuesToPayload({
    ...formValues,
    achievements: patch?.achievements ?? formValues.achievements,
    nextPlans: patch?.nextPlans ?? formValues.nextPlans,
    remark: patch?.remark ?? formValues.remark,
  })
}

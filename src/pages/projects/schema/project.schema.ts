import { z } from "zod"
import { PROJECT_STAGE, PROJECT_STATUS, type ProjectStage, type ProjectStatus } from "@/pages/projects/schema/project.constants"
import { getProjectOwners } from "@/api-config/services/projects.service"
import type { Project } from "@/api-config/services/projects.service"

const optionalText = z.string().optional()

export const projectSchema = z.object({
  name: z.string().min(1, "Name is required"),
  department: z.string().min(1, "Department is required"),
  projectPhase: z.string().min(1, "Project phase is required"),
  objectives: optionalText,
  keyResults: optionalText,
  rag: optionalText,
  achievements: optionalText,
  nextPlans: optionalText,
  remark: optionalText,
  keyProjects: optionalText,
  strategicAlignment: optionalText,
  currentStatus: optionalText,
  risk: optionalText,
  stage: z.enum(PROJECT_STAGE as unknown as [ProjectStage, ...ProjectStage[]], {
    message: "Stage is required",
  }),
  status: z.enum(PROJECT_STATUS as unknown as [ProjectStatus, ...ProjectStatus[]], {
    message: "Status is required",
  }),
  ownerIds: z.array(z.number()).min(1, "Select at least one owner"),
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
  strategicAlignment: "",
  currentStatus: "",
  risk: "",
  stage: "INITIATION",
  status: "OPEN",
  ownerIds: [],
}

function parseProjectStatus(value: string): ProjectFormValues["status"] {
  const normalized = value.trim().toUpperCase()
  return PROJECT_STATUS.includes(normalized as ProjectStatus)
    ? (normalized as ProjectFormValues["status"])
    : "OPEN"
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

export function projectToFormValues(project: Project): ProjectFormValues {
  return {
    name: project.name,
    department: project.department,
    projectPhase: project.projectPhase,
    objectives: project.objectives ?? "",
    keyResults: project.keyResults ?? "",
    rag: project.rag ?? "",
    achievements: project.achievements ?? "",
    nextPlans: project.nextPlans ?? "",
    remark: project.remark ?? "",
    keyProjects: project.keyProjects ?? "",
    strategicAlignment: project.strategicAlignment ?? "",
    currentStatus: project.currentStatus ?? "",
    risk: project.risk ?? "",
    stage: parseProjectStage(project.stage),
    status: parseProjectStatus(project.status),
    ownerIds: parseOwnerIds(project),
  }
}

export function formValuesToPayload(values: ProjectFormValues) {
  return {
    name: values.name,
    department: values.department,
    projectPhase: values.projectPhase,
    objectives: values.objectives ?? "",
    keyResults: values.keyResults ?? "",
    rag: values.rag ?? "",
    achievements: values.achievements ?? "",
    nextPlans: values.nextPlans ?? "",
    remark: values.remark ?? "",
    keyProjects: values.keyProjects ?? "",
    strategicAlignment: values.strategicAlignment ?? "",
    currentStatus: values.currentStatus ?? "",
    risk: values.risk ?? "",
    stage: values.stage,
    status: values.status,
    ownerIds: values.ownerIds,
  }
}

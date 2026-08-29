import { apiInstance } from "@/api-config/instance"
import type {
  ApiResponse,
  PaginatedData,
  PaginationParams,
} from "@/api-config/types/common.types"

export interface ProjectOwner {
  id: number
  name: string
  email?: string
}

export interface ProjectOwnerRelation {
  id: number
  userId: number
  user: {
    id: number
    name: string
    email?: string
    employeeId?: string
    status?: string
  }
}

export interface StrategicAlignmentSummary {
  id: number
  icon: string
  name: string
  description: string | null
}

export interface ProjectResourceSummary {
  id: number
  icon: string
  name: string
  roles: string | null
}

export interface Project {
  id: number
  name: string
  code?: string | null
  achievements: string | null
  nextPlans: string | null
  remark: string | null
  department: string
  keyProjects: string | null
  projectPhase: string | null
  objectives: string | null
  keyResults: string | null
  rag: string | null
  risk: string | null
  strategicAlignments?: StrategicAlignmentSummary[]
  strategicAlignmentIds?: number[]
  projectResources?: ProjectResourceSummary[]
  projectResourceIds?: number[]
  currentStatus: string | null
  status: string
  stage: string
  totalPercentage: number
  owners?: ProjectOwner[]
  projectOwners?: ProjectOwnerRelation[]
  ownerIds?: number[]
  createdAt: string
  updatedAt: string
}

export interface ProjectListParams extends PaginationParams {
  name?: string
  code?: string
  department?: string
  projectPhase?: string
  rag?: string
  risk?: string
  strategicAlignmentId?: string | number
  currentStatus?: string
  status?: string
  stage?: string
  ownerId?: string | number
}

export interface ProjectPayload {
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
  status?: string
  ownerIds: number[]
}

type RawProjectOwner =
  | number
  | {
      id?: number
      userId?: number
      name?: string
      email?: string
      user?: {
        id?: number
        name?: string
        email?: string
      }
    }

type RawProject = Project & {
  projectOwners?: RawProjectOwner[]
  projectOwner?: RawProjectOwner[] | RawProjectOwner
  owner?: RawProjectOwner[] | RawProjectOwner
  Users?: RawProjectOwner[]
  users?: RawProjectOwner[]
  projectStrategicAlignments?: Array<{
    strategicAlignment?: StrategicAlignmentSummary
  }>
  projectResourceAssignments?: Array<{
    projectResource?: ProjectResourceSummary
  }>
}

function normalizeOwner(item: RawProjectOwner): ProjectOwner | null {
  if (typeof item === "number") {
    return { id: item, name: "" }
  }

  if (!item || typeof item !== "object") return null

  const user = item.user
  const id = user?.id ?? item.id ?? item.userId
  if (id == null) return null

  return {
    id,
    name: user?.name ?? item.name ?? "",
    email: user?.email ?? item.email,
  }
}

function asOwnerList(
  value: RawProjectOwner[] | RawProjectOwner | undefined
): RawProjectOwner[] | undefined {
  if (!value) return undefined
  return Array.isArray(value) ? value : [value]
}

export function getProjectOwners(project: Project): ProjectOwner[] {
  const raw = project as RawProject
  const candidates = [
    raw.owners,
    raw.projectOwners,
    asOwnerList(raw.projectOwner),
    asOwnerList(raw.owner),
    raw.users,
    raw.Users,
  ]

  for (const list of candidates) {
    if (!Array.isArray(list) || list.length === 0) continue
    const owners = list
      .map((item) => normalizeOwner(item as RawProjectOwner))
      .filter((owner): owner is ProjectOwner => owner != null)
    if (owners.length > 0) return owners
  }

  if (Array.isArray(raw.ownerIds) && raw.ownerIds.length > 0) {
    return raw.ownerIds.map((id) => ({ id, name: "" }))
  }

  return []
}

export function getProjectStrategicAlignments(
  project: Project
): StrategicAlignmentSummary[] {
  const raw = project as RawProject

  if (
    Array.isArray(project.strategicAlignments) &&
    project.strategicAlignments.length > 0
  ) {
    return project.strategicAlignments
  }

  const fromJunction = raw.projectStrategicAlignments
    ?.map((item) => item.strategicAlignment)
    .filter((item): item is StrategicAlignmentSummary => item != null)

  if (fromJunction && fromJunction.length > 0) {
    return fromJunction
  }

  if (Array.isArray(project.strategicAlignmentIds)) {
    return project.strategicAlignmentIds.map((id) => ({
      id,
      icon: "",
      name: "",
      description: null,
    }))
  }

  return []
}

export function getProjectResources(project: Project): ProjectResourceSummary[] {
  const raw = project as RawProject

  if (
    Array.isArray(project.projectResources) &&
    project.projectResources.length > 0
  ) {
    return project.projectResources
  }

  const fromJunction = raw.projectResourceAssignments
    ?.map((item) => item.projectResource)
    .filter((item): item is ProjectResourceSummary => item != null)

  if (fromJunction && fromJunction.length > 0) {
    return fromJunction
  }

  if (Array.isArray(project.projectResourceIds)) {
    return project.projectResourceIds.map((id) => ({
      id,
      icon: "",
      name: "",
      roles: null,
    }))
  }

  return []
}

function normalizeProject(project: RawProject): Project {
  const owners = getProjectOwners(project)
  const strategicAlignments = getProjectStrategicAlignments(project)
  const projectResources = getProjectResources(project)
  return {
    ...project,
    owners,
    ownerIds: owners.length
      ? owners.map((owner) => owner.id)
      : (project.ownerIds ?? []),
    strategicAlignments,
    strategicAlignmentIds: strategicAlignments.length
      ? strategicAlignments.map((item) => item.id)
      : (project.strategicAlignmentIds ?? []),
    projectResources,
    projectResourceIds: projectResources.length
      ? projectResources.map((item) => item.id)
      : (project.projectResourceIds ?? []),
  }
}

export const projectsService = {
  list: async (params?: ProjectListParams) => {
    const { data } = await apiInstance.get<ApiResponse<PaginatedData<Project>>>(
      "/projects",
      { params }
    )

    return {
      ...data,
      data: {
        ...data.data,
        data: data.data.data.map((project) =>
          normalizeProject(project as RawProject)
        ),
      },
    }
  },

  create: async (payload: ProjectPayload) => {
    const { data } = await apiInstance.post<ApiResponse<Project>>(
      "/projects",
      payload
    )
    return {
      ...data,
      data: normalizeProject(data.data as RawProject),
    }
  },

  update: async (id: number, payload: ProjectPayload) => {
    const { data } = await apiInstance.post<ApiResponse<Project>>(
      `/projects/${id}`,
      payload
    )
    return {
      ...data,
      data: normalizeProject(data.data as RawProject),
    }
  },
}

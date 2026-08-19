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
  strategicAlignment: string | null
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
  strategicAlignment?: string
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
  strategicAlignment: string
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

function normalizeProject(project: RawProject): Project {
  const owners = getProjectOwners(project)
  return {
    ...project,
    owners,
    ownerIds: owners.length
      ? owners.map((owner) => owner.id)
      : (project.ownerIds ?? []),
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

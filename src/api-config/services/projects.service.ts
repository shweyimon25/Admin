import { apiInstance } from "@/api-config/instance"
import type {
  ApiResponse,
  PaginatedData,
  PaginationParams,
} from "@/api-config/types/common.types"

export interface Project {
  id: number
  name: string
  code?: string | null
  achievements: string | null
  nextPlans: string | null
  remark: string | null
  department: string
  keyProjects: string | null
  projectPhase: string
  objectives: string | null
  keyResults: string | null
  rag: string
  risk: string | null
  strategicAlignment: string | null
  currentStatus: string | null
  status: string
  stage: string
  totalPercentage: number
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
}

export interface ProjectPayload {
  name: string
  department: string
  projectPhase: string
  objectives: string
  keyResults: string
  rag: string
  achievements: string
  nextPlans: string
  remark: string
  keyProjects: string
  strategicAlignment: string
  currentStatus: string
  risk: string
  stage: string
  status: string
}

export const projectsService = {
  list: async (params?: ProjectListParams) => {
    const { data } = await apiInstance.get<ApiResponse<PaginatedData<Project>>>(
      "/projects",
      { params }
    )
    return data
  },

  create: async (payload: ProjectPayload) => {
    const { data } = await apiInstance.post<ApiResponse<Project>>(
      "/projects",
      payload
    )
    return data
  },

  update: async (id: number, payload: ProjectPayload) => {
    const { data } = await apiInstance.post<ApiResponse<Project>>(
      `/projects/${id}`,
      payload
    )
    return data
  },
}

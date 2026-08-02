import { apiInstance } from "@/api-config/instance"
import type {
  ApiResponse,
  PaginatedData,
  PaginationParams,
} from "@/api-config/types/common.types"

export interface TaskProject {
  id: number
  name: string
  totalPercentage: number
  status: string
  code?: string | null
}

export interface Task {
  id: number
  name: string
  tac: string
  completedPercentage: number
  status: string
  projectId: number
  project: TaskProject
  createdAt: string
  updatedAt: string
}

export interface TaskPayload {
  name: string
  tac: string
  projectId: number
  completedPercentage: number
  status: string
}

export interface TaskListParams extends PaginationParams {
  name?: string
  tac?: string
  projectId?: string | number
  status?: string
}

function normalizeListData(
  payload: PaginatedData<Task> | Task[]
): PaginatedData<Task> {
  if (Array.isArray(payload)) {
    return {
      data: payload,
      meta: {
        totalCount: payload.length,
        totalPages: 1,
        currentPage: 1,
        perPage: payload.length,
        prevPage: null,
        nextPage: null,
        hasPrevPage: false,
        hasNextPage: false,
      },
    }
  }

  return payload
}

export const tasksService = {
  list: async (params?: TaskListParams) => {
    const { data } = await apiInstance.get<
      ApiResponse<PaginatedData<Task> | Task[]>
    >("/tasks", { params })

    return {
      ...data,
      data: normalizeListData(data.data),
    }
  },

  create: async (payload: TaskPayload) => {
    const { data } = await apiInstance.post<ApiResponse<Task>>(
      "/tasks",
      payload
    )
    return data
  },

  update: async (id: number, payload: TaskPayload) => {
    const { data } = await apiInstance.post<ApiResponse<Task>>(
      `/tasks/${id}`,
      payload
    )
    return data
  },

  delete: async (id: number) => {
    const { data } = await apiInstance.delete<ApiResponse<null>>(
      `/tasks/${id}`
    )
    return data
  },
}

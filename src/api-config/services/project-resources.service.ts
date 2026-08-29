import { apiInstance } from "@/api-config/instance"
import type {
  ApiResponse,
  PaginatedData,
  PaginationParams,
} from "@/api-config/types/common.types"

export interface ProjectResource {
  id: number
  icon: string
  name: string
  roles: string | null
  createdAt: string
  updatedAt: string
}

export interface ProjectResourcePayload {
  icon: string
  name: string
  roles?: string | null
}

export interface ProjectResourceListParams extends PaginationParams {
  name?: string
  icon?: string
}

function normalizeListData(
  payload: PaginatedData<ProjectResource> | ProjectResource[]
): PaginatedData<ProjectResource> {
  if (Array.isArray(payload)) {
    return {
      data: payload,
      meta: {
        totalCount: payload.length,
        totalPages: 1,
        currentPage: 1,
        perPage: payload.length || 10,
        prevPage: null,
        nextPage: null,
        hasPrevPage: false,
        hasNextPage: false,
      },
    }
  }

  return payload
}

export const projectResourcesService = {
  list: async (params?: ProjectResourceListParams) => {
    const { data } = await apiInstance.get<
      ApiResponse<PaginatedData<ProjectResource> | ProjectResource[]>
    >("/project-resources", { params })

    return {
      ...data,
      data: normalizeListData(data.data),
    }
  },

  create: async (payload: ProjectResourcePayload) => {
    const { data } = await apiInstance.post<ApiResponse<ProjectResource>>(
      "/project-resources",
      payload
    )
    return data
  },

  update: async (id: number, payload: ProjectResourcePayload) => {
    const { data } = await apiInstance.post<ApiResponse<ProjectResource>>(
      `/project-resources/${id}`,
      payload
    )
    return data
  },

  delete: async (id: number) => {
    const { data } = await apiInstance.delete<ApiResponse<null>>(
      `/project-resources/${id}`
    )
    return data
  },
}

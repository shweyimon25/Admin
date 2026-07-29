import { apiInstance } from "@/api-config/instance"
import type {
  ApiResponse,
  PaginatedData,
  PaginationParams,
} from "@/api-config/types/common.types"

export interface Role {
  id: number
  name: string
  description: string
  permission: string
  createdAt: string
  updatedAt: string
}

export interface RolePayload {
  name: string
  description: string
  permission?: string
}

export interface RoleListParams extends PaginationParams {
  name?: string
  permission?: string
}

function normalizeListData(
  payload: PaginatedData<Role> | Role[]
): PaginatedData<Role> {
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

export const rolesService = {
  list: async (params?: RoleListParams) => {
    const { data } = await apiInstance.get<
      ApiResponse<PaginatedData<Role> | Role[]>
    >("/roles", { params })

    return {
      ...data,
      data: normalizeListData(data.data),
    }
  },

  create: async (payload: RolePayload) => {
    const { data } = await apiInstance.post<ApiResponse<Role>>("/roles", payload)
    return data
  },

  update: async (id: number, payload: RolePayload) => {
    const { data } = await apiInstance.post<ApiResponse<Role>>(
      `/roles/${id}`,
      payload
    )
    return data
  },

  delete: async (id: number) => {
    const { data } = await apiInstance.delete<ApiResponse<null>>(`/roles/${id}`)
    return data
  },
}

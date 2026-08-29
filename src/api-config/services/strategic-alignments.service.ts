import { apiInstance } from "@/api-config/instance"
import type {
  ApiResponse,
  PaginatedData,
  PaginationParams,
} from "@/api-config/types/common.types"

export interface StrategicAlignment {
  id: number
  icon: string
  name: string
  description: string | null
  createdAt: string
  updatedAt: string
}

export interface StrategicAlignmentPayload {
  icon: string
  name: string
  description?: string | null
}

export interface StrategicAlignmentListParams extends PaginationParams {
  name?: string
  icon?: string
}

function normalizeListData(
  payload: PaginatedData<StrategicAlignment> | StrategicAlignment[]
): PaginatedData<StrategicAlignment> {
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

export const strategicAlignmentsService = {
  list: async (params?: StrategicAlignmentListParams) => {
    const { data } = await apiInstance.get<
      ApiResponse<PaginatedData<StrategicAlignment> | StrategicAlignment[]>
    >("/strategic-alignments", { params })

    return {
      ...data,
      data: normalizeListData(data.data),
    }
  },

  get: async (id: number) => {
    const { data } = await apiInstance.get<ApiResponse<StrategicAlignment>>(
      `/strategic-alignments/${id}`
    )
    return data
  },

  create: async (payload: StrategicAlignmentPayload) => {
    const { data } = await apiInstance.post<ApiResponse<StrategicAlignment>>(
      "/strategic-alignments",
      payload
    )
    return data
  },

  update: async (id: number, payload: StrategicAlignmentPayload) => {
    const { data } = await apiInstance.post<ApiResponse<StrategicAlignment>>(
      `/strategic-alignments/${id}`,
      payload
    )
    return data
  },

  delete: async (id: number) => {
    const { data } = await apiInstance.delete<ApiResponse<null>>(
      `/strategic-alignments/${id}`
    )
    return data
  },
}

import { apiInstance } from "@/api-config/instance"
import type {
  ApiResponse,
  PaginatedData,
  PaginationParams,
} from "@/api-config/types/common.types"

export interface DeliverableProject {
  id: number
  name: string
  totalPercentage: number
}

export interface Deliverable {
  id: number
  deliverable: string
  tac: string
  completedPercentage: number
  status: string
  projectId: number
  project: DeliverableProject
  createdAt: string
  updatedAt: string
}

export interface DeliverablePayload {
  deliverable: string
  tac: string
  projectId: number
  completedPercentage: number
  status: string
}

export interface DeliverableListParams extends PaginationParams {
  deliverable?: string
  tac?: string
  projectId?: string | number
  status?: string
}

function normalizeListData(
  payload: PaginatedData<Deliverable> | Deliverable[]
): PaginatedData<Deliverable> {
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

export const deliverablesService = {
  list: async (params?: DeliverableListParams) => {
    const { data } = await apiInstance.get<
      ApiResponse<PaginatedData<Deliverable> | Deliverable[]>
    >("/deliveriables", { params })

    return {
      ...data,
      data: normalizeListData(data.data),
    }
  },

  create: async (payload: DeliverablePayload) => {
    const { data } = await apiInstance.post<ApiResponse<Deliverable>>(
      "/deliveriables",
      payload
    )
    return data
  },

  update: async (id: number, payload: DeliverablePayload) => {
    const { data } = await apiInstance.post<ApiResponse<Deliverable>>(
      `/deliveriables/${id}`,
      payload
    )
    return data
  },

  delete: async (id: number) => {
    const { data } = await apiInstance.delete<ApiResponse<null>>(
      `/deliveriables/${id}`
    )
    return data
  },
}

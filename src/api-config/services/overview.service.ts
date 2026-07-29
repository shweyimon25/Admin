import { apiInstance } from "@/api-config/instance"
import type { ApiResponse } from "@/api-config/types/common.types"

export interface OverviewUsers {
  total: number
  active: number
  inactive: number
}

export interface OverviewRoles {
  total: number
}

export interface OverviewProjects {
  total: number
  averagePercentage: number
  byStatus: Record<string, number>
  byStage: Record<string, number>
}

export interface OverviewDeliverables {
  total: number
  byStatus: Record<string, number>
}

export interface OverviewStats {
  users: OverviewUsers
  roles: OverviewRoles
  projects: OverviewProjects
  deliveriables: OverviewDeliverables
}

export const overviewService = {
  getStats: async () => {
    const { data } = await apiInstance.get<ApiResponse<OverviewStats>>(
      "/overview"
    )
    return data
  },
}

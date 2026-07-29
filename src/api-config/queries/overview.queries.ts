import { useQuery } from "@tanstack/react-query"
import { overviewService } from "@/api-config/services/overview.service"
import { getToken } from "@/lib/cookie"

export const overviewKeys = {
  all: ["overview"] as const,
  stats: ["overview", "stats"] as const,
}

export function useOverviewStats() {
  return useQuery({
    queryKey: overviewKeys.stats,
    queryFn: async () => {
      const response = await overviewService.getStats()
      return response.data
    },
    enabled: !!getToken(),
  })
}

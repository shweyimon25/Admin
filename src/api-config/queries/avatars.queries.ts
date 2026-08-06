import { useQuery } from "@tanstack/react-query"
import { avatarsService } from "@/api-config/services/avatars.service"
import { getToken } from "@/lib/cookie"

export const avatarKeys = {
  all: ["avatars"] as const,
  list: ["avatars", "list"] as const,
}

export function useAvatars() {
  return useQuery({
    queryKey: avatarKeys.list,
    queryFn: async () => {
      const response = await avatarsService.list()
      return response.data
    },
    enabled: !!getToken(),
  })
}

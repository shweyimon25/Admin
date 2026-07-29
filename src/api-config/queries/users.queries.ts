import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { rolesService } from "@/api-config/services/roles.service"
import { usersService } from "@/api-config/services/users.service"
import type { UserListParams, UserPayload } from "@/api-config/services/users.service"

export const userKeys = {
  all: ["users"] as const,
  list: (params: UserListParams) => ["users", "list", params] as const,
  options: ["users", "options"] as const,
  projectManagers: ["users", "project-managers"] as const,
  detail: (id: number) => ["users", id] as const,
}

export function useUsers(params: UserListParams = {}) {
  return useQuery({
    queryKey: userKeys.list(params),
    queryFn: async () => {
      const response = await usersService.list(params)
      return response.data
    },
  })
}

export function useUserOptions() {
  return useQuery({
    queryKey: userKeys.options,
    queryFn: async () => {
      const response = await usersService.list()
      return response.data
    },
  })
}

export function useProjectManagerOptions() {
  return useQuery({
    queryKey: userKeys.projectManagers,
    queryFn: async () => {
      const [usersResponse, rolesResponse] = await Promise.all([
        usersService.list(),
        rolesService.list({ page: 1, perPage: 100 }),
      ])

      const projectManagerRoleIds = new Set(
        rolesResponse.data.data
          .filter((role) => role.permission === "PROJECT_MANAGEMENT")
          .map((role) => role.id)
      )

      return usersResponse.data.filter((user) =>
        projectManagerRoleIds.has(user.role.id)
      )
    },
  })
}

export function useUser(id: number) {
  return useQuery({
    queryKey: userKeys.detail(id),
    queryFn: async () => {
      const response = await usersService.get(id)
      return response.data
    },
    enabled: !!id,
  })
}

export function useCreateUser() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: UserPayload) => usersService.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: userKeys.all })
    },
  })
}

export function useUpdateUser() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: UserPayload }) =>
      usersService.update(id, payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: userKeys.all })
      queryClient.invalidateQueries({ queryKey: userKeys.detail(variables.id) })
    },
  })
}

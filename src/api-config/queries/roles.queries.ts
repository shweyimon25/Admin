import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import {
  rolesService,
  type RoleListParams,
  type RolePayload,
} from "@/api-config/services/roles.service"
import { userKeys } from "@/api-config/queries/users.queries"

export const roleKeys = {
  all: ["roles"] as const,
  list: (params: RoleListParams) => ["roles", "list", params] as const,
  options: ["roles", "options"] as const,
}

export function useRoles(params: RoleListParams = {}) {
  return useQuery({
    queryKey: roleKeys.list(params),
    queryFn: async () => {
      const response = await rolesService.list(params)
      return response.data
    },
  })
}

export function useRoleOptions() {
  return useQuery({
    queryKey: roleKeys.options,
    queryFn: async () => {
      const response = await rolesService.list({ page: 1, perPage: 100 })
      return response.data.data
    },
  })
}

export function useCreateRole() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: RolePayload) => rolesService.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: roleKeys.all })
      queryClient.invalidateQueries({ queryKey: userKeys.projectManagers })
    },
  })
}

export function useUpdateRole() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: RolePayload }) =>
      rolesService.update(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: roleKeys.all })
      queryClient.invalidateQueries({ queryKey: userKeys.projectManagers })
    },
  })
}

export function useDeleteRole() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => rolesService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: roleKeys.all })
      queryClient.invalidateQueries({ queryKey: userKeys.projectManagers })
    },
  })
}

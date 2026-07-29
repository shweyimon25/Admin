import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import {
  projectsService,
  type ProjectListParams,
  type ProjectPayload,
} from "@/api-config/services/projects.service"

export const projectKeys = {
  all: ["projects"] as const,
  list: (params: ProjectListParams) => ["projects", "list", params] as const,
  options: ["projects", "options"] as const,
}

export function useProjects(params: ProjectListParams = {}) {
  return useQuery({
    queryKey: projectKeys.list(params),
    queryFn: async () => {
      const response = await projectsService.list(params)
      return response.data
    },
  })
}

export function useProjectOptions() {
  return useQuery({
    queryKey: projectKeys.options,
    queryFn: async () => {
      const response = await projectsService.list({ page: 1, perPage: 100 })
      return response.data.data
    },
  })
}

export function useCreateProject() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: ProjectPayload) => projectsService.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: projectKeys.all })
    },
  })
}

export function useUpdateProject() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: ProjectPayload }) =>
      projectsService.update(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: projectKeys.all })
    },
  })
}

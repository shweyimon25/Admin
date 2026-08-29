import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import {
  projectResourcesService,
  type ProjectResourceListParams,
  type ProjectResourcePayload,
} from "@/api-config/services/project-resources.service"
import { projectKeys } from "@/api-config/queries/projects.queries"

export const projectResourceKeys = {
  all: ["project-resources"] as const,
  list: (params: ProjectResourceListParams) =>
    ["project-resources", "list", params] as const,
  options: ["project-resources", "options"] as const,
}

export function useProjectResources(params: ProjectResourceListParams = {}) {
  return useQuery({
    queryKey: projectResourceKeys.list(params),
    queryFn: async () => {
      const response = await projectResourcesService.list(params)
      return response.data
    },
  })
}

export function useProjectResourceOptions() {
  return useQuery({
    queryKey: projectResourceKeys.options,
    queryFn: async () => {
      const response = await projectResourcesService.list({
        page: 1,
        perPage: 100,
      })
      return response.data.data
    },
  })
}

export function useCreateProjectResource() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: ProjectResourcePayload) =>
      projectResourcesService.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: projectResourceKeys.all })
      queryClient.invalidateQueries({ queryKey: projectKeys.all })
    },
  })
}

export function useUpdateProjectResource() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number
      payload: ProjectResourcePayload
    }) => projectResourcesService.update(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: projectResourceKeys.all })
      queryClient.invalidateQueries({ queryKey: projectKeys.all })
    },
  })
}

export function useDeleteProjectResource() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => projectResourcesService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: projectResourceKeys.all })
      queryClient.invalidateQueries({ queryKey: projectKeys.all })
    },
  })
}

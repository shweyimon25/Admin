import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import {
  strategicAlignmentsService,
  type StrategicAlignmentListParams,
  type StrategicAlignmentPayload,
} from "@/api-config/services/strategic-alignments.service"
import { projectKeys } from "@/api-config/queries/projects.queries"

export const strategicAlignmentKeys = {
  all: ["strategic-alignments"] as const,
  list: (params: StrategicAlignmentListParams) =>
    ["strategic-alignments", "list", params] as const,
  detail: (id: number) => ["strategic-alignments", "detail", id] as const,
  options: ["strategic-alignments", "options"] as const,
}

export function useStrategicAlignments(
  params: StrategicAlignmentListParams = {}
) {
  return useQuery({
    queryKey: strategicAlignmentKeys.list(params),
    queryFn: async () => {
      const response = await strategicAlignmentsService.list(params)
      return response.data
    },
  })
}

export function useStrategicAlignmentOptions() {
  return useQuery({
    queryKey: strategicAlignmentKeys.options,
    queryFn: async () => {
      const response = await strategicAlignmentsService.list({
        page: 1,
        perPage: 100,
      })
      return response.data.data
    },
  })
}

export function useCreateStrategicAlignment() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: StrategicAlignmentPayload) =>
      strategicAlignmentsService.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: strategicAlignmentKeys.all })
      queryClient.invalidateQueries({ queryKey: projectKeys.all })
    },
  })
}

export function useUpdateStrategicAlignment() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number
      payload: StrategicAlignmentPayload
    }) => strategicAlignmentsService.update(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: strategicAlignmentKeys.all })
      queryClient.invalidateQueries({ queryKey: projectKeys.all })
    },
  })
}

export function useDeleteStrategicAlignment() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => strategicAlignmentsService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: strategicAlignmentKeys.all })
      queryClient.invalidateQueries({ queryKey: projectKeys.all })
    },
  })
}

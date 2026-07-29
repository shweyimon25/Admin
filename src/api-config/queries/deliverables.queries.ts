import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import {
  deliverablesService,
  type DeliverableListParams,
  type DeliverablePayload,
} from "@/api-config/services/deliverables.service"

export const deliverableKeys = {
  all: ["deliverables"] as const,
  list: (params: DeliverableListParams) =>
    ["deliverables", "list", params] as const,
}

export function useDeliverables(
  params: DeliverableListParams = {},
  options?: { enabled?: boolean }
) {
  return useQuery({
    queryKey: deliverableKeys.list(params),
    queryFn: async () => {
      const response = await deliverablesService.list(params)
      return response.data
    },
    enabled: options?.enabled ?? true,
  })
}

export function useCreateDeliverable() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: DeliverablePayload) =>
      deliverablesService.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: deliverableKeys.all })
    },
  })
}

export function useUpdateDeliverable() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: DeliverablePayload }) =>
      deliverablesService.update(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: deliverableKeys.all })
    },
  })
}

export function useDeleteDeliverable() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => deliverablesService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: deliverableKeys.all })
    },
  })
}

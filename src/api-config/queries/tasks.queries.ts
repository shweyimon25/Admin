import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import {
  tasksService,
  type TaskListParams,
  type SubtaskPayload,
  type TaskPayload,
} from "@/api-config/services/tasks.service"
import { projectKeys } from "@/api-config/queries/projects.queries"

export const taskKeys = {
  all: ["tasks"] as const,
  list: (params: TaskListParams) =>
    ["tasks", "list", params] as const,
}

function invalidateTaskRelated(
  queryClient: ReturnType<typeof useQueryClient>
) {
  queryClient.invalidateQueries({ queryKey: taskKeys.all })
  queryClient.invalidateQueries({ queryKey: projectKeys.all })
}

export function useTasks(
  params: TaskListParams = {},
  options?: { enabled?: boolean }
) {
  return useQuery({
    queryKey: taskKeys.list(params),
    queryFn: async () => {
      const response = await tasksService.list(params)
      return response.data
    },
    enabled: options?.enabled ?? true,
  })
}

export function useCreateTask() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: TaskPayload) =>
      tasksService.create(payload),
    onSuccess: () => {
      invalidateTaskRelated(queryClient)
    },
  })
}

export function useUpdateTask() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: TaskPayload }) =>
      tasksService.update(id, payload),
    onSuccess: () => {
      invalidateTaskRelated(queryClient)
    },
  })
}

export function useCreateSubtask() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      taskId,
      payload,
    }: {
      taskId: number
      payload: SubtaskPayload
    }) => tasksService.createSubtask(taskId, payload),
    onSuccess: () => {
      invalidateTaskRelated(queryClient)
    },
  })
}

export function useDeleteTask() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => tasksService.delete(id),
    onSuccess: () => {
      invalidateTaskRelated(queryClient)
    },
  })
}

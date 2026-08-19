import { apiInstance } from "@/api-config/instance"
import type {
  ApiResponse,
  PaginatedData,
  PaginationParams,
} from "@/api-config/types/common.types"

export interface TaskProject {
  id: number
  name: string
  totalPercentage: number
  status: string
  code?: string | null
}

export interface Subtask {
  id: number
  name: string
  tac: string
  completedPercentage: number
  status: string
  parentId?: number | null
  createdAt: string
  updatedAt: string
}

export interface Task {
  id: number
  name: string
  tac: string
  completedPercentage: number
  status: string
  projectId: number
  project: TaskProject
  subtasks?: Subtask[]
  createdAt: string
  updatedAt: string
}

export interface TaskPayload {
  name: string
  tac: string
  projectId: number
  completedPercentage: number
  status: string
}

export interface SubtaskPayload {
  name: string
  tac: string
  completedPercentage: number
  status: string
}

export interface TaskListParams extends PaginationParams {
  name?: string
  tac?: string
  projectId?: string | number
  status?: string
}

type RawSubtask = Partial<Subtask> & {
  subTaskId?: number
  taskId?: number | null
  parentId?: number | null
  parentTaskId?: number | null
}

type RawTask = Omit<Task, "subtasks"> & {
  subtasks?: RawSubtask[] | null
  subTasks?: RawSubtask[] | null
  taskId?: number | null
  parentId?: number | null
  parentTaskId?: number | null
}

function normalizeSubtask(item: RawSubtask): Subtask {
  return {
    id: item.id ?? item.subTaskId ?? 0,
    name: item.name ?? "",
    tac: item.tac ?? "",
    completedPercentage: item.completedPercentage ?? 0,
    status: item.status ?? "OPEN",
    parentId: item.parentId ?? item.parentTaskId ?? item.taskId ?? null,
    createdAt: item.createdAt ?? "",
    updatedAt: item.updatedAt ?? "",
  }
}

type NormalizedTask = Task & {
  parentTaskId?: number | null
}

function normalizeTask(task: RawTask): NormalizedTask {
  const subtasks = task.subtasks ?? task.subTasks ?? []

  return {
    ...task,
    parentTaskId: task.parentId ?? task.parentTaskId ?? task.taskId ?? null,
    subtasks: subtasks.map(normalizeSubtask),
  }
}

function mergeSubtasks(...groups: Subtask[][]): Subtask[] {
  const byId = new Map<number, Subtask>()

  for (const group of groups) {
    for (const subtask of group) {
      if (subtask.id > 0) {
        byId.set(subtask.id, subtask)
      }
    }
  }

  return [...byId.values()]
}

function foldSubtasks(tasks: NormalizedTask[]): Task[] {
  const topLevelTasks = new Map<number, Task>()
  const orderedTopLevelIds: number[] = []
  const deferredSubtasks: Array<{ parentTaskId: number; subtask: Subtask }> = []

  for (const task of tasks) {
    const { parentTaskId, subtasks, ...taskFields } = task

    if (parentTaskId) {
      deferredSubtasks.push({
        parentTaskId,
        subtask: normalizeSubtask({
          ...taskFields,
          parentId: parentTaskId,
        }),
      })
      continue
    }

    topLevelTasks.set(task.id, {
      ...taskFields,
      subtasks: mergeSubtasks(subtasks ?? []),
    })
    orderedTopLevelIds.push(task.id)
  }

  for (const { parentTaskId, subtask } of deferredSubtasks) {
    const parent = topLevelTasks.get(parentTaskId)
    if (!parent) continue
    parent.subtasks = mergeSubtasks(parent.subtasks ?? [], [subtask])
  }

  return orderedTopLevelIds
    .map((id) => topLevelTasks.get(id))
    .filter((task): task is Task => task != null)
}

function normalizeListData(
  payload: PaginatedData<RawTask> | RawTask[]
): PaginatedData<Task> {
  if (Array.isArray(payload)) {
    const tasks = foldSubtasks(payload.map(normalizeTask))
    return {
      data: tasks,
      meta: {
        totalCount: tasks.length,
        totalPages: 1,
        currentPage: 1,
        perPage: tasks.length,
        prevPage: null,
        nextPage: null,
        hasPrevPage: false,
        hasNextPage: false,
      },
    }
  }

  const tasks = foldSubtasks(payload.data.map(normalizeTask))

  return {
    ...payload,
    data: tasks,
    meta: {
      ...payload.meta,
      totalCount: tasks.length,
    },
  }
}

export const tasksService = {
  list: async (params?: TaskListParams) => {
    const { data } = await apiInstance.get<
      ApiResponse<PaginatedData<Task> | Task[]>
    >("/tasks", { params })

    return {
      ...data,
      data: normalizeListData(data.data),
    }
  },

  create: async (payload: TaskPayload) => {
    const { data } = await apiInstance.post<ApiResponse<Task>>(
      "/tasks",
      payload
    )
    return {
      ...data,
      data: normalizeTask(data.data as RawTask),
    }
  },

  update: async (id: number, payload: TaskPayload) => {
    const { data } = await apiInstance.post<ApiResponse<Task>>(
      `/tasks/${id}`,
      payload
    )
    return {
      ...data,
      data: normalizeTask(data.data as RawTask),
    }
  },

  createSubtask: async (taskId: number, payload: SubtaskPayload) => {
    const { data } = await apiInstance.post<ApiResponse<Subtask>>(
      `/tasks/${taskId}/subtasks`,
      payload
    )
    return {
      ...data,
      data: normalizeSubtask(data.data),
    }
  },

  delete: async (id: number) => {
    const { data } = await apiInstance.delete<ApiResponse<null>>(
      `/tasks/${id}`
    )
    return data
  },
}

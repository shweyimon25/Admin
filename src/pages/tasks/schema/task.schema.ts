import { z } from "zod"
import { formatEnumLabel } from "@/pages/projects/schema/project.constants"
import type { Task } from "@/api-config/types"
import { parseDate, toDateInputValue, formatDate } from "@/lib/format-date"

export const TASK_STATUS = [
  "OPEN",
  "ON_TRACK",
  "INDICATION_OF_DELAY",
  "DELAYED",
  "COMPLETED",
] as const

export type TaskStatus = (typeof TASK_STATUS)[number]

export const TASK_STATUS_OPTIONS = TASK_STATUS.map((value) => ({
  label: formatEnumLabel(value),
  value,
}))

export const TASK_PERCENTAGE_BY_STATUS: Record<
  TaskStatus,
  { min: number; max: number }
> = {
  OPEN: { min: 0, max: 20 },
  ON_TRACK: { min: 20, max: 40 },
  INDICATION_OF_DELAY: { min: 40, max: 60 },
  DELAYED: { min: 60, max: 80 },
  COMPLETED: { min: 80, max: 100 },
}

export function getTaskPercentageRange(status: string) {
  const normalized = status.trim().toUpperCase() as TaskStatus
  return (
    TASK_PERCENTAGE_BY_STATUS[normalized] ?? {
      min: 0,
      max: 100,
    }
  )
}

export function clampPercentageToStatus(status: string, percentage: number) {
  const { min, max } = getTaskPercentageRange(status)
  // Keep the field empty when the user hasn't entered a value yet.
  if (!Number.isFinite(percentage)) return Number.NaN
  return Math.min(max, Math.max(min, percentage))
}

export function getTaskStatusStyle(status: string) {
  switch (status.toUpperCase()) {
    case "OPEN":
      return "bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-600"
    case "ON_TRACK":
      return "bg-emerald-500/15 text-emerald-700 border-emerald-500/25 dark:text-emerald-400"
    case "INDICATION_OF_DELAY":
      return "bg-amber-400/20 text-amber-700 border-amber-400/30 dark:text-amber-400"
    case "DELAYED":
      return "bg-red-500/15 text-red-700 border-red-500/25 dark:text-red-400"
    case "COMPLETED":
      return "bg-sky-500/15 text-sky-700 border-sky-500/25 dark:text-sky-400"
    default:
      return "bg-muted text-muted-foreground border-border"
  }
}

export const taskSchema = z
  .object({
    name: z.string().min(1, "Task is required"),
    tac: z
      .string()
      .min(1, "TAC date is required")
      .refine((value) => parseDate(value) != null, {
        message: "Enter a valid TAC date",
      }),
    projectId: z.number().min(1, "Project is required"),
    completedPercentage: z
      .number({ message: "Completed % is required" })
      .refine((value) => !Number.isNaN(value), {
        message: "Completed % is required",
      })
      .min(0, "Minimum is 0%")
      .max(100, "Maximum is 100%"),
    status: z.enum(
      TASK_STATUS as unknown as [TaskStatus, ...TaskStatus[]],
      { message: "Status is required" }
    ),
  })
  .superRefine((values, ctx) => {
    if (Number.isNaN(values.completedPercentage)) return
    const { min, max } = getTaskPercentageRange(values.status)
    if (
      values.completedPercentage < min ||
      values.completedPercentage > max
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["completedPercentage"],
        message: `${formatEnumLabel(values.status)} allows ${min}%–${max}%`,
      })
    }
  })

export type TaskFormValues = z.infer<typeof taskSchema>

export const defaultTaskFormValues: TaskFormValues = {
  name: "",
  tac: "",
  projectId: 0,
  // Empty input on create; NaN displays as blank.
  completedPercentage: Number.NaN,
  status: "OPEN",
}

function parseTaskStatus(value: string): TaskFormValues["status"] {
  const normalized = value.trim().toUpperCase()
  return TASK_STATUS.includes(normalized as TaskStatus)
    ? (normalized as TaskFormValues["status"])
    : "OPEN"
}

export function taskToFormValues(task: Task): TaskFormValues {
  return {
    name: task.name,
    tac: toDateInputValue(task.tac),
    projectId: task.projectId,
    completedPercentage: task.completedPercentage,
    status: parseTaskStatus(task.status),
  }
}

export function formValuesToPayload(values: TaskFormValues) {
  return {
    name: values.name,
    tac: formatDate(values.tac),
    projectId: values.projectId,
    completedPercentage: values.completedPercentage,
    status: values.status,
  }
}

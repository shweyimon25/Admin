import { z } from "zod"
import { formatEnumLabel } from "@/pages/projects/schema/project.constants"
import type { Deliverable } from "@/api-config/types"
import { parseDate, toDateInputValue } from "@/lib/format-date"

export const DELIVERABLE_STATUS = [
  "OPEN",
  "ON_TRACK",
  "INDICATION_OF_DELAY",
  "DELAYED",
  "COMPLETED",
] as const

export type DeliverableStatus = (typeof DELIVERABLE_STATUS)[number]

export const DELIVERABLE_STATUS_OPTIONS = DELIVERABLE_STATUS.map((value) => ({
  label: formatEnumLabel(value),
  value,
}))

export function getDeliverableStatusStyle(status: string) {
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

export const deliverableSchema = z.object({
  deliverable: z.string().min(1, "Deliverable is required"),
  tac: z
    .string()
    .min(1, "TAC date is required")
    .refine((value) => parseDate(value) != null, {
      message: "Enter a valid TAC date",
    }),
  projectId: z.number().min(1, "Project is required"),
  completedPercentage: z
    .number()
    .min(0, "Minimum is 0%")
    .max(100, "Maximum is 100%"),
  status: z.enum(
    DELIVERABLE_STATUS as unknown as [DeliverableStatus, ...DeliverableStatus[]],
    { message: "Status is required" }
  ),
})

export type DeliverableFormValues = z.infer<typeof deliverableSchema>

export const defaultDeliverableFormValues: DeliverableFormValues = {
  deliverable: "",
  tac: "",
  projectId: 0,
  completedPercentage: 0,
  status: "ON_TRACK",
}

function parseDeliverableStatus(value: string): DeliverableFormValues["status"] {
  const normalized = value.trim().toUpperCase()
  return DELIVERABLE_STATUS.includes(normalized as DeliverableStatus)
    ? (normalized as DeliverableFormValues["status"])
    : "ON_TRACK"
}

export function deliverableToFormValues(
  deliverable: Deliverable
): DeliverableFormValues {
  return {
    deliverable: deliverable.deliverable,
    tac: toDateInputValue(deliverable.tac),
    projectId: deliverable.projectId,
    completedPercentage: deliverable.completedPercentage,
    status: parseDeliverableStatus(deliverable.status),
  }
}

export function formValuesToPayload(values: DeliverableFormValues) {
  return {
    deliverable: values.deliverable,
    tac: toDateInputValue(values.tac) || values.tac,
    projectId: values.projectId,
    completedPercentage: values.completedPercentage,
    status: values.status,
  }
}

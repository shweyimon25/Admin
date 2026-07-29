export const PROJECT_STATUS = [
  "OPEN",
  "ON_TRACK",
  "INDICATION_OF_DELAY",
  "DELAYED",
  "COMPLETED",
  "CLOSE",
] as const

export const PROJECT_STAGE = [
  "INITIATION",
  "PLANNING",
  "EXECUTION_AND_IMPLEMENTATION",
  "CLOSING_AND_DONE",
  "POST_IMPLEMENTATION",
] as const

export type ProjectStatus = (typeof PROJECT_STATUS)[number]
export type ProjectStage = (typeof PROJECT_STAGE)[number]

export function formatEnumLabel(value: string) {
  return value
    .split("_")
    .map((part) => part.charAt(0) + part.slice(1).toLowerCase())
    .join(" ")
}

export const STATUS_FILTER_OPTIONS = [
  { label: "All", value: "all" },
  ...PROJECT_STATUS.map((value) => ({
    label: formatEnumLabel(value),
    value,
  })),
]

export const STAGE_FILTER_OPTIONS = [
  { label: "All", value: "all" },
  ...PROJECT_STAGE.map((value) => ({
    label: formatEnumLabel(value),
    value,
  })),
]

export const STATUS_OPTIONS = PROJECT_STATUS.map((value) => ({
  label: formatEnumLabel(value),
  value,
}))

export const STAGE_OPTIONS = PROJECT_STAGE.map((value) => ({
  label: formatEnumLabel(value),
  value,
}))

export const EMPTY_PROJECT_FILTERS = {
  name: "",
  code: "",
  department: "",
  projectPhase: "",
  rag: "",
  risk: "",
  strategicAlignment: "",
  currentStatus: "",
  status: "all",
  stage: "all",
  ownerId: "all",
}

export type ProjectFilters = typeof EMPTY_PROJECT_FILTERS

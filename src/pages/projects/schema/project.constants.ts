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

export const PROJECT_RAG = ["RED", "AMBER", "GREEN"] as const

export type ProjectStatus = (typeof PROJECT_STATUS)[number]
export type ProjectStage = (typeof PROJECT_STAGE)[number]
export type ProjectRag = (typeof PROJECT_RAG)[number]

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

export const RAG_FILTER_OPTIONS = [
  { label: "All", value: "all" },
  ...PROJECT_RAG.map((value) => ({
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

export const RAG_OPTIONS = PROJECT_RAG.map((value) => ({
  label: formatEnumLabel(value),
  value,
}))

export const EMPTY_PROJECT_FILTERS = {
  name: "",
  code: "",
  department: "",
  projectPhase: "",
  rag: "all",
  risk: "",
  strategicAlignment: "",
  currentStatus: "",
  status: "all",
  stage: "all",
  ownerId: "all",
}

export type ProjectFilters = typeof EMPTY_PROJECT_FILTERS

export function parseProjectRag(
  value: string | null | undefined
): ProjectRag | "" {
  if (!value) return ""
  const normalized = value.trim().toUpperCase()
  return PROJECT_RAG.includes(normalized as ProjectRag)
    ? (normalized as ProjectRag)
    : ""
}

export function getProjectRagStyle(rag: string | null | undefined) {
  switch ((rag ?? "").toUpperCase()) {
    case "GREEN":
      return "bg-emerald-500/15 text-emerald-700 border-emerald-500/25 dark:text-emerald-400"
    case "AMBER":
      return "bg-amber-400/20 text-amber-700 border-amber-400/30 dark:text-amber-400"
    case "RED":
      return "bg-red-500/15 text-red-700 border-red-500/25 dark:text-red-400"
    default:
      return "bg-muted text-muted-foreground border-border"
  }
}

/** Badge / chip styles matching project status. */
export function getProjectStatusStyle(status: string) {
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
    case "CLOSE":
      return "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800/60 dark:text-slate-300 dark:border-slate-600"
    default:
      return "bg-muted text-muted-foreground border-border"
  }
}

/** Solid fill color for progress bars, aligned with status. */
export function getProjectStatusProgressClass(status: string) {
  switch (status.toUpperCase()) {
    case "OPEN":
      return "bg-slate-500 dark:bg-slate-400"
    case "ON_TRACK":
      return "bg-emerald-500"
    case "INDICATION_OF_DELAY":
      return "bg-amber-500"
    case "DELAYED":
      return "bg-red-500"
    case "COMPLETED":
      return "bg-sky-500"
    case "CLOSE":
      return "bg-slate-500 dark:bg-slate-400"
    default:
      return "bg-primary"
  }
}

/** Text color for progress percentage, aligned with status. */
export function getProjectStatusProgressTextClass(status: string) {
  switch (status.toUpperCase()) {
    case "OPEN":
      return "text-slate-600 dark:text-slate-300"
    case "ON_TRACK":
      return "text-emerald-700 dark:text-emerald-400"
    case "INDICATION_OF_DELAY":
      return "text-amber-700 dark:text-amber-400"
    case "DELAYED":
      return "text-red-700 dark:text-red-400"
    case "COMPLETED":
      return "text-sky-700 dark:text-sky-400"
    case "CLOSE":
      return "text-slate-700 dark:text-slate-300"
    default:
      return "text-foreground"
  }
}

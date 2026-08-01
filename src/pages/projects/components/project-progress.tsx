import { formatPercentage } from "@/lib/format-percentage"
import {
  getProjectStatusProgressClass,
  getProjectStatusProgressTextClass,
} from "@/pages/projects/schema/project.constants"
import { cn } from "@/lib/utils"

type ProjectProgressProps = {
  value: number
  status: string
  className?: string
  /** Compact inline bar for tables. */
  size?: "sm" | "md"
  showLabel?: boolean
}

export function ProjectProgress({
  value,
  status,
  className,
  size = "md",
  showLabel = true,
}: ProjectProgressProps) {
  const clamped = Math.min(Math.max(value, 0), 100)

  return (
    <div className={cn("min-w-0", className)}>
      {showLabel ? (
        <div className="mb-1.5 flex items-center justify-between gap-3">
          <span className="text-sm font-medium text-foreground">
            Project progress
          </span>
          <span
            className={cn(
              "text-sm font-semibold tabular-nums",
              getProjectStatusProgressTextClass(status)
            )}
          >
            {formatPercentage(clamped)}
          </span>
        </div>
      ) : null}
      <div className="flex min-w-[7rem] items-center gap-2">
        <div
          className={cn(
            "overflow-hidden rounded-full bg-muted",
            size === "sm" ? "h-1.5 flex-1" : "h-2 w-full"
          )}
        >
          <div
            className={cn(
              "h-full rounded-full transition-all duration-500 ease-out",
              getProjectStatusProgressClass(status)
            )}
            style={{ width: `${clamped}%` }}
          />
        </div>
        {!showLabel ? (
          <span
            className={cn(
              "shrink-0 text-xs font-medium tabular-nums",
              getProjectStatusProgressTextClass(status)
            )}
          >
            {formatPercentage(clamped)}
          </span>
        ) : null}
      </div>
    </div>
  )
}

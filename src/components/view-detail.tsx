import { cn } from "@/lib/utils"

export function ViewDetailGrid({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn("grid gap-4 sm:grid-cols-2", className)}>{children}</div>
  )
}

export function ViewDetailItem({
  label,
  value,
  fullWidth,
  className,
}: {
  label: React.ReactNode
  value?: React.ReactNode
  fullWidth?: boolean
  className?: string
}) {
  const isEmpty =
    value == null ||
    value === "" ||
    (typeof value === "string" && value.trim() === "")

  const isPlainLabel = typeof label === "string"

  return (
    <div className={cn(fullWidth && "sm:col-span-2", className)}>
      {isPlainLabel ? (
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          {label}
        </p>
      ) : (
        <div>{label}</div>
      )}
      <div className="mt-1 text-sm text-foreground break-words">
        {isEmpty ? (
          <span className="text-muted-foreground">—</span>
        ) : (
          value
        )}
      </div>
    </div>
  )
}

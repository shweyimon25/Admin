import { cn } from "@/lib/utils"

interface DataTableFilterPanelProps {
  children: React.ReactNode
  footer?: React.ReactNode
  className?: string
}

export function DataTableFilterPanel({
  children,
  footer,
  className,
}: DataTableFilterPanelProps) {
  return (
    <div
      className={cn(
        "rounded-xl border bg-card p-5 shadow-sm",
        className
      )}
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{children}</div>
      {footer && (
        <div className="mt-4 flex flex-wrap items-center justify-end gap-3 border-t pt-4">
          {footer}
        </div>
      )}
    </div>
  )
}

interface FilterFieldProps {
  label: string
  children: React.ReactNode
  className?: string
}

export function FilterField({ label, children, className }: FilterFieldProps) {
  return (
    <div className={cn("space-y-2", className)}>
      <label className="text-sm font-medium text-foreground">{label}</label>
      {children}
    </div>
  )
}

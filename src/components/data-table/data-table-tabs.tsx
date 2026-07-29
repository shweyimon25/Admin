import { cn } from "@/lib/utils"

export interface DataTableTab {
  label: string
  value: string
  count?: number
}

interface DataTableTabsProps {
  tabs: DataTableTab[]
  value: string
  onChange: (value: string) => void
  className?: string
}

export function DataTableTabs({
  tabs,
  value,
  onChange,
  className,
}: DataTableTabsProps) {
  return (
    <div className={cn("border-b", className)}>
      <nav className="-mb-px flex gap-6 overflow-x-auto">
        {tabs.map((tab) => {
          const isActive = tab.value === value
          return (
            <button
              key={tab.value}
              type="button"
              onClick={() => onChange(tab.value)}
              className={cn(
                "shrink-0 border-b-2 pb-3 text-sm font-medium transition-colors",
                isActive
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:border-muted-foreground/30 hover:text-foreground"
              )}
            >
              {tab.label}
              {tab.count !== undefined && (
                <span className="ml-1 text-muted-foreground">({tab.count})</span>
              )}
            </button>
          )
        })}
      </nav>
    </div>
  )
}

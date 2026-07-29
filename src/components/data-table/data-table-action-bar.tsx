import { Search, SlidersHorizontal, Download, Plus } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface DataTableActionBarProps {
  searchValue: string
  onSearchChange: (value: string) => void
  searchPlaceholder?: string
  showFilters?: boolean
  onToggleFilters?: () => void
  onExport?: () => void
  onAdd?: () => void
  addLabel?: string
  className?: string
}

export function DataTableActionBar({
  searchValue,
  onSearchChange,
  searchPlaceholder = "Search...",
  showFilters = false,
  onToggleFilters,
  onExport,
  onAdd,
  addLabel = "Add New",
  className,
}: DataTableActionBarProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-3 lg:flex-row lg:items-center",
        className
      )}
    >
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder={searchPlaceholder}
          className="h-10 bg-background pl-9"
          value={searchValue}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {onToggleFilters && (
          <Button
            variant="outline"
            className={cn("h-10 gap-2", showFilters && "border-primary text-primary")}
            onClick={onToggleFilters}
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filter
          </Button>
        )}
        {onExport && (
          <Button variant="outline" className="h-10 gap-2" onClick={onExport}>
            <Download className="h-4 w-4" />
            Export
          </Button>
        )}
        {onAdd && (
          <Button className="h-10 gap-2" onClick={onAdd}>
            <Plus className="h-4 w-4" />
            {addLabel}
          </Button>
        )}
      </div>
    </div>
  )
}

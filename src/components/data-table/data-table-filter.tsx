import { ChevronDown, ListFilter } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"

export interface FilterOption {
  label: string
  value: string
}

interface DataTableFilterProps {
  title: string
  value: string
  options: FilterOption[]
  onChange: (value: string) => void
  icon?: React.ReactNode
  className?: string
}

export function DataTableFilter({
  title,
  value,
  options,
  onChange,
  icon,
  className,
}: DataTableFilterProps) {
  const selected = options.find((option) => option.value === value)
  const isFiltered = value !== "" && value !== "all"

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            "h-10 gap-2 border-dashed bg-background",
            isFiltered && "border-primary/40 bg-primary/5 text-primary",
            className
          )}
        >
          {icon ?? <ListFilter className="h-4 w-4" />}
          {title}
          {isFiltered && selected && (
            <>
              <span className="mx-0.5 h-4 w-px bg-border" />
              <span className="font-normal">{selected.label}</span>
            </>
          )}
          <ChevronDown className="h-4 w-4 opacity-50" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuLabel>{title}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuRadioGroup value={value} onValueChange={onChange}>
          {options.map((option) => (
            <DropdownMenuRadioItem key={option.value} value={option.value}>
              {option.label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

import { ChevronDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"

export interface CheckboxFilterOption {
  label: string
  value: string
}

interface DataTableCheckboxFilterProps {
  label: string
  value: string
  options: CheckboxFilterOption[]
  onChange: (value: string) => void
  placeholder?: string
  className?: string
}

export function DataTableCheckboxFilter({
  label,
  value,
  options,
  onChange,
  placeholder = "Select...",
  className,
}: DataTableCheckboxFilterProps) {
  const selected = options.find((option) => option.value === value)
  const displayValue = selected?.label ?? placeholder

  const handleSelect = (optionValue: string) => {
    onChange(optionValue === value ? "all" : optionValue)
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            "h-10 w-full justify-between bg-background font-normal",
            className
          )}
        >
          <span className={cn(!selected && "text-muted-foreground")}>
            {displayValue}
          </span>
          <ChevronDown className="h-4 w-4 opacity-50" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-56 p-2">
        <p className="mb-2 px-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          {label}
        </p>
        <div className="space-y-1">
          {options.map((option) => (
            <label
              key={option.value}
              className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-2 text-sm hover:bg-accent"
            >
              <Checkbox
                checked={value === option.value}
                onCheckedChange={() => handleSelect(option.value)}
              />
              {option.label}
            </label>
          ))}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

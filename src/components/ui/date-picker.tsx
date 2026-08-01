import * as React from "react"
import { CalendarIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { formatDate, parseDate, toDateInputValue } from "@/lib/format-date"
import { cn } from "@/lib/utils"

type DatePickerProps = {
  id?: string
  value?: string
  onChange: (value: string) => void
  onBlur?: () => void
  placeholder?: string
  disabled?: boolean
  className?: string
}

const currentYear = new Date().getFullYear()
const START_MONTH = new Date(currentYear - 20, 0)
const END_MONTH = new Date(currentYear + 20, 11)

export function DatePicker({
  id,
  value,
  onChange,
  onBlur,
  placeholder = "Pick a date",
  disabled,
  className,
}: DatePickerProps) {
  const [open, setOpen] = React.useState(false)
  const selected = parseDate(value) ?? undefined
  const [month, setMonth] = React.useState<Date>(
    selected ?? new Date()
  )

  React.useEffect(() => {
    if (selected) setMonth(selected)
  }, [selected])

  return (
    <Popover open={open} onOpenChange={setOpen} modal>
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          disabled={disabled}
          onBlur={onBlur}
          className={cn(
            "w-full justify-start text-left font-normal",
            !selected && "text-muted-foreground",
            className
          )}
        >
          <CalendarIcon className="h-4 w-4 opacity-70" />
          {selected ? formatDate(selected) : <span>{placeholder}</span>}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-auto overflow-visible p-0"
        align="start"
        onOpenAutoFocus={(event) => event.preventDefault()}
        onCloseAutoFocus={(event) => event.preventDefault()}
        onPointerDownOutside={(event) => {
          // Keep open when interacting with native month/year selects.
          const target = event.target as HTMLElement | null
          if (target?.closest?.(".rdp-dropdown_root, select")) {
            event.preventDefault()
          }
        }}
      >
        <Calendar
          mode="single"
          month={month}
          onMonthChange={setMonth}
          selected={selected}
          onSelect={(date) => {
            onChange(date ? toDateInputValue(date) : "")
            setOpen(false)
          }}
          captionLayout="dropdown"
          startMonth={START_MONTH}
          endMonth={END_MONTH}
          navLayout="around"
          autoFocus
        />
      </PopoverContent>
    </Popover>
  )
}

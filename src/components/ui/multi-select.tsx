import * as React from "react"
import { Check, ChevronsUpDown, User, X } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { cn } from "@/lib/utils"

export type MultiSelectOption = {
  value: string
  label: string
  description?: string
  /** Optional image URL for the profile avatar. */
  imageUrl?: string
  /** Initials shown when no image is available. Defaults from label. */
  initials?: string
  /** Optional custom leading icon instead of avatar initials. */
  icon?: React.ReactNode
}

type MultiSelectProps = {
  options: MultiSelectOption[]
  value: string[]
  onChange: (value: string[]) => void
  placeholder?: string
  searchPlaceholder?: string
  emptyText?: string
  disabled?: boolean
  className?: string
  /** Show a profile icon next to the placeholder when nothing is selected. */
  showProfileIcon?: boolean
}

function getInitials(label: string) {
  const parts = label.trim().split(/\s+/).filter(Boolean)
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
  }
  return label.slice(0, 2).toUpperCase()
}

function OptionAvatar({
  option,
  className,
  textClassName,
}: {
  option: MultiSelectOption
  className?: string
  textClassName?: string
}) {
  const initials = option.initials ?? getInitials(option.label)

  return (
    <Avatar className={cn("shrink-0", className)}>
      {option.imageUrl ? (
        <AvatarImage src={option.imageUrl} alt={option.label} />
      ) : null}
      <AvatarFallback
        className={cn("bg-primary/15 text-primary font-medium", textClassName)}
      >
        {initials}
      </AvatarFallback>
    </Avatar>
  )
}

function OptionLeading({
  option,
  className,
  textClassName,
}: {
  option: MultiSelectOption
  className?: string
  textClassName?: string
}) {
  if (option.icon) {
    return (
      <div
        className={cn(
          "flex shrink-0 items-center justify-center rounded-md border bg-muted/40 text-foreground",
          className
        )}
      >
        {option.icon}
      </div>
    )
  }

  return (
    <OptionAvatar
      option={option}
      className={className}
      textClassName={textClassName}
    />
  )
}

export function MultiSelect({
  options,
  value,
  onChange,
  placeholder = "Select options...",
  searchPlaceholder = "Search...",
  emptyText = "No options found.",
  disabled,
  className,
  showProfileIcon = false,
}: MultiSelectProps) {
  const [open, setOpen] = React.useState(false)
  const [search, setSearch] = React.useState("")

  const selectedOptions = options.filter((option) =>
    value.includes(option.value)
  )

  const filteredOptions = options.filter((option) => {
    const query = search.trim().toLowerCase()
    if (!query) return true
    return (
      option.label.toLowerCase().includes(query) ||
      option.description?.toLowerCase().includes(query)
    )
  })

  const toggleValue = (optionValue: string) => {
    onChange(
      value.includes(optionValue)
        ? value.filter((item) => item !== optionValue)
        : [...value, optionValue]
    )
  }

  const removeValue = (optionValue: string, event: React.MouseEvent) => {
    event.preventDefault()
    event.stopPropagation()
    onChange(value.filter((item) => item !== optionValue))
  }

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (!next) setSearch("")
      }}
      modal
    >
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={open}
          disabled={disabled}
          className={cn(
            "h-auto min-h-10 w-full justify-between px-3 py-2 font-normal",
            className
          )}
        >
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
            {selectedOptions.length > 0 ? (
              selectedOptions.map((option) => (
                <Badge
                  key={option.value}
                  variant="secondary"
                  className="gap-1.5 rounded-md py-0.5 pl-1 pr-1.5 font-normal"
                >
                  <OptionLeading
                    option={option}
                    className="h-5 w-5"
                    textClassName="text-[9px]"
                  />
                  <span className="max-w-[160px] truncate">{option.label}</span>
                  <span
                    role="button"
                    tabIndex={0}
                    aria-label={`Remove ${option.label}`}
                    className="rounded-sm opacity-70 hover:opacity-100"
                    onClick={(event) => removeValue(option.value, event)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault()
                        removeValue(
                          option.value,
                          event as unknown as React.MouseEvent
                        )
                      }
                    }}
                  >
                    <X className="h-3 w-3" />
                  </span>
                </Badge>
              ))
            ) : (
              <span className="flex items-center gap-2 text-muted-foreground">
                {showProfileIcon ? <User className="h-4 w-4 shrink-0" /> : null}
                {placeholder}
              </span>
            )}
          </div>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-[var(--radix-popover-trigger-width)] p-0"
        align="start"
        onOpenAutoFocus={(event) => event.preventDefault()}
      >
        <div className="border-b p-2">
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={searchPlaceholder}
            className="h-9"
          />
        </div>
        <div className="max-h-56 overflow-y-auto p-1">
          {filteredOptions.length === 0 ? (
            <p className="px-2 py-6 text-center text-sm text-muted-foreground">
              {emptyText}
            </p>
          ) : (
            filteredOptions.map((option) => {
              const selected = value.includes(option.value)
              return (
                <button
                  key={option.value}
                  type="button"
                  className={cn(
                    "flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm hover:bg-accent hover:text-accent-foreground",
                    selected && "bg-accent/60"
                  )}
                  onClick={() => toggleValue(option.value)}
                >
                  <Check
                    className={cn(
                      "h-4 w-4 shrink-0",
                      selected ? "opacity-100" : "opacity-0"
                    )}
                  />
                  <OptionLeading
                    option={option}
                    className="h-8 w-8"
                    textClassName="text-xs"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">
                      {option.label}
                    </span>
                    {option.description ? (
                      <span className="block truncate text-xs text-muted-foreground">
                        {option.description}
                      </span>
                    ) : null}
                  </span>
                </button>
              )
            })
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}

import { useEffect, useMemo, useState } from "react"
import { createPortal } from "react-dom"
import { Check, ChevronRight, X } from "lucide-react"
import type { StrategicAlignment } from "@/api-config/types"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { StrategicAlignmentIcon } from "@/pages/strategic-alignments/constants/strategic-alignment-icons"
import { cn } from "@/lib/utils"

interface StrategicAlignmentPickerProps {
  id?: string
  value: number[]
  onChange: (ids: number[]) => void
  options: StrategicAlignment[]
  isLoading?: boolean
  disabled?: boolean
  error?: boolean
}

export function StrategicAlignmentPicker({
  id,
  value,
  onChange,
  options,
  isLoading = false,
  disabled = false,
  error = false,
}: StrategicAlignmentPickerProps) {
  const [modalOpen, setModalOpen] = useState(false)
  const [draftIds, setDraftIds] = useState<number[]>(value)

  useEffect(() => {
    if (modalOpen) {
      setDraftIds(value)
    }
  }, [modalOpen, value])

  const selectedItems = useMemo(
    () => options.filter((item) => value.includes(item.id)),
    [options, value]
  )

  const toggleDraftId = (id: number) => {
    setDraftIds((current) =>
      current.includes(id)
        ? current.filter((itemId) => itemId !== id)
        : [...current, id]
    )
  }

  const handleApply = () => {
    onChange(draftIds)
    setModalOpen(false)
  }

  const placeholder = isLoading
    ? "Loading strategic alignments..."
    : "Select strategic alignment objectives"

  const modal =
    modalOpen && typeof document !== "undefined"
      ? createPortal(
          <>
            <div
              className="fixed inset-0 z-[300] bg-black/50 backdrop-blur-[1px]"
              onClick={() => setModalOpen(false)}
              aria-hidden
            />
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="strategic-alignment-picker-title"
              className="fixed left-1/2 top-1/2 z-[301] flex w-[calc(100%-2rem)] max-w-3xl max-h-[calc(100dvh-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-xl border bg-background shadow-2xl"
            >
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="absolute right-3 top-3 z-10 h-8 w-8 text-muted-foreground"
                onClick={() => setModalOpen(false)}
                aria-label="Close strategic alignment picker"
              >
                <X className="h-4 w-4" />
              </Button>

              <div className="overflow-y-auto p-6">
                <div className="mb-5 pr-8">
                  <h2
                    id="strategic-alignment-picker-title"
                    className="text-lg font-semibold leading-none tracking-tight"
                  >
                    Select Strategic Alignment Objectives
                  </h2>
                  <p className="mt-1.5 text-sm text-muted-foreground">
                    Select the pillars that align with your project goals.
                  </p>
                </div>

                {isLoading ? (
                  <p className="py-8 text-center text-sm text-muted-foreground">
                    Loading strategic alignments...
                  </p>
                ) : options.length === 0 ? (
                  <p className="py-8 text-center text-sm text-muted-foreground">
                    No strategic alignments available.
                  </p>
                ) : (
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {options.map((item) => {
                      const isSelected = draftIds.includes(item.id)

                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => toggleDraftId(item.id)}
                          className={cn(
                            "relative flex min-h-[132px] flex-col rounded-lg border bg-card p-4 text-left transition-colors",
                            isSelected
                              ? "border-primary ring-1 ring-primary/30"
                              : "border-border hover:border-primary/40 hover:bg-accent/40"
                          )}
                        >
                          <div className="mb-3 flex items-start justify-between gap-2">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border bg-muted/50 text-foreground">
                              <StrategicAlignmentIcon
                                slug={item.icon}
                                className="h-4 w-4"
                              />
                            </div>
                            <span
                              className={cn(
                                "flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors",
                                isSelected
                                  ? "border-primary bg-primary text-primary-foreground"
                                  : "border-input bg-background"
                              )}
                              aria-hidden
                            >
                              {isSelected ? (
                                <Check className="h-3.5 w-3.5" />
                              ) : null}
                            </span>
                          </div>

                          <p className="text-sm font-semibold text-foreground">
                            {item.name}
                          </p>
                          <p className="mt-1 line-clamp-3 text-xs leading-relaxed text-muted-foreground">
                            {item.description || "No description provided."}
                          </p>
                        </button>
                      )
                    })}
                  </div>
                )}

                <div className="mt-6 flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setModalOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="button" onClick={handleApply}>
                    Apply Selection
                  </Button>
                </div>
              </div>
            </div>
          </>,
          document.body
        )
      : null

  return (
    <div className="space-y-2">
      <Label htmlFor={id}>Strategic Alignment</Label>

      <button
        id={id}
        type="button"
        disabled={disabled || isLoading}
        onClick={() => setModalOpen(true)}
        className={cn(
          "flex w-full items-center justify-between gap-3 rounded-md border bg-background px-3 py-2.5 text-left transition-colors hover:bg-accent/40 disabled:cursor-not-allowed disabled:opacity-60",
          error && "border-danger"
        )}
      >
        <div className="min-w-0 flex-1">
          {selectedItems.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {selectedItems.map((item) => (
                <span
                  key={item.id}
                  className="inline-flex items-center gap-1.5 rounded-md border bg-muted/40 px-2 py-1 text-xs font-medium text-foreground"
                >
                  <StrategicAlignmentIcon
                    slug={item.icon}
                    className="h-3.5 w-3.5"
                  />
                  {item.name}
                </span>
              ))}
            </div>
          ) : (
            <span className="text-sm text-muted-foreground">{placeholder}</span>
          )}
        </div>
        <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
      </button>

      {modal}
    </div>
  )
}

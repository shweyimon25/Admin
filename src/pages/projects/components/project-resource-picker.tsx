import { useEffect, useState } from "react"
import { createPortal } from "react-dom"
import { ChevronRight, X } from "lucide-react"
import type { ProjectResource } from "@/api-config/types"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { ProjectResourceIcon } from "@/pages/project-resources/constants/project-resource-icons"
import { cn } from "@/lib/utils"

interface ProjectResourcePickerProps {
  id?: string
  value: number[]
  onChange: (ids: number[]) => void
  options: ProjectResource[]
  isLoading?: boolean
  disabled?: boolean
  error?: boolean
}

export function ProjectResourcePicker({
  id,
  value,
  onChange,
  options,
  isLoading = false,
  disabled = false,
  error = false,
}: ProjectResourcePickerProps) {
  const [modalOpen, setModalOpen] = useState(false)
  const [draftIds, setDraftIds] = useState<number[]>(value)

  useEffect(() => {
    if (modalOpen) {
      setDraftIds(value)
    }
  }, [modalOpen, value])

  const selectedItems = options.filter((item) => value.includes(item.id))

  const toggleDraftId = (resourceId: number, enabled: boolean) => {
    setDraftIds((current) =>
      enabled
        ? current.includes(resourceId)
          ? current
          : [...current, resourceId]
        : current.filter((id) => id !== resourceId)
    )
  }

  const handleApply = () => {
    onChange(draftIds)
    setModalOpen(false)
  }

  const placeholder = isLoading
    ? "Loading project resources..."
    : "Assign project resources"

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
              aria-labelledby="project-resource-picker-title"
              className="fixed left-1/2 top-1/2 z-[301] flex w-[calc(100%-2rem)] max-w-2xl max-h-[calc(100dvh-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-xl border bg-background shadow-2xl"
            >
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="absolute right-3 top-3 z-10 h-8 w-8 text-muted-foreground"
                onClick={() => setModalOpen(false)}
                aria-label="Close project resource picker"
              >
                <X className="h-4 w-4" />
              </Button>

              <div className="overflow-y-auto p-6">
                <div className="mb-5 pr-8">
                  <h2
                    id="project-resource-picker-title"
                    className="text-lg font-semibold leading-none tracking-tight"
                  >
                    Assign Project Resources
                  </h2>
                  <p className="mt-1.5 text-sm text-muted-foreground">
                    Select the required departments and roles for this initiative.
                  </p>
                </div>

                {isLoading ? (
                  <p className="py-8 text-center text-sm text-muted-foreground">
                    Loading project resources...
                  </p>
                ) : options.length === 0 ? (
                  <p className="py-8 text-center text-sm text-muted-foreground">
                    No project resources available.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {options.map((item) => {
                      const isSelected = draftIds.includes(item.id)

                      return (
                        <div
                          key={item.id}
                          className={cn(
                            "flex items-center justify-between gap-4 rounded-lg border px-4 py-3",
                            isSelected && "border-primary/40 bg-primary/5"
                          )}
                        >
                          <div className="flex min-w-0 items-start gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border bg-muted/40">
                              <ProjectResourceIcon
                                slug={item.icon}
                                className="h-4 w-4"
                              />
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-foreground">
                                {item.name}
                              </p>
                              <p className="mt-0.5 text-xs text-muted-foreground">
                                {item.roles || "No roles defined"}
                              </p>
                            </div>
                          </div>
                          <Switch
                            checked={isSelected}
                            onCheckedChange={(checked) =>
                              toggleDraftId(item.id, checked)
                            }
                            aria-label={`Toggle ${item.name}`}
                          />
                        </div>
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
      <Label htmlFor={id}>Project Resources</Label>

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
                  <ProjectResourceIcon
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

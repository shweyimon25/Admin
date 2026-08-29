import { useState } from "react"
import { createPortal } from "react-dom"
import { X } from "lucide-react"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import {
  PROJECT_RESOURCE_ICONS,
  ProjectResourceIcon,
  getProjectResourceIcon,
} from "../constants/project-resource-icons"
import { cn } from "@/lib/utils"

interface ProjectResourceIconPickerProps {
  id?: string
  value: string
  onChange: (slug: string) => void
  error?: string
}

export function ProjectResourceIconPicker({
  id,
  value,
  onChange,
  error,
}: ProjectResourceIconPickerProps) {
  const [modalOpen, setModalOpen] = useState(false)
  const selected = getProjectResourceIcon(value)

  const handleSelect = (slug: string) => {
    onChange(slug)
    setModalOpen(false)
  }

  const iconModal =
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
              aria-labelledby="choose-icon-title"
              className="fixed left-1/2 top-1/2 z-[301] flex w-[calc(100%-2rem)] max-w-md max-h-[calc(100dvh-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-xl border bg-background shadow-2xl"
            >
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="absolute right-3 top-3 z-10 h-8 w-8 text-muted-foreground"
                onClick={() => setModalOpen(false)}
                aria-label="Close icon picker"
              >
                <X className="h-4 w-4" />
              </Button>

              <div className="overflow-y-auto p-6">
                <div className="mb-4 pr-8">
                  <h2
                    id="choose-icon-title"
                    className="text-lg font-semibold leading-none tracking-tight"
                  >
                    Choose Icon
                  </h2>
                  <p className="mt-1.5 text-sm text-muted-foreground">
                    Select an icon for this project resource.
                  </p>
                </div>

                <div
                  role="radiogroup"
                  aria-label="Project resource icon"
                  className="grid grid-cols-5 gap-2"
                >
                  {PROJECT_RESOURCE_ICONS.map(({ slug, label, Icon }) => {
                    const isSelected = value === slug

                    return (
                      <button
                        key={slug}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        title={label}
                        onClick={() => handleSelect(slug)}
                        className={cn(
                          "flex aspect-square flex-col items-center justify-center gap-1 rounded-md border p-2 transition-colors",
                          isSelected
                            ? "border-primary bg-primary/10 text-primary"
                            : "border-transparent text-muted-foreground hover:border-border hover:bg-accent hover:text-accent-foreground"
                        )}
                      >
                        <Icon className="h-5 w-5 shrink-0" />
                        <span className="sr-only">{label}</span>
                      </button>
                    )
                  })}
                </div>

                <div className="mt-6 flex justify-end">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setModalOpen(false)}
                  >
                    Cancel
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
      <Label htmlFor={id}>Icon</Label>

      <button
        id={id}
        type="button"
        onClick={() => setModalOpen(true)}
        className={cn(
          "flex w-full items-center gap-3 rounded-md border bg-background px-3 py-2.5 text-left transition-colors hover:bg-accent hover:text-accent-foreground",
          error && "border-danger"
        )}
      >
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border bg-muted/40 text-foreground">
          <ProjectResourceIcon slug={value} className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-foreground">
            {selected?.label ?? "Select icon"}
          </p>
          <p className="text-xs text-muted-foreground">Click to choose another icon</p>
        </div>
      </button>

      {error ? <p className="text-sm text-danger">{error}</p> : null}

      {iconModal}
    </div>
  )
}

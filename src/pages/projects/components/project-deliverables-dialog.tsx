import { useEffect, useState } from "react"
import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Check, Loader2, Pencil, Plus, X } from "lucide-react"
import type { Deliverable, Project } from "@/api-config/types"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { DatePicker } from "@/components/ui/date-picker"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  useCreateDeliverable,
  useDeliverables,
  useUpdateDeliverable,
} from "@/api-config/queries/deliverables.queries"
import { useToast } from "@/components/ui/toast"
import { formatEnumLabel } from "@/pages/projects/schema/project.constants"
import {
  DELIVERABLE_STATUS_OPTIONS,
  deliverableSchema,
  deliverableToFormValues,
  formValuesToPayload,
  getDeliverableStatusStyle,
  type DeliverableFormValues,
} from "@/pages/deliverables/schema/deliverable.schema"
import { formatDate } from "@/lib/format-date"
import { formatPercentage } from "@/lib/format-percentage"
import { usePermissions } from "@/hooks/use-permissions"
import { cn } from "@/lib/utils"

interface ProjectDeliverablesDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  project: Project | null
}

type FormMode = "closed" | "create" | "edit"

function getDefaultValues(projectId: number): DeliverableFormValues {
  return {
    deliverable: "",
    tac: "",
    projectId,
    completedPercentage: 0,
    status: "ON_TRACK",
  }
}

export function ProjectDeliverablesDialog({
  open,
  onOpenChange,
  project,
}: ProjectDeliverablesDialogProps) {
  const toast = useToast()
  const { canEditProject } = usePermissions()
  const canManageDeliverables = project ? canEditProject(project) : false
  const [formMode, setFormMode] = useState<FormMode>("closed")
  const [editingDeliverable, setEditingDeliverable] =
    useState<Deliverable | null>(null)

  const { data, isLoading, isError, error } = useDeliverables(
    project ? { projectId: project.id } : {},
    { enabled: open && !!project }
  )

  const {
    mutate: createDeliverable,
    isPending: isCreating,
  } = useCreateDeliverable()

  const {
    mutate: updateDeliverable,
    isPending: isUpdating,
  } = useUpdateDeliverable()

  const isPending = isCreating || isUpdating

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<DeliverableFormValues>({
    resolver: zodResolver(deliverableSchema),
    defaultValues: getDefaultValues(project?.id ?? 0),
  })

  useEffect(() => {
    if (!open) {
      setFormMode("closed")
      setEditingDeliverable(null)
      return
    }

    if (project) {
      reset(getDefaultValues(project.id))
    }
  }, [open, project, reset])

  const deliverables = Array.isArray(data) ? data : (data?.data ?? [])
  const projectProgress =
    deliverables[0]?.project?.totalPercentage ?? project?.totalPercentage ?? 0

  const closeForm = () => {
    setFormMode("closed")
    setEditingDeliverable(null)
    if (project) {
      reset(getDefaultValues(project.id))
    }
  }

  const openCreateForm = () => {
    if (!project || !canManageDeliverables) return
    setEditingDeliverable(null)
    reset(getDefaultValues(project.id))
    setFormMode("create")
  }

  const openEditForm = (deliverable: Deliverable) => {
    if (!project || !canManageDeliverables) return
    setEditingDeliverable(deliverable)
    reset(deliverableToFormValues(deliverable))
    setFormMode("edit")
  }

  const onSubmit = (values: DeliverableFormValues) => {
    if (!project) return

    const payload = formValuesToPayload({ ...values, projectId: project.id })

    if (formMode === "edit" && editingDeliverable) {
      updateDeliverable(
        { id: editingDeliverable.id, payload },
        {
          onSuccess: () => {
            toast.success({
              title: "Deliverable updated",
              description: `"${values.deliverable}" has been saved.`,
            })
            closeForm()
          },
        }
      )
      return
    }

    createDeliverable(payload, {
      onSuccess: () => {
        toast.success({
          title: "Deliverable created",
          description: `"${values.deliverable}" has been added.`,
        })
        closeForm()
      },
    })
  }

  const isFormOpen = formMode !== "closed"

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) {
          setFormMode("closed")
          setEditingDeliverable(null)
        }
        onOpenChange(next)
      }}
    >
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>Deliverables</DialogTitle>
          <DialogDescription>
            Deliverables for{" "}
            <span className="font-medium text-foreground">{project?.name}</span>
            {project?.code ? ` (${project.code})` : ""}.
          </DialogDescription>
        </DialogHeader>

        {project && (
          <div className="mt-3 rounded-xl border bg-muted/40 px-4 py-3">
            <div className="mb-2 flex items-center justify-between gap-3">
              <p className="text-sm font-medium text-foreground">
                Project progress
              </p>
              <p className="text-sm font-semibold tabular-nums text-foreground">
                {formatPercentage(projectProgress)}
              </p>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-background">
              <div
                className="h-full rounded-full bg-primary transition-all duration-500 ease-out"
                style={{
                  width: `${Math.min(Math.max(projectProgress, 0), 100)}%`,
                }}
              />
            </div>
          </div>
        )}

        <div className="mt-3 space-y-4">
          {isLoading ? (
            <div className="flex h-40 items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : isError ? (
            <div className="rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-8 text-center">
              <p className="text-sm font-medium text-destructive">
                Failed to load deliverables
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {error instanceof Error
                  ? error.message
                  : "Something went wrong."}
              </p>
            </div>
          ) : deliverables.length > 0 ? (
            <div className="max-h-[50vh] overflow-auto rounded-xl border">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted hover:bg-muted">
                    <TableHead className="w-14">No</TableHead>
                    <TableHead>Deliverable</TableHead>
                    <TableHead>TAC</TableHead>
                    <TableHead>Completed</TableHead>
                    <TableHead>Status</TableHead>
                    {canManageDeliverables && <TableHead className="w-12" />}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {deliverables.map((item, index) => {
                    const isActive =
                      formMode === "edit" && editingDeliverable?.id === item.id

                    return (
                      <TableRow
                        key={item.id}
                        onClick={
                          canManageDeliverables
                            ? () => openEditForm(item)
                            : undefined
                        }
                        className={cn(
                          canManageDeliverables && "cursor-pointer transition-colors",
                          isActive && "bg-primary/5 hover:bg-primary/5"
                        )}
                      >
                        <TableCell className="font-medium">{index + 1}</TableCell>
                        <TableCell className="font-medium">
                          {item.deliverable}
                        </TableCell>
                        <TableCell className="text-muted-foreground whitespace-nowrap">
                          {formatDate(item.tac)}
                        </TableCell>
                        <TableCell className="tabular-nums">
                          {formatPercentage(item.completedPercentage)}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={cn(
                              "font-medium",
                            getDeliverableStatusStyle(item.status)
                            )}
                          >
                            {formatEnumLabel(item.status)}
                          </Badge>
                        </TableCell>
                        {canManageDeliverables && (
                          <TableCell>
                            <span
                              className={cn(
                                "inline-flex h-7 w-7 items-center justify-center rounded-md transition-colors",
                                isActive
                                  ? "bg-primary text-primary-foreground"
                                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
                              )}
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </span>
                          </TableCell>
                        )}
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>
          ) : null}

          {!isLoading && !isError && canManageDeliverables && (
            <div
              className={cn(
                "overflow-hidden rounded-xl border transition-all duration-300 ease-out",
                isFormOpen
                  ? "border-primary/30 bg-primary/[0.03] shadow-sm"
                  : "border-dashed border-border hover:border-primary/40 hover:bg-accent/40"
              )}
            >
              {!isFormOpen ? (
                <button
                  type="button"
                  onClick={openCreateForm}
                  className="flex w-full items-center justify-center gap-2 px-4 py-3.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <Plus className="h-4 w-4" />
                  </span>
                  Add new deliverable
                </button>
              ) : (
                <form
                  onSubmit={handleSubmit(onSubmit)}
                  className="animate-in fade-in-0 slide-in-from-top-2 space-y-4 p-4 duration-300"
                  noValidate
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-foreground">
                        {formMode === "edit"
                          ? "Edit deliverable"
                          : "New deliverable"}
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {formMode === "edit"
                          ? `Updating “${editingDeliverable?.deliverable}”`
                          : `Linked to ${project?.name}`}
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 shrink-0"
                      onClick={closeForm}
                      disabled={isPending}
                      aria-label="Close form"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-2 sm:col-span-2">
                      <Label htmlFor="project-deliverable-name">
                        Deliverable
                      </Label>
                      <Input
                        id="project-deliverable-name"
                        placeholder="UAT completion - final"
                        className={cn(
                          "bg-background",
                          errors.deliverable && "border-danger"
                        )}
                        autoFocus
                        {...register("deliverable")}
                      />
                      {errors.deliverable && (
                        <p className="text-sm text-danger">
                          {errors.deliverable.message}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2 sm:col-span-2">
                      <Label htmlFor="project-deliverable-tac">TAC</Label>
                      <Controller
                        name="tac"
                        control={control}
                        render={({ field }) => (
                          <DatePicker
                            id="project-deliverable-tac"
                            value={field.value}
                            onChange={field.onChange}
                            onBlur={field.onBlur}
                            placeholder="Select TAC date"
                            className={cn(
                              "bg-background",
                              errors.tac && "border-danger"
                            )}
                          />
                        )}
                      />
                      {errors.tac && (
                        <p className="text-sm text-danger">
                          {errors.tac.message}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="project-deliverable-percent">
                        Completed %
                      </Label>
                      <Input
                        id="project-deliverable-percent"
                        type="number"
                        min={0}
                        max={100}
                        placeholder="70"
                        className={cn(
                          "bg-background",
                          errors.completedPercentage && "border-danger"
                        )}
                        {...register("completedPercentage", {
                          valueAsNumber: true,
                        })}
                      />
                      {errors.completedPercentage && (
                        <p className="text-sm text-danger">
                          {errors.completedPercentage.message}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label>Status</Label>
                      <Controller
                        name="status"
                        control={control}
                        render={({ field }) => (
                          <Select
                            key={`status-${editingDeliverable?.id ?? "new"}-${field.value}`}
                            value={field.value}
                            onValueChange={field.onChange}
                          >
                            <SelectTrigger
                              className={cn(
                                "bg-background",
                                errors.status && "border-danger"
                              )}
                            >
                              <SelectValue placeholder="Select status" />
                            </SelectTrigger>
                            <SelectContent>
                              {DELIVERABLE_STATUS_OPTIONS.map((option) => (
                                <SelectItem
                                  key={option.value}
                                  value={option.value}
                                >
                                  {option.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        )}
                      />
                      {errors.status && (
                        <p className="text-sm text-danger">
                          {errors.status.message}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={closeForm}
                      disabled={isPending}
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      disabled={isPending}
                      className="gap-2"
                    >
                      {isPending ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          {formMode === "edit" ? "Saving..." : "Creating..."}
                        </>
                      ) : formMode === "edit" ? (
                        <>
                          <Check className="h-4 w-4" />
                          Save changes
                        </>
                      ) : (
                        <>
                          <Plus className="h-4 w-4" />
                          Create deliverable
                        </>
                      )}
                    </Button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

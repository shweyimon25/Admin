import { useEffect, useState } from "react"
import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Check, Loader2, Pencil, Plus, Trash2, X } from "lucide-react"
import type { Task, Project } from "@/api-config/types"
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
  useCreateTask,
  useTasks,
  useUpdateTask,
} from "@/api-config/queries/tasks.queries"
import { useToast } from "@/components/ui/toast"
import { formatEnumLabel } from "@/pages/projects/schema/project.constants"
import {
  TASK_STATUS_OPTIONS,
  taskSchema,
  taskToFormValues,
  formValuesToPayload,
  getTaskStatusStyle,
  type TaskFormValues,
} from "@/pages/tasks/schema/task.schema"
import { DeleteTaskDialog } from "@/pages/tasks/components/delete-dialog"
import { formatDate } from "@/lib/format-date"
import { formatPercentage } from "@/lib/format-percentage"
import { usePermissions } from "@/hooks/use-permissions"
import { cn } from "@/lib/utils"

interface ProjectTasksDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  project: Project | null
}

type FormMode = "closed" | "create" | "edit"

function getDefaultValues(projectId: number): TaskFormValues {
  return {
    name: "",
    tac: "",
    projectId,
    completedPercentage: 0,
    status: "ON_TRACK",
  }
}

export function ProjectTasksDialog({
  open,
  onOpenChange,
  project,
}: ProjectTasksDialogProps) {
  const toast = useToast()
  const { canEditProject } = usePermissions()
  const canManageTasks = project ? canEditProject(project) : false
  const [formMode, setFormMode] = useState<FormMode>("closed")
  const [editingTask, setEditingTask] =
    useState<Task | null>(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [deletingTask, setDeletingTask] =
    useState<Task | null>(null)

  const { data, isLoading, isError, error } = useTasks(
    project ? { projectId: project.id } : {},
    { enabled: open && !!project }
  )

  const {
    mutate: createTask,
    isPending: isCreating,
  } = useCreateTask()

  const {
    mutate: updateTask,
    isPending: isUpdating,
  } = useUpdateTask()

  const isPending = isCreating || isUpdating

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<TaskFormValues>({
    resolver: zodResolver(taskSchema),
    defaultValues: getDefaultValues(project?.id ?? 0),
  })

  useEffect(() => {
    if (!open) {
      setFormMode("closed")
      setEditingTask(null)
      return
    }

    if (project) {
      reset(getDefaultValues(project.id))
    }
  }, [open, project, reset])

  const tasks = Array.isArray(data) ? data : (data?.data ?? [])
  const hasLoadedTasks = open && !isLoading && data !== undefined
  const projectProgress =
    tasks.length > 0
      ? (tasks[0]?.project?.totalPercentage ??
        tasks.reduce((sum, task) => sum + (task.completedPercentage ?? 0), 0) /
          tasks.length)
      : hasLoadedTasks
        ? 0
        : (project?.totalPercentage ?? 0)

  const closeForm = () => {
    setFormMode("closed")
    setEditingTask(null)
    if (project) {
      reset(getDefaultValues(project.id))
    }
  }

  const openCreateForm = () => {
    if (!project || !canManageTasks) return
    setEditingTask(null)
    reset(getDefaultValues(project.id))
    setFormMode("create")
  }

  const openEditForm = (task: Task) => {
    if (!project || !canManageTasks) return
    setEditingTask(task)
    reset(taskToFormValues(task))
    setFormMode("edit")
  }

  const openDeleteDialog = (task: Task) => {
    if (!canManageTasks) return
    setDeletingTask(task)
    setDeleteDialogOpen(true)
  }

  const onSubmit = (values: TaskFormValues) => {
    if (!project) return

    const payload = formValuesToPayload({ ...values, projectId: project.id })

    if (formMode === "edit" && editingTask) {
      updateTask(
        { id: editingTask.id, payload },
        {
          onSuccess: () => {
            toast.success({
              title: "Task updated",
              description: `"${values.name}" has been saved.`,
            })
            closeForm()
          },
        }
      )
      return
    }

    createTask(payload, {
      onSuccess: () => {
        toast.success({
          title: "Task created",
          description: `"${values.name}" has been added.`,
        })
        closeForm()
      },
    })
  }

  const isFormOpen = formMode !== "closed"

  return (
    <>
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) {
          setFormMode("closed")
          setEditingTask(null)
        }
        onOpenChange(next)
      }}
    >
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>Tasks</DialogTitle>
          <DialogDescription>
            Tasks for{" "}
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
                Failed to load tasks
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {error instanceof Error
                  ? error.message
                  : "Something went wrong."}
              </p>
            </div>
          ) : tasks.length > 0 ? (
            <div className="max-h-[50vh] overflow-auto rounded-xl border">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted hover:bg-muted">
                    <TableHead className="w-14">No</TableHead>
                    <TableHead>Task</TableHead>
                    <TableHead>TAC</TableHead>
                    <TableHead>Completed</TableHead>
                    <TableHead>Status</TableHead>
                    {canManageTasks && (
                      <TableHead className="w-24 text-right">Actions</TableHead>
                    )}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {tasks.map((item, index) => {
                    const isActive =
                      formMode === "edit" && editingTask?.id === item.id

                    return (
                      <TableRow
                        key={item.id}
                        className={cn(isActive && "bg-primary/5 hover:bg-primary/5")}
                      >
                        <TableCell className="font-medium">{index + 1}</TableCell>
                        <TableCell className="font-medium">
                          {item.name}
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
                              getTaskStatusStyle(item.status)
                            )}
                          >
                            {formatEnumLabel(item.status)}
                          </Badge>
                        </TableCell>
                        {canManageTasks && (
                          <TableCell>
                            <div className="flex items-center justify-end gap-1">
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className={cn(
                                  "h-8 w-8",
                                  isActive &&
                                    "bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground"
                                )}
                                onClick={() => openEditForm(item)}
                                aria-label={`Edit ${item.name}`}
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </Button>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
                                onClick={() => openDeleteDialog(item)}
                                aria-label={`Delete ${item.name}`}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            </div>
                          </TableCell>
                        )}
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>
          ) : null}

          {!isLoading && !isError && canManageTasks && (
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
                  Add new task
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
                          ? "Edit task"
                          : "New task"}
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {formMode === "edit"
                          ? `Updating “${editingTask?.name}”`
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
                      <Label htmlFor="project-task-name">
                        Task
                      </Label>
                      <Input
                        id="project-task-name"
                        placeholder="UAT completion - final"
                        className={cn(
                          "bg-background",
                          errors.name && "border-danger"
                        )}
                        autoFocus
                        {...register("name")}
                      />
                      {errors.name && (
                        <p className="text-sm text-danger">
                          {errors.name.message}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2 sm:col-span-2">
                      <Label htmlFor="project-task-tac">TAC</Label>
                      <Controller
                        name="tac"
                        control={control}
                        render={({ field }) => (
                          <DatePicker
                            id="project-task-tac"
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
                      <Label htmlFor="project-task-percent">
                        Completed %
                      </Label>
                      <Input
                        id="project-task-percent"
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
                            key={`status-${editingTask?.id ?? "new"}-${field.value}`}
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
                              {TASK_STATUS_OPTIONS.map((option) => (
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
                          Create task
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

      <DeleteTaskDialog
        open={deleteDialogOpen}
        onOpenChange={(next) => {
          setDeleteDialogOpen(next)
          if (!next) setDeletingTask(null)
        }}
        task={deletingTask}
        onDeleted={() => {
          if (
            editingTask &&
            deletingTask &&
            editingTask.id === deletingTask.id
          ) {
            closeForm()
          }
        }}
      />
    </>
  )
}

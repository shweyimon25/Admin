import { useEffect, useState } from "react"
import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Check, ChevronDown, Loader2, Pencil, Plus, Trash2 } from "lucide-react"
import type { Project, Subtask, Task } from "@/api-config/types"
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
  Card,
  CardContent,
} from "@/components/ui/card"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  useCreateTask,
  useCreateSubtask,
  useTasks,
  useUpdateTask,
} from "@/api-config/queries/tasks.queries"
import { useToast } from "@/components/ui/toast"
import { formatEnumLabel } from "@/pages/projects/schema/project.constants"
import { ProjectProgress } from "@/pages/projects/components/project-progress"
import {
  TASK_STATUS_OPTIONS,
  taskSchema,
  taskToFormValues,
  formValuesToPayload,
  getTaskStatusStyle,
  getTaskPercentageRange,
  clampPercentageToStatus,
  type TaskFormValues,
  type TaskStatus,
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

type FormMode =
  | "closed"
  | "create"
  | "edit"
  | "create-subtask"
  | "edit-subtask"

function getDefaultValues(projectId: number): TaskFormValues {
  return {
    name: "",
    tac: "",
    projectId,
    completedPercentage: Number.NaN,
    status: "OPEN",
  }
}

function subtaskToFormValues(
  subtask: Subtask,
  projectId: number
): TaskFormValues {
  return {
    name: subtask.name,
    tac: subtask.tac,
    projectId,
    completedPercentage: subtask.completedPercentage,
    status: subtask.status as TaskStatus,
  }
}

function getDerivedStatusFromPercentage(percentage: number): TaskStatus {
  if (percentage <= 20) return "OPEN"
  if (percentage <= 40) return "ON_TRACK"
  if (percentage <= 60) return "INDICATION_OF_DELAY"
  if (percentage <= 80) return "DELAYED"
  return "COMPLETED"
}

function getTaskProgress(task: Task) {
  const subtasks = task.subtasks ?? []

  if (subtasks.length === 0) {
    return {
      completedPercentage: task.completedPercentage ?? 0,
      status: task.status,
      derived: false,
    }
  }

  const total = subtasks.reduce(
    (sum, subtask) => sum + (subtask.completedPercentage ?? 0),
    0
  )
  const completedPercentage = total / subtasks.length

  return {
    completedPercentage,
    status: getDerivedStatusFromPercentage(completedPercentage),
    derived: true,
  }
}

/** Mirrors API sync: status group with highest completed % sum wins. */
function deriveProjectStatusFromTasks(
  tasks: Array<{ status: string; completedPercentage: number }>
): string | null {
  if (tasks.length === 0) return null

  const grouped = new Map<
    string,
    { status: string; count: number; completedPercentage: number }
  >()

  for (const task of tasks) {
    const current = grouped.get(task.status) ?? {
      status: task.status,
      count: 0,
      completedPercentage: 0,
    }
    current.count += 1
    current.completedPercentage += task.completedPercentage ?? 0
    grouped.set(task.status, current)
  }

  let top = [...grouped.values()][0]
  for (const group of grouped.values()) {
    if (group.completedPercentage > top.completedPercentage) {
      top = group
      continue
    }
    if (
      group.completedPercentage === top.completedPercentage &&
      group.count > top.count
    ) {
      top = group
    }
  }

  return top.status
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
  const [editingSubtask, setEditingSubtask] = useState<Subtask | null>(null)
  const [parentTask, setParentTask] = useState<Task | null>(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [deletingTask, setDeletingTask] =
    useState<Task | null>(null)
  const [deletingSubtask, setDeletingSubtask] = useState<Subtask | null>(null)

  const { data, isLoading, isError, error } = useTasks(
    project ? { projectId: project.id } : {},
    { enabled: open && !!project }
  )

  const {
    mutate: createTask,
    isPending: isCreating,
  } = useCreateTask()
  const {
    mutate: createSubtask,
    isPending: isCreatingSubtask,
  } = useCreateSubtask()

  const {
    mutate: updateTask,
    isPending: isUpdating,
  } = useUpdateTask()

  const isPending = isCreating || isCreatingSubtask || isUpdating

  const {
    register,
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<TaskFormValues>({
    resolver: zodResolver(taskSchema),
    defaultValues: getDefaultValues(project?.id ?? 0),
  })

  const status = watch("status")
  const { min: percentageMin, max: percentageMax } =
    getTaskPercentageRange(status)
  const editingTaskProgress = editingTask ? getTaskProgress(editingTask) : null
  const isDerivedMainTask =
    formMode === "edit" &&
    Boolean(editingTask?.subtasks && editingTask.subtasks.length > 0)

  const handleStatusChange = (nextStatus: TaskStatus) => {
    const current = watch("completedPercentage")
    setValue("status", nextStatus, { shouldValidate: true })
    setValue(
      "completedPercentage",
      clampPercentageToStatus(nextStatus, current),
      { shouldValidate: true, shouldDirty: true }
    )
  }

  useEffect(() => {
    if (!open) {
      setFormMode("closed")
      setEditingTask(null)
      setEditingSubtask(null)
      setParentTask(null)
      setDeletingTask(null)
      setDeletingSubtask(null)
      return
    }

    if (project) {
      reset(getDefaultValues(project.id))
    }
  }, [open, project, reset])

  const tasks = Array.isArray(data) ? data : (data?.data ?? [])
  const hasLoadedTasks = open && !isLoading && data !== undefined
  const liveProject = tasks[0]?.project
  const projectProgress =
    tasks.length > 0
      ? (liveProject?.totalPercentage ??
        tasks.reduce(
          (sum, task) => sum + getTaskProgress(task).completedPercentage,
          0
        ) /
          tasks.length)
      : hasLoadedTasks
        ? 0
        : (project?.totalPercentage ?? 0)
  const projectStatus =
    (hasLoadedTasks
      ? deriveProjectStatusFromTasks(
          tasks.map((task) => getTaskProgress(task))
        ) ??
        (tasks.length === 0 ? "OPEN" : null)
      : null) ??
    liveProject?.status ??
    project?.status ??
    "OPEN"

  const closeForm = () => {
    setFormMode("closed")
    setEditingTask(null)
    setEditingSubtask(null)
    setParentTask(null)
    if (project) {
      reset(getDefaultValues(project.id))
    }
  }

  const openCreateForm = () => {
    if (!project || !canManageTasks) return
    setEditingTask(null)
    setEditingSubtask(null)
    setParentTask(null)
    reset(getDefaultValues(project.id))
    setFormMode("create")
  }

  const openEditForm = (task: Task) => {
    if (!project || !canManageTasks) return
    setEditingTask(task)
    setEditingSubtask(null)
    setParentTask(null)
    reset(taskToFormValues(task))
    setFormMode("edit")
  }

  const openCreateSubtaskForm = (task: Task) => {
    if (!project || !canManageTasks) return
    setEditingTask(null)
    setEditingSubtask(null)
    setParentTask(task)
    reset(getDefaultValues(project.id))
    setFormMode("create-subtask")
  }

  const openEditSubtaskForm = (subtask: Subtask, task: Task) => {
    if (!project || !canManageTasks) return
    setEditingTask(null)
    setEditingSubtask(subtask)
    setParentTask(task)
    reset(subtaskToFormValues(subtask, project.id))
    setFormMode("edit-subtask")
  }

  const openDeleteDialog = (task: Task) => {
    if (!canManageTasks) return
    setDeletingSubtask(null)
    setDeletingTask(task)
    setDeleteDialogOpen(true)
  }

  const openDeleteSubtaskDialog = (subtask: Subtask, task: Task) => {
    if (!canManageTasks) return
    setParentTask(task)
    setDeletingTask(null)
    setDeletingSubtask(subtask)
    setDeleteDialogOpen(true)
  }

  const onSubmit = (values: TaskFormValues) => {
    if (!project || isPending) return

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

    if (formMode === "edit-subtask" && editingSubtask) {
      updateTask(
        { id: editingSubtask.id, payload },
        {
          onSuccess: () => {
            toast.success({
              title: "Subtask updated",
              description: `"${values.name}" has been saved.`,
            })
            closeForm()
          },
        }
      )
      return
    }

    if (formMode === "create-subtask" && parentTask) {
      createSubtask(
        {
          taskId: parentTask.id,
          payload: {
            name: payload.name,
            tac: payload.tac,
            completedPercentage: payload.completedPercentage,
            status: payload.status,
          },
        },
        {
          onSuccess: () => {
            toast.success({
              title: "Subtask created",
              description: `"${values.name}" has been added under "${parentTask.name}".`,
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
          setEditingSubtask(null)
          setParentTask(null)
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
            <ProjectProgress
              value={projectProgress}
              status={projectStatus}
            />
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
            <div className="max-h-[50vh] space-y-3 overflow-auto pr-1">
              {tasks.map((item, index) => {
                const isActive =
                  formMode === "edit" && editingTask?.id === item.id
                const isSubtaskTarget =
                  formMode === "create-subtask" && parentTask?.id === item.id
                const isSubtaskEditingTarget =
                  formMode === "edit-subtask" && parentTask?.id === item.id

                return (
                  <Collapsible
                    key={item.id}
                    defaultOpen={
                      Boolean(item.subtasks?.length) ||
                      isSubtaskTarget ||
                      isSubtaskEditingTarget
                    }
                  >
                    <Card
                      className={cn(
                        "overflow-hidden border-border/80",
                        (isActive || isSubtaskTarget || isSubtaskEditingTarget) &&
                          "border-primary/40 bg-primary/[0.03]"
                      )}
                    >
                      <CardContent className="p-0">
                        <div className="flex flex-col gap-3 border-b px-4 py-3 sm:flex-row sm:items-start sm:justify-between">
                          <CollapsibleTrigger asChild>
                            <Button
                              type="button"
                              variant="ghost"
                              className="group h-auto flex-1 justify-start px-0 py-0 text-left hover:bg-transparent"
                            >
                              <div className="space-y-2">
                                <div className="flex items-center gap-3">
                                  <ChevronDown className="h-4 w-4 transition-transform group-data-[state=open]:rotate-180" />
                                  <span className="text-sm font-medium text-muted-foreground">
                                    {index + 1}
                                  </span>
                                  <p className="font-semibold text-foreground">
                                    {item.name}
                                  </p>
                                </div>
                                <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                                  <span>TAC {formatDate(item.tac)}</span>
                                  <span>
                                    {formatPercentage(
                                      getTaskProgress(item).completedPercentage
                                    )}
                                  </span>
                                  <Badge
                                    variant="outline"
                                    className={cn(
                                      "font-medium",
                                      getTaskStatusStyle(getTaskProgress(item).status)
                                    )}
                                  >
                                    {formatEnumLabel(getTaskProgress(item).status)}
                                  </Badge>
                                  <span className="text-xs">
                                    {item.subtasks?.length ?? 0} subtask(s)
                                  </span>
                                </div>
                              </div>
                            </Button>
                          </CollapsibleTrigger>

                          {canManageTasks ? (
                            <div className="flex items-center justify-end gap-1">
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className={cn(
                                  "h-8 w-8",
                                  isSubtaskTarget &&
                                    "bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground"
                                )}
                                onClick={() => openCreateSubtaskForm(item)}
                                aria-label={`Add subtask to ${item.name}`}
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </Button>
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
                          ) : null}
                        </div>

                        <CollapsibleContent className="space-y-2 px-4 py-3">
                          {item.subtasks && item.subtasks.length > 0 ? (
                            item.subtasks.map(
                              (subtask: NonNullable<Task["subtasks"]>[number]) => (
                                <div
                                  key={subtask.id}
                                  className="rounded-lg border bg-background px-3 py-2"
                                >
                                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                                    <div className="min-w-0">
                                      <p className="font-medium text-foreground">
                                        {subtask.name}
                                      </p>
                                      <p className="text-xs text-muted-foreground">
                                        TAC {formatDate(subtask.tac)}
                                      </p>
                                    </div>
                                    <div className="flex flex-wrap items-center gap-2">
                                      <span className="text-sm font-medium tabular-nums text-foreground">
                                        {formatPercentage(
                                          subtask.completedPercentage
                                        )}
                                      </span>
                                      <Badge
                                        variant="outline"
                                        className={cn(
                                          "font-medium",
                                          getTaskStatusStyle(subtask.status)
                                        )}
                                      >
                                        {formatEnumLabel(subtask.status)}
                                      </Badge>
                                      {canManageTasks ? (
                                        <>
                                          <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            className={cn(
                                              "h-8 w-8",
                                              formMode === "edit-subtask" &&
                                                editingSubtask?.id === subtask.id &&
                                                "bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground"
                                            )}
                                            onClick={() =>
                                              openEditSubtaskForm(subtask, item)
                                            }
                                            aria-label={`Edit ${subtask.name}`}
                                          >
                                            <Pencil className="h-3.5 w-3.5" />
                                          </Button>
                                          <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            className="h-8 w-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
                                            onClick={() =>
                                              openDeleteSubtaskDialog(subtask, item)
                                            }
                                            aria-label={`Delete ${subtask.name}`}
                                          >
                                            <Trash2 className="h-3.5 w-3.5" />
                                          </Button>
                                        </>
                                      ) : null}
                                    </div>
                                  </div>
                                </div>
                              )
                            )
                          ) : (
                            <div className="rounded-lg border border-dashed px-3 py-4 text-sm text-muted-foreground">
                              No subtasks yet.
                            </div>
                          )}
                        </CollapsibleContent>
                      </CardContent>
                    </Card>
                  </Collapsible>
                )
              })}
            </div>
          ) : null}

          {!isLoading && !isError && canManageTasks && (
            <div
              className={cn(
                "overflow-hidden rounded-xl border border-dashed border-border transition-colors hover:border-primary/40 hover:bg-accent/40"
              )}
            >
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

    <Dialog open={isFormOpen} onOpenChange={(next) => {
      if (!next) closeForm()
    }}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>
            {formMode === "edit"
              ? "Edit task"
              : formMode === "edit-subtask"
                ? "Edit subtask"
              : formMode === "create-subtask"
                ? "New subtask"
                : "New task"}
          </DialogTitle>
          <DialogDescription>
            {formMode === "edit"
              ? `Updating "${editingTask?.name}".`
              : formMode === "edit-subtask"
                ? `Updating "${editingSubtask?.name}" under ${parentTask?.name}.`
              : formMode === "create-subtask"
                ? `Linked to ${parentTask?.name}.`
                : `Create a new task for ${project?.name}.`}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="project-task-name">Task</Label>
              <Input
                id="project-task-name"
                placeholder="UAT completion - final"
                className={cn("bg-background", errors.name && "border-danger")}
                autoFocus
                {...register("name")}
              />
              {errors.name && (
                <p className="text-sm text-danger">{errors.name.message}</p>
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
                    className={cn("bg-background", errors.tac && "border-danger")}
                  />
                )}
              />
              {errors.tac && (
                <p className="text-sm text-danger">{errors.tac.message}</p>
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
                    value={
                      isDerivedMainTask && editingTaskProgress
                        ? editingTaskProgress.status
                        : field.value
                    }
                    onValueChange={(value) =>
                      handleStatusChange(value as TaskStatus)
                    }
                    disabled={isDerivedMainTask}
                  >
                    <SelectTrigger
                      className={cn("bg-background", errors.status && "border-danger")}
                    >
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      {TASK_STATUS_OPTIONS.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.status && (
                <p className="text-sm text-danger">{errors.status.message}</p>
              )}
              {isDerivedMainTask ? (
                <p className="text-xs text-muted-foreground">
                  Status is calculated from all subtasks.
                </p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="project-task-percent">Completed %</Label>
              <Controller
                name="completedPercentage"
                control={control}
                render={({ field }) => (
                  <Input
                    id="project-task-percent"
                    type="number"
                    min={percentageMin}
                    max={percentageMax}
                    step={1}
                    placeholder={`${percentageMin}–${percentageMax}`}
                    className={cn(
                      "bg-background",
                      errors.completedPercentage && "border-danger"
                    )}
                    value={
                      isDerivedMainTask && editingTaskProgress
                        ? editingTaskProgress.completedPercentage
                        : field.value === undefined || Number.isNaN(field.value)
                        ? ""
                        : field.value
                    }
                    onChange={(event) => {
                      const raw = event.target.value
                      field.onChange(raw === "" ? Number.NaN : Number(raw))
                    }}
                    onBlur={field.onBlur}
                    onFocus={(event) => event.currentTarget.select()}
                    name={field.name}
                    ref={field.ref}
                    disabled={isDerivedMainTask}
                  />
                )}
              />
              <p className="text-xs text-muted-foreground">
                Allowed range for this status: {percentageMin}%–{percentageMax}%
              </p>
              {isDerivedMainTask ? (
                <p className="text-xs text-muted-foreground">
                  Main task percentage is the average of all subtask percentages.
                  It reaches 100% only when all subtasks reach 100%.
                </p>
              ) : null}
              {errors.completedPercentage && (
                <p className="text-sm text-danger">
                  {errors.completedPercentage.message}
                </p>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={closeForm}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isPending} className="gap-2">
              {isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {formMode === "edit" || formMode === "edit-subtask"
                    ? "Saving..."
                    : "Creating..."}
                </>
              ) : formMode === "edit" || formMode === "edit-subtask" ? (
                <>
                  <Check className="h-4 w-4" />
                  Save changes
                </>
              ) : formMode === "create-subtask" ? (
                <>
                  <Plus className="h-4 w-4" />
                  Create subtask
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" />
                  Create task
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>

      <DeleteTaskDialog
        open={deleteDialogOpen}
        onOpenChange={(next) => {
          setDeleteDialogOpen(next)
          if (!next) {
            setDeletingTask(null)
            setDeletingSubtask(null)
          }
        }}
        task={deletingSubtask ?? deletingTask}
        itemLabel={deletingSubtask ? "Subtask" : "Task"}
        onDeleted={() => {
          if (
            editingTask &&
            deletingTask &&
            editingTask.id === deletingTask.id
          ) {
            closeForm()
          }
          if (
            editingSubtask &&
            deletingSubtask &&
            editingSubtask.id === deletingSubtask.id
          ) {
            closeForm()
          }
        }}
      />
    </>
  )
}

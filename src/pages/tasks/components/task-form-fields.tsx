import type {
  Control,
  FieldErrors,
  UseFormRegister,
  UseFormSetValue,
  UseFormWatch,
} from "react-hook-form"
import { Controller } from "react-hook-form"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { DatePicker } from "@/components/ui/date-picker"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useProjectOptions } from "@/api-config/queries/projects.queries"
import {
  TASK_STATUS_OPTIONS,
  clampPercentageToStatus,
  getTaskPercentageRange,
  type TaskFormValues,
  type TaskStatus,
} from "@/pages/tasks/schema/task.schema"
import { cn } from "@/lib/utils"

interface TaskFormFieldsProps {
  idPrefix: string
  selectKey?: string | number
  register: UseFormRegister<TaskFormValues>
  control: Control<TaskFormValues>
  errors: FieldErrors<TaskFormValues>
  watch: UseFormWatch<TaskFormValues>
  setValue: UseFormSetValue<TaskFormValues>
  hideProject?: boolean
}

export function TaskFormFields({
  idPrefix,
  selectKey,
  register,
  control,
  errors,
  watch,
  setValue,
  hideProject = false,
}: TaskFormFieldsProps) {
  const { data: projects = [], isLoading: projectsLoading } = useProjectOptions()
  const status = watch("status")
  const { min, max } = getTaskPercentageRange(status)

  const handleStatusChange = (nextStatus: TaskStatus) => {
    const current = watch("completedPercentage")
    setValue("status", nextStatus, { shouldValidate: true })
    setValue("completedPercentage", clampPercentageToStatus(nextStatus, current), {
      shouldValidate: true,
      shouldDirty: true,
    })
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="space-y-2 sm:col-span-2">
        <Label htmlFor={`${idPrefix}-name`}>Task</Label>
        <Input
          id={`${idPrefix}-name`}
          placeholder="UAT completion - final"
          className={cn(errors.name && "border-danger")}
          {...register("name")}
        />
        {errors.name && (
          <p className="text-sm text-danger">{errors.name.message}</p>
        )}
      </div>

      <div className="space-y-2 sm:col-span-2">
        <Label htmlFor={`${idPrefix}-tac`}>TAC</Label>
        <Controller
          name="tac"
          control={control}
          render={({ field }) => (
            <DatePicker
              id={`${idPrefix}-tac`}
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              placeholder="Select TAC date"
              className={cn(errors.tac && "border-danger")}
            />
          )}
        />
        {errors.tac && (
          <p className="text-sm text-danger">{errors.tac.message}</p>
        )}
      </div>

      {!hideProject ? (
        <div className="space-y-2 sm:col-span-2">
          <Label>Project</Label>
          <Controller
            name="projectId"
            control={control}
            render={({ field }) => (
              <Select
                key={`${idPrefix}-project-${selectKey ?? "new"}-${field.value ?? 0}`}
                value={field.value > 0 ? String(field.value) : ""}
                onValueChange={(value) => field.onChange(Number(value))}
                disabled={projectsLoading}
              >
                <SelectTrigger
                  className={cn(errors.projectId && "border-danger")}
                >
                  <SelectValue placeholder="Select project" />
                </SelectTrigger>
                <SelectContent>
                  {projects.map((project) => (
                    <SelectItem key={project.id} value={String(project.id)}>
                      {project.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          {errors.projectId && (
            <p className="text-sm text-danger">{errors.projectId.message}</p>
          )}
        </div>
      ) : null}

      <div className="space-y-2">
        <Label>Status</Label>
        <Controller
          name="status"
          control={control}
          render={({ field }) => (
            <Select
              key={`${idPrefix}-status-${selectKey ?? "new"}-${field.value ?? ""}`}
              value={field.value}
              onValueChange={(value) =>
                handleStatusChange(value as TaskStatus)
              }
            >
              <SelectTrigger className={cn(errors.status && "border-danger")}>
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
      </div>

      <div className="space-y-2">
        <Label htmlFor={`${idPrefix}-completed-percentage`}>Completed %</Label>
        <Controller
          name="completedPercentage"
          control={control}
          render={({ field }) => (
            <Input
              id={`${idPrefix}-completed-percentage`}
              type="number"
              min={min}
              max={max}
              step={1}
              placeholder={`${min}–${max}`}
              className={cn(errors.completedPercentage && "border-danger")}
              value={
                field.value === undefined || Number.isNaN(field.value)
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
            />
          )}
        />
        <p className="text-xs text-muted-foreground">
          Allowed range for this status: {min}%–{max}%
        </p>
        {errors.completedPercentage && (
          <p className="text-sm text-danger">
            {errors.completedPercentage.message}
          </p>
        )}
      </div>
    </div>
  )
}

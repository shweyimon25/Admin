import type { Control, FieldErrors, UseFormRegister } from "react-hook-form"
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
import { TASK_STATUS_OPTIONS } from "@/pages/tasks/schema/task.schema"
import type { TaskFormValues } from "@/pages/tasks/schema/task.schema"
import { cn } from "@/lib/utils"

interface TaskFormFieldsProps {
  idPrefix: string
  selectKey?: string | number
  register: UseFormRegister<TaskFormValues>
  control: Control<TaskFormValues>
  errors: FieldErrors<TaskFormValues>
}

export function TaskFormFields({
  idPrefix,
  selectKey,
  register,
  control,
  errors,
}: TaskFormFieldsProps) {
  const { data: projects = [], isLoading: projectsLoading } = useProjectOptions()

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
              <SelectTrigger className={cn(errors.projectId && "border-danger")}>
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

      <div className="space-y-2">
        <Label htmlFor={`${idPrefix}-completed-percentage`}>Completed %</Label>
        <Input
          id={`${idPrefix}-completed-percentage`}
          type="number"
          min={0}
          max={100}
          placeholder="70"
          className={cn(errors.completedPercentage && "border-danger")}
          {...register("completedPercentage", { valueAsNumber: true })}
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
              key={`${idPrefix}-status-${selectKey ?? "new"}-${field.value ?? ""}`}
              value={field.value}
              onValueChange={field.onChange}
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
    </div>
  )
}

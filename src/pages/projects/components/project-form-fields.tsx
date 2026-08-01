import type { Control, FieldErrors, UseFormRegister } from "react-hook-form"
import { Controller } from "react-hook-form"
import { useProjectManagerOptions } from "@/api-config/queries/users.queries"
import { Checkbox } from "@/components/ui/checkbox"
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
  STAGE_OPTIONS,
  STATUS_OPTIONS,
} from "@/pages/projects/schema/project.constants"
import type { ProjectFormValues } from "@/pages/projects/schema/project.schema"
import { cn } from "@/lib/utils"

const textareaClassName = cn(
  "flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background",
  "placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
  "disabled:cursor-not-allowed disabled:opacity-50"
)

interface ProjectFormFieldsProps {
  idPrefix: string
  selectKey?: string | number
  register: UseFormRegister<ProjectFormValues>
  control: Control<ProjectFormValues>
  errors: FieldErrors<ProjectFormValues>
}

export function ProjectFormFields({
  idPrefix,
  selectKey,
  register,
  control,
  errors,
}: ProjectFormFieldsProps) {
  const { data: users = [], isLoading: usersLoading } = useProjectManagerOptions()

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="space-y-2 sm:col-span-2">
        <Label htmlFor={`${idPrefix}-name`}>Name</Label>
        <Input
          id={`${idPrefix}-name`}
          placeholder="Project name"
          className={cn(errors.name && "border-danger")}
          {...register("name")}
        />
        {errors.name && (
          <p className="text-sm text-danger">{errors.name.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor={`${idPrefix}-department`}>Department</Label>
        <Input
          id={`${idPrefix}-department`}
          placeholder="Enter department"
          className={cn(errors.department && "border-danger")}
          {...register("department")}
        />
        {errors.department && (
          <p className="text-sm text-danger">{errors.department.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor={`${idPrefix}-project-phase`}>Project Phase</Label>
        <Input
          id={`${idPrefix}-project-phase`}
          placeholder="Enter project phase"
          className={cn(errors.projectPhase && "border-danger")}
          {...register("projectPhase")}
        />
        {errors.projectPhase && (
          <p className="text-sm text-danger">{errors.projectPhase.message}</p>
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
                {STATUS_OPTIONS.map((option) => (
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
        <Label>Stage</Label>
        <Controller
          name="stage"
          control={control}
          render={({ field }) => (
            <Select
              key={`${idPrefix}-stage-${selectKey ?? "new"}-${field.value ?? ""}`}
              value={field.value}
              onValueChange={field.onChange}
            >
              <SelectTrigger className={cn(errors.stage && "border-danger")}>
                <SelectValue placeholder="Select stage" />
              </SelectTrigger>
              <SelectContent>
                {STAGE_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
        {errors.stage && (
          <p className="text-sm text-danger">{errors.stage.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor={`${idPrefix}-rag`}>RAG</Label>
        <Input
          id={`${idPrefix}-rag`}
          placeholder="Enter RAG"
          className={cn(errors.rag && "border-danger")}
          {...register("rag")}
        />
        {errors.rag && (
          <p className="text-sm text-danger">{errors.rag.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor={`${idPrefix}-risk`}>Risk</Label>
        <Input
          id={`${idPrefix}-risk`}
          placeholder="Enter risk"
          className={cn(errors.risk && "border-danger")}
          {...register("risk")}
        />
        {errors.risk && (
          <p className="text-sm text-danger">{errors.risk.message}</p>
        )}
      </div>

      <div className="space-y-2 sm:col-span-2">
        <Label>Owners</Label>
        <Controller
          name="ownerIds"
          control={control}
          render={({ field }) => {
            const toggleOwner = (userId: number) => {
              const current = field.value ?? []
              field.onChange(
                current.includes(userId)
                  ? current.filter((id) => id !== userId)
                  : [...current, userId]
              )
            }

            return (
              <div
                className={cn(
                  "max-h-48 overflow-y-auto rounded-md border bg-background p-2",
                  errors.ownerIds && "border-danger"
                )}
              >
                {usersLoading ? (
                  <p className="px-2 py-2 text-sm text-muted-foreground">
                    Loading users...
                  </p>
                ) : users.length === 0 ? (
                  <p className="px-2 py-2 text-sm text-muted-foreground">
                    No project managers available
                  </p>
                ) : (
                  <div className="space-y-1">
                    {users.map((user) => {
                      const checked = (field.value ?? []).includes(user.id)
                      return (
                        <label
                          key={user.id}
                          className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-2 text-sm hover:bg-accent"
                        >
                          <Checkbox
                            checked={checked}
                            onCheckedChange={() => toggleOwner(user.id)}
                          />
                          <span className="min-w-0 flex-1 truncate">
                            {user.name}
                            <span className="ml-1 text-muted-foreground">
                              ({user.email})
                            </span>
                          </span>
                        </label>
                      )
                    })}
                  </div>
                )}
              </div>
            )
          }}
        />
        {errors.ownerIds && (
          <p className="text-sm text-danger">{errors.ownerIds.message}</p>
        )}
      </div>

      <div className="space-y-2 sm:col-span-2">
        <Label htmlFor={`${idPrefix}-objectives`}>Objectives</Label>
        <textarea
          id={`${idPrefix}-objectives`}
          placeholder="Enter objectives"
          className={cn(textareaClassName, errors.objectives && "border-danger")}
          {...register("objectives")}
        />
        {errors.objectives && (
          <p className="text-sm text-danger">{errors.objectives.message}</p>
        )}
      </div>

      <div className="space-y-2 sm:col-span-2">
        <Label htmlFor={`${idPrefix}-key-results`}>Key Results</Label>
        <textarea
          id={`${idPrefix}-key-results`}
          placeholder="Enter key results"
          className={cn(textareaClassName, errors.keyResults && "border-danger")}
          {...register("keyResults")}
        />
        {errors.keyResults && (
          <p className="text-sm text-danger">{errors.keyResults.message}</p>
        )}
      </div>

      <div className="space-y-2 sm:col-span-2">
        <Label htmlFor={`${idPrefix}-achievements`}>Achievements</Label>
        <textarea
          id={`${idPrefix}-achievements`}
          placeholder="Enter achievements"
          className={cn(textareaClassName, errors.achievements && "border-danger")}
          {...register("achievements")}
        />
        {errors.achievements && (
          <p className="text-sm text-danger">{errors.achievements.message}</p>
        )}
      </div>

      <div className="space-y-2 sm:col-span-2">
        <Label htmlFor={`${idPrefix}-next-plans`}>Next Plans</Label>
        <textarea
          id={`${idPrefix}-next-plans`}
          placeholder="Enter next plans"
          className={cn(textareaClassName, errors.nextPlans && "border-danger")}
          {...register("nextPlans")}
        />
        {errors.nextPlans && (
          <p className="text-sm text-danger">{errors.nextPlans.message}</p>
        )}
      </div>

      <div className="space-y-2 sm:col-span-2">
        <Label htmlFor={`${idPrefix}-key-projects`}>Key Projects</Label>
        <textarea
          id={`${idPrefix}-key-projects`}
          placeholder="Enter key projects"
          className={cn(textareaClassName, errors.keyProjects && "border-danger")}
          {...register("keyProjects")}
        />
        {errors.keyProjects && (
          <p className="text-sm text-danger">{errors.keyProjects.message}</p>
        )}
      </div>

      <div className="space-y-2 sm:col-span-2">
        <Label htmlFor={`${idPrefix}-strategic-alignment`}>Strategic Alignment</Label>
        <textarea
          id={`${idPrefix}-strategic-alignment`}
          placeholder="Enter strategic alignment"
          className={cn(
            textareaClassName,
            errors.strategicAlignment && "border-danger"
          )}
          {...register("strategicAlignment")}
        />
        {errors.strategicAlignment && (
          <p className="text-sm text-danger">
            {errors.strategicAlignment.message}
          </p>
        )}
      </div>

      <div className="space-y-2 sm:col-span-2">
        <Label htmlFor={`${idPrefix}-current-status`}>Current Status</Label>
        <textarea
          id={`${idPrefix}-current-status`}
          placeholder="Enter current status"
          className={cn(textareaClassName, errors.currentStatus && "border-danger")}
          {...register("currentStatus")}
        />
        {errors.currentStatus && (
          <p className="text-sm text-danger">{errors.currentStatus.message}</p>
        )}
      </div>

      <div className="space-y-2 sm:col-span-2">
        <Label htmlFor={`${idPrefix}-remark`}>Remark</Label>
        <textarea
          id={`${idPrefix}-remark`}
          placeholder="Enter remark"
          className={cn(textareaClassName, errors.remark && "border-danger")}
          {...register("remark")}
        />
        {errors.remark && (
          <p className="text-sm text-danger">{errors.remark.message}</p>
        )}
      </div>
    </div>
  )
}

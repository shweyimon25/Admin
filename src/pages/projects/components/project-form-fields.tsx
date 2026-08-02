import type { Control, FieldErrors, UseFormRegister } from "react-hook-form"
import { Controller } from "react-hook-form"
import { useProjectManagerOptions } from "@/api-config/queries/users.queries"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { MultiSelect } from "@/components/ui/multi-select"
import { RichTextEditor } from "@/components/ui/rich-text-editor"
import { Switch } from "@/components/ui/switch"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { STAGE_OPTIONS, RAG_OPTIONS } from "@/pages/projects/schema/project.constants"
import type { ProjectFormValues } from "@/pages/projects/schema/project.schema"
import { cn } from "@/lib/utils"

interface ProjectFormFieldsProps {
  idPrefix: string
  selectKey?: string | number
  register: UseFormRegister<ProjectFormValues>
  control: Control<ProjectFormValues>
  errors: FieldErrors<ProjectFormValues>
  /** Show Close status switch (edit project only). */
  showCloseSwitch?: boolean
}

const richTextFields: Array<{
  name: keyof Pick<
    ProjectFormValues,
    | "objectives"
    | "keyResults"
    | "achievements"
    | "nextPlans"
    | "keyProjects"
    | "remark"
  >
  label: string
  placeholder: string
}> = [
  {
    name: "objectives",
    label: "Objectives",
    placeholder: "Enter objectives",
  },
  {
    name: "keyResults",
    label: "Key Results",
    placeholder: "Enter key results",
  },
  {
    name: "achievements",
    label: "Achievements",
    placeholder: "Enter achievements",
  },
  {
    name: "nextPlans",
    label: "Next Plans",
    placeholder: "Enter next plans",
  },
  {
    name: "keyProjects",
    label: "Key Projects",
    placeholder: "Enter key projects",
  },
  {
    name: "remark",
    label: "Remark",
    placeholder: "Enter remark",
  },
]

export function ProjectFormFields({
  idPrefix,
  selectKey,
  register,
  control,
  errors,
  showCloseSwitch = false,
}: ProjectFormFieldsProps) {
  const { data: users = [], isLoading: usersLoading } =
    useProjectManagerOptions()

  const ownerOptions = users.map((user) => ({
    value: String(user.id),
    label: user.name,
    description: user.email,
  }))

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
        <Label>RAG</Label>
        <Controller
          name="rag"
          control={control}
          render={({ field }) => (
            <Select
              key={`${idPrefix}-rag-${selectKey ?? "new"}-${field.value ?? ""}`}
              value={field.value || undefined}
              onValueChange={field.onChange}
            >
              <SelectTrigger className={cn(errors.rag && "border-danger")}>
                <SelectValue placeholder="Select RAG" />
              </SelectTrigger>
              <SelectContent>
                {RAG_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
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

      <div className="space-y-2">
        <Label htmlFor={`${idPrefix}-strategic-alignment`}>
          Strategic Alignment
        </Label>
        <Input
          id={`${idPrefix}-strategic-alignment`}
          placeholder="Enter strategic alignment"
          className={cn(errors.strategicAlignment && "border-danger")}
          {...register("strategicAlignment")}
        />
        {errors.strategicAlignment && (
          <p className="text-sm text-danger">
            {errors.strategicAlignment.message}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor={`${idPrefix}-current-status`}>Current Status</Label>
        <Input
          id={`${idPrefix}-current-status`}
          placeholder="Enter current status"
          className={cn(errors.currentStatus && "border-danger")}
          {...register("currentStatus")}
        />
        {errors.currentStatus && (
          <p className="text-sm text-danger">{errors.currentStatus.message}</p>
        )}
      </div>

      <div className="space-y-2 sm:col-span-2">
        <Label>Owners</Label>
        <Controller
          name="ownerIds"
          control={control}
          render={({ field }) => (
            <MultiSelect
              options={ownerOptions}
              value={(field.value ?? []).map(String)}
              onChange={(next) => field.onChange(next.map((id) => Number(id)))}
              placeholder={usersLoading ? "Loading owners..." : "Select owners"}
              searchPlaceholder="Search owners..."
              emptyText={
                usersLoading
                  ? "Loading owners..."
                  : "No project managers available"
              }
              disabled={usersLoading}
              showProfileIcon
              className={cn(errors.ownerIds && "border-danger")}
            />
          )}
        />
        {errors.ownerIds && (
          <p className="text-sm text-danger">{errors.ownerIds.message}</p>
        )}
      </div>

      {richTextFields.map((fieldConfig) => {
        const fieldError = errors[fieldConfig.name]
        return (
          <div key={fieldConfig.name} className="space-y-2 sm:col-span-2">
            <Label htmlFor={`${idPrefix}-${fieldConfig.name}`}>
              {fieldConfig.label}
            </Label>
            <Controller
              name={fieldConfig.name}
              control={control}
              render={({ field }) => (
                <RichTextEditor
                  editorKey={`${idPrefix}-${fieldConfig.name}-${selectKey ?? "new"}`}
                  value={field.value ?? ""}
                  onChange={field.onChange}
                  placeholder={fieldConfig.placeholder}
                  className={cn(fieldError && "border-danger")}
                />
              )}
            />
            {fieldError && (
              <p className="text-sm text-danger">{fieldError.message}</p>
            )}
          </div>
        )
      })}

      {showCloseSwitch ? (
        <div className="flex items-center justify-between gap-4 rounded-md border px-3 py-3 sm:col-span-2">
          <div className="space-y-0.5">
            <Label htmlFor={`${idPrefix}-closed`}>Close project</Label>
            <p className="text-xs text-muted-foreground">
              Mark this project as closed. Turn off to reopen it.
            </p>
          </div>
          <Controller
            name="closed"
            control={control}
            render={({ field }) => (
              <Switch
                id={`${idPrefix}-closed`}
                checked={Boolean(field.value)}
                onCheckedChange={field.onChange}
              />
            )}
          />
        </div>
      ) : null}
    </div>
  )
}

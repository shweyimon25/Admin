import type { Control, FieldErrors, UseFormRegister } from "react-hook-form"
import { Controller } from "react-hook-form"
import { useProjectManagerOptions } from "@/api-config/queries/users.queries"
import { useStrategicAlignmentOptions } from "@/api-config/queries/strategic-alignments.queries"
import { useProjectResourceOptions } from "@/api-config/queries/project-resources.queries"
import { StrategicAlignmentPicker } from "@/pages/projects/components/strategic-alignment-picker"
import { ProjectResourcePicker } from "@/pages/projects/components/project-resource-picker"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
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
import { RAG_OPTIONS, PROJECT_STAGE } from "@/pages/projects/schema/project.constants"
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
  /** Wizard step sections for create flow. */
  section?: "all" | "basic" | "alignment"
}

const richTextFields: Array<{
  name: keyof Pick<
    ProjectFormValues,
    "objectives" | "keyResults" | "keyProjects"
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
    name: "keyProjects",
    label: "Key Projects",
    placeholder: "Enter key projects",
  },
]

export function ProjectFormFields({
  idPrefix,
  selectKey,
  register,
  control,
  errors,
  showCloseSwitch = false,
  section = "all",
}: ProjectFormFieldsProps) {
  const { data: users = [], isLoading: usersLoading } =
    useProjectManagerOptions()
  const { data: strategicAlignments = [], isLoading: alignmentsLoading } =
    useStrategicAlignmentOptions()
  const { data: projectResources = [], isLoading: resourcesLoading } =
    useProjectResourceOptions()

  const ownerOptions = users.map((user) => ({
    value: String(user.id),
    label: user.name,
    description: user.email,
  }))

  const strategicAlignmentOptions = strategicAlignments
  const projectResourceOptions = projectResources

  const showBasic = section === "all" || section === "basic"
  const showAlignment = section === "all" || section === "alignment"
  const showRichText = section === "all" || section === "basic"
  const isWizardBasic = section === "basic"

  return (
    <div
      className={cn(
        "grid gap-5",
        section === "alignment" ? "grid-cols-1" : "sm:grid-cols-2"
      )}
    >
      {showBasic ? (
        <div
          className={cn(
            "grid gap-5",
            isWizardBasic
              ? "grid-cols-1 sm:grid-cols-2 sm:col-span-2"
              : "sm:col-span-2 sm:grid-cols-2"
          )}
        >
      <div className="space-y-2 sm:col-span-2">
        <Label htmlFor={`${idPrefix}-name`}>Project name</Label>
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
        <Label>RAG</Label>
        <Controller
          name="rag"
          control={control}
          render={({ field }) => (
            <Select
              key={`${idPrefix}-rag-${selectKey ?? "new"}-${field.value ?? ""}`}
              value={field.value || undefined}
              onValueChange={(value) =>
                field.onChange(value === "none" ? "" : value)
              }
            >
              <SelectTrigger className={cn(errors.rag && "border-danger")}>
                <SelectValue placeholder="Select RAG" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">None</SelectItem>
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
        <Label>Stage</Label>
        <Controller
          name="stage"
          control={control}
          render={({ field }) => (
            <Select
              key={`${idPrefix}-stage-${selectKey ?? "new"}-${field.value}`}
              value={field.value}
              onValueChange={field.onChange}
            >
              <SelectTrigger className={cn(errors.stage && "border-danger")}>
                <SelectValue placeholder="Select stage" />
              </SelectTrigger>
              <SelectContent>
                {PROJECT_STAGE.map((value) => (
                  <SelectItem key={value} value={value}>
                    {value
                      .split("_")
                      .map(
                        (part) =>
                          part.charAt(0) + part.slice(1).toLowerCase()
                      )
                      .join(" ")}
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

      <div className="space-y-2 sm:col-span-2">
        <Label>Project managers</Label>
        <Controller
          name="ownerIds"
          control={control}
          render={({ field }) => (
            <MultiSelect
              options={ownerOptions}
              value={(field.value ?? []).map(String)}
              onChange={(next) => field.onChange(next.map((id) => Number(id)))}
              placeholder={
                usersLoading
                  ? "Loading project managers..."
                  : "Select project managers"
              }
              searchPlaceholder="Search project managers..."
              emptyText={
                usersLoading
                  ? "Loading project managers..."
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

      <div className="space-y-2 sm:col-span-2">
        <Label htmlFor={`${idPrefix}-risk`}>Risk</Label>
        <Textarea
          id={`${idPrefix}-risk`}
          placeholder="Enter initial risk assessment"
          rows={3}
          className="resize-y"
          {...register("risk")}
        />
      </div>
        </div>
      ) : null}

      {showAlignment ? (
        <div className="grid gap-5 sm:col-span-2">
      <div className="space-y-2 sm:col-span-2">
        <Controller
          name="strategicAlignmentIds"
          control={control}
          render={({ field }) => (
            <StrategicAlignmentPicker
              id={`${idPrefix}-strategic-alignments`}
              value={field.value ?? []}
              onChange={field.onChange}
              options={strategicAlignmentOptions}
              isLoading={alignmentsLoading}
              disabled={alignmentsLoading}
              error={Boolean(errors.strategicAlignmentIds)}
            />
          )}
        />
        {errors.strategicAlignmentIds && (
          <p className="text-sm text-danger">
            {errors.strategicAlignmentIds.message}
          </p>
        )}
      </div>

      <div className="space-y-2 sm:col-span-2">
        <Controller
          name="projectResourceIds"
          control={control}
          render={({ field }) => (
            <ProjectResourcePicker
              id={`${idPrefix}-project-resources`}
              value={field.value ?? []}
              onChange={field.onChange}
              options={projectResourceOptions}
              isLoading={resourcesLoading}
              disabled={resourcesLoading}
              error={Boolean(errors.projectResourceIds)}
            />
          )}
        />
        {errors.projectResourceIds && (
          <p className="text-sm text-danger">
            {errors.projectResourceIds.message}
          </p>
        )}
      </div>
        </div>
      ) : null}

      {showRichText ? (
        <div className="grid gap-5 sm:col-span-2">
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

      {showBasic && section === "all" ? (
        <div className="space-y-2 sm:col-span-2">
        <Label htmlFor={`${idPrefix}-current-status`}>Current Status</Label>
        <Input
          id={`${idPrefix}-current-status`}
          placeholder="Enter current status"
          {...register("currentStatus")}
        />
      </div>
      ) : null}
        </div>
      ) : null}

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

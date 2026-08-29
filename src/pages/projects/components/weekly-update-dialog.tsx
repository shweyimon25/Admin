import { useEffect } from "react"
import { useForm, Controller } from "react-hook-form"
import { Loader2 } from "lucide-react"
import type { Project } from "@/api-config/types"
import { useUpdateProject } from "@/api-config/queries/projects.queries"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { RichTextEditor } from "@/components/ui/rich-text-editor"
import {
  PROJECT_FIELD_META,
  projectToPayload,
  type ProjectFieldKey,
} from "@/pages/projects/schema/project.schema"
import { useToast } from "@/components/ui/toast"
import { crudToast } from "@/lib/crud-toast"

const WEEKLY_UPDATE_FIELDS: ProjectFieldKey[] = [
  "achievements",
  "nextPlans",
  "remark",
]

interface WeeklyUpdateDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  project: Project | null
  onUpdated?: (project: Project) => void
}

type WeeklyUpdateFormValues = Record<ProjectFieldKey, string>

export function WeeklyUpdateDialog({
  open,
  onOpenChange,
  project,
  onUpdated,
}: WeeklyUpdateDialogProps) {
  const { mutate: updateProject, isPending } = useUpdateProject()
  const toast = useToast()

  const { control, handleSubmit, reset } = useForm<WeeklyUpdateFormValues>({
    defaultValues: {
      achievements: "",
      nextPlans: "",
      remark: "",
    },
  })

  useEffect(() => {
    if (open && project) {
      reset({
        achievements: project.achievements ?? "",
        nextPlans: project.nextPlans ?? "",
        remark: project.remark ?? "",
      })
    }
  }, [open, project, reset])

  const onSubmit = (values: WeeklyUpdateFormValues) => {
    if (!project) return

    updateProject(
      {
        id: project.id,
        payload: projectToPayload(project, values),
      },
      {
        onSuccess: (response) => {
          toast.success(crudToast.updated("Project", project.name))
          onUpdated?.(response.data)
          onOpenChange(false)
        },
      }
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Weekly Update</DialogTitle>
          <DialogDescription>
            Update achievements, next plans, and remark for this project.
          </DialogDescription>
        </DialogHeader>

        {open && project ? (
          <form
            key={`weekly-update-${project.id}`}
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-4"
            noValidate
          >
            {WEEKLY_UPDATE_FIELDS.map((fieldName) => {
              const meta = PROJECT_FIELD_META[fieldName]
              return (
                <div key={fieldName} className="space-y-2">
                  <Label htmlFor={`weekly-update-${fieldName}`}>
                    {meta.label}
                  </Label>
                  <Controller
                    name={fieldName}
                    control={control}
                    render={({ field }) => (
                      <RichTextEditor
                        editorKey={`weekly-update-${project.id}-${fieldName}`}
                        value={field.value ?? ""}
                        onChange={field.onChange}
                        placeholder={meta.placeholder}
                      />
                    )}
                  />
                </div>
              )
            })}

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isPending}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Save changes"
                )}
              </Button>
            </DialogFooter>
          </form>
        ) : null}
      </DialogContent>
    </Dialog>
  )
}

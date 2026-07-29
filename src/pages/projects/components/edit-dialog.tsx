import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2 } from "lucide-react"
import type { Project } from "@/api-config/types"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useUpdateProject } from "@/api-config/queries/projects.queries"
import { ProjectFormFields } from "@/pages/projects/components/project-form-fields"
import {
  projectSchema,
  defaultProjectFormValues,
  projectToFormValues,
  formValuesToPayload,
  type ProjectFormValues,
} from "@/pages/projects/schema/project.schema"

interface EditProjectDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  project: Project | null
}

export function EditProjectDialog({
  open,
  onOpenChange,
  project,
}: EditProjectDialogProps) {
  const { mutate: updateProject, isPending, error } = useUpdateProject()

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProjectFormValues>({
    resolver: zodResolver(projectSchema),
    defaultValues: defaultProjectFormValues,
  })

  useEffect(() => {
    if (!open || !project) return
    reset(projectToFormValues(project))
  }, [open, project, reset])

  const onSubmit = (values: ProjectFormValues) => {
    if (!project) return

    updateProject(
      { id: project.id, payload: formValuesToPayload(values) },
      { onSuccess: () => onOpenChange(false) }
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Edit Project</DialogTitle>
          <DialogDescription>
            Update project details and delivery information.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <ProjectFormFields
            idPrefix="edit-project"
            selectKey={project?.id}
            register={register}
            control={control}
            errors={errors}
          />

          {error && (
            <p className="rounded-lg border border-danger/20 bg-danger/10 px-3 py-2.5 text-sm text-danger">
              Failed to update project. Please try again.
            </p>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isPending || !project}>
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
      </DialogContent>
    </Dialog>
  )
}

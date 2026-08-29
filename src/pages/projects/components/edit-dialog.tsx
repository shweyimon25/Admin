import { useMemo } from "react"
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
import { useToast } from "@/components/ui/toast"
import { crudToast } from "@/lib/crud-toast"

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
  const { mutate: updateProject, isPending } = useUpdateProject()
  const toast = useToast()

  const formValues = useMemo(
    () => (project ? projectToFormValues(project) : defaultProjectFormValues),
    [project]
  )

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ProjectFormValues>({
    resolver: zodResolver(projectSchema),
    defaultValues: defaultProjectFormValues,
    // Keep editors bound on open — values available before TipTap mounts.
    values: open ? formValues : defaultProjectFormValues,
  })

  const onSubmit = (values: ProjectFormValues) => {
    if (!project) return

    updateProject(
      {
        id: project.id,
        payload: {
          ...formValuesToPayload(values, {
            applyCloseStatus: true,
            previousStatus: project.status,
          }),
          // Edited only via Project Details field dialogs.
          achievements: project.achievements ?? "",
          nextPlans: project.nextPlans ?? "",
          remark: project.remark ?? "",
        },
      },
      { onSuccess: () => {
          toast.success(crudToast.updated("Project", values.name))
          onOpenChange(false)
        } }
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

        {open && project ? (
          <form
            key={`edit-project-${project.id}`}
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-4"
            noValidate
          >
            <ProjectFormFields
              idPrefix="edit-project"
              selectKey={project.id}
              register={register}
              control={control}
              errors={errors}
              showCloseSwitch
            />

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

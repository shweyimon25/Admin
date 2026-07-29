import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useCreateProject } from "@/api-config/queries/projects.queries"
import { ProjectFormFields } from "@/pages/projects/components/project-form-fields"
import {
  projectSchema,
  defaultProjectFormValues,
  formValuesToPayload,
  type ProjectFormValues,
} from "@/pages/projects/schema/project.schema"

interface CreateProjectDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CreateProjectDialog({
  open,
  onOpenChange,
}: CreateProjectDialogProps) {
  const { mutate: createProject, isPending, error } = useCreateProject()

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
    if (open) {
      reset(defaultProjectFormValues)
    }
  }, [open, reset])

  const onSubmit = (values: ProjectFormValues) => {
    createProject(formValuesToPayload(values), {
      onSuccess: () => onOpenChange(false),
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Add Project</DialogTitle>
          <DialogDescription>
            Create a new project in the portfolio.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <ProjectFormFields
            idPrefix="create-project"
            register={register}
            control={control}
            errors={errors}
          />

          {error && (
            <p className="rounded-lg border border-danger/20 bg-danger/10 px-3 py-2.5 text-sm text-danger">
              Failed to create project. Please try again.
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
            <Button type="submit" disabled={isPending}>
              {isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Creating...
                </>
              ) : (
                "Create project"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

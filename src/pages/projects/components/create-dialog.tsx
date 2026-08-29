import { useEffect, useMemo, useState } from "react"
import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useCreateProject } from "@/api-config/queries/projects.queries"
import { useProjectManagerOptions } from "@/api-config/queries/users.queries"
import { useStrategicAlignmentOptions } from "@/api-config/queries/strategic-alignments.queries"
import { useProjectResourceOptions } from "@/api-config/queries/project-resources.queries"
import { ProjectFormFields } from "@/pages/projects/components/project-form-fields"
import { ProjectCreateReview } from "@/pages/projects/components/project-create-review"
import {
  PROJECT_CREATE_STEP_COUNT,
  PROJECT_CREATE_STEP_FIELDS,
  ProjectWizardStepper,
} from "@/pages/projects/components/project-wizard-stepper"
import {
  projectSchema,
  defaultProjectFormValues,
  formValuesToPayload,
  type ProjectFormValues,
} from "@/pages/projects/schema/project.schema"
import { useToast } from "@/components/ui/toast"
import { crudToast } from "@/lib/crud-toast"

interface CreateProjectDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CreateProjectDialog({
  open,
  onOpenChange,
}: CreateProjectDialogProps) {
  const [step, setStep] = useState(1)
  const { mutate: createProject, isPending } = useCreateProject()
  const toast = useToast()
  const { data: users = [] } = useProjectManagerOptions()
  const { data: strategicAlignments = [] } = useStrategicAlignmentOptions()
  const { data: projectResources = [] } = useProjectResourceOptions()

  const {
    register,
    control,
    handleSubmit,
    reset,
    trigger,
    formState: { errors },
  } = useForm<ProjectFormValues>({
    resolver: zodResolver(projectSchema),
    defaultValues: defaultProjectFormValues,
  })

  const values = useWatch({ control })

  useEffect(() => {
    if (open) {
      reset(defaultProjectFormValues)
      setStep(1)
    }
  }, [open, reset])

  const ownerNames = useMemo(() => {
    const ids = values.ownerIds ?? []
    return users
      .filter((user) => ids.includes(user.id))
      .map((user) => user.name)
  }, [users, values.ownerIds])

  const handleClose = () => {
    onOpenChange(false)
  }

  const goNext = async () => {
    if (step === 1) {
      const valid = await trigger([...PROJECT_CREATE_STEP_FIELDS[1]])
      if (!valid) return
    }

    setStep((current) => Math.min(current + 1, PROJECT_CREATE_STEP_COUNT))
  }

  const goBack = () => {
    setStep((current) => Math.max(current - 1, 1))
  }

  const onSubmit = (formValues: ProjectFormValues) => {
    createProject(formValuesToPayload(formValues), {
      onSuccess: () => {
        toast.success(crudToast.created("Project", formValues.name))
        handleClose()
      },
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90vh] max-w-3xl flex-col gap-0 overflow-hidden p-0">
        <DialogHeader className="shrink-0 space-y-0 border-b px-6 py-5">
          <DialogTitle className="text-lg">
            {step === 3 ? "Review Project" : "Add Project"}
          </DialogTitle>
        </DialogHeader>

        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
          <ProjectWizardStepper currentStep={step} className="mb-6" />

          <form
            id="create-project-form"
            onSubmit={handleSubmit(onSubmit)}
            noValidate
          >
            {step === 1 ? (
              <ProjectFormFields
                idPrefix="create-project"
                register={register}
                control={control}
                errors={errors}
                section="basic"
              />
            ) : null}

            {step === 2 ? (
              <ProjectFormFields
                idPrefix="create-project"
                register={register}
                control={control}
                errors={errors}
                section="alignment"
              />
            ) : null}

            {step === 3 ? (
              <ProjectCreateReview
                values={
                  {
                    ...defaultProjectFormValues,
                    ...values,
                  } as ProjectFormValues
                }
                ownerNames={ownerNames}
                strategicAlignments={strategicAlignments}
                projectResources={projectResources}
              />
            ) : null}
          </form>
        </div>

        <DialogFooter className="shrink-0 gap-2 border-t bg-muted/20 px-6 py-4 sm:justify-between">
          <div>
            {step > 1 ? (
              <Button
                type="button"
                variant="outline"
                onClick={goBack}
                disabled={isPending}
                className="gap-1.5"
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </Button>
            ) : (
              <Button
                type="button"
                variant="outline"
                onClick={handleClose}
                disabled={isPending}
              >
                Cancel
              </Button>
            )}
          </div>

          <div className="flex gap-2">
            {step < PROJECT_CREATE_STEP_COUNT ? (
              <Button type="button" onClick={goNext} className="gap-1.5">
                {step === 1 ? "Next" : "Review"}
                <ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button
                type="button"
                onClick={handleSubmit(onSubmit)}
                disabled={isPending}
                className="min-w-[140px]"
              >
                {isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Creating...
                  </>
                ) : (
                  "Create Project"
                )}
              </Button>
            )}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

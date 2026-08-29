import { useEffect } from "react"
import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useCreateProjectResource } from "@/api-config/queries/project-resources.queries"
import { ProjectResourceIconPicker } from "@/pages/project-resources/components/icon-picker"
import {
  projectResourceSchema,
  defaultProjectResourceFormValues,
  type ProjectResourceFormValues,
} from "@/pages/project-resources/schema/project-resource.schema"
import { cn } from "@/lib/utils"
import { useToast } from "@/components/ui/toast"
import { crudToast } from "@/lib/crud-toast"

interface CreateProjectResourceDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess?: () => void
}

export function CreateProjectResourceDialog({
  open,
  onOpenChange,
  onSuccess,
}: CreateProjectResourceDialogProps) {
  const { mutate: createItem, isPending } = useCreateProjectResource()
  const toast = useToast()

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProjectResourceFormValues>({
    resolver: zodResolver(projectResourceSchema),
    defaultValues: defaultProjectResourceFormValues,
  })

  useEffect(() => {
    if (open) {
      reset(defaultProjectResourceFormValues)
    }
  }, [open, reset])

  const onSubmit = (values: ProjectResourceFormValues) => {
    createItem(
      {
        icon: values.icon.trim(),
        name: values.name.trim(),
        roles: values.roles?.trim() || null,
      },
      {
        onSuccess: () => {
          toast.success(
            crudToast.created("Project resource", values.name.trim())
          )
          onSuccess?.()
          onOpenChange(false)
        },
      }
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Add Project Resource</DialogTitle>
          <DialogDescription>
            Create a new project resource with icon, name, and roles.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <Controller
            name="icon"
            control={control}
            render={({ field }) => (
              <ProjectResourceIconPicker
                id="create-pr-icon"
                value={field.value}
                onChange={field.onChange}
                error={errors.icon?.message}
              />
            )}
          />

          <div className="space-y-2">
            <Label htmlFor="create-pr-name">Name</Label>
            <Input
              id="create-pr-name"
              placeholder="Project resource name"
              className={cn(errors.name && "border-danger")}
              {...register("name")}
            />
            {errors.name && (
              <p className="text-sm text-danger">{errors.name.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="create-pr-roles">Roles</Label>
            <Input
              id="create-pr-roles"
              placeholder="Optional roles"
              className={cn(errors.roles && "border-danger")}
              {...register("roles")}
            />
            {errors.roles && (
              <p className="text-sm text-danger">{errors.roles.message}</p>
            )}
          </div>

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
                "Create"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

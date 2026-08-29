import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2 } from "lucide-react"
import type { ProjectResource } from "@/api-config/types"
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
import { useUpdateProjectResource } from "@/api-config/queries/project-resources.queries"
import { ProjectResourceIconPicker } from "@/pages/project-resources/components/icon-picker"
import {
  PROJECT_RESOURCE_ICON_SLUGS,
  type ProjectResourceIconSlug,
} from "@/pages/project-resources/constants/project-resource-icons"
import {
  projectResourceSchema,
  type ProjectResourceFormValues,
} from "@/pages/project-resources/schema/project-resource.schema"
import { cn } from "@/lib/utils"
import { useToast } from "@/components/ui/toast"
import { crudToast } from "@/lib/crud-toast"

function resolveIconSlug(icon: string): ProjectResourceIconSlug {
  return PROJECT_RESOURCE_ICON_SLUGS.includes(icon as ProjectResourceIconSlug)
    ? (icon as ProjectResourceIconSlug)
    : "software-engineering"
}

interface EditProjectResourceDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  item: ProjectResource | null
}

export function EditProjectResourceDialog({
  open,
  onOpenChange,
  item,
}: EditProjectResourceDialogProps) {
  const { mutate: updateItem, isPending } = useUpdateProjectResource()
  const toast = useToast()

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ProjectResourceFormValues>({
    resolver: zodResolver(projectResourceSchema),
    values: item
      ? {
          icon: resolveIconSlug(item.icon),
          name: item.name,
          roles: item.roles ?? "",
        }
      : undefined,
  })

  const onSubmit = (values: ProjectResourceFormValues) => {
    if (!item) return

    updateItem(
      {
        id: item.id,
        payload: {
          icon: values.icon.trim(),
          name: values.name.trim(),
          roles: values.roles?.trim() || null,
        },
      },
      {
        onSuccess: () => {
          toast.success(
            crudToast.updated("Project resource", values.name.trim())
          )
          onOpenChange(false)
        },
      }
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Edit Project Resource</DialogTitle>
          <DialogDescription>
            Update icon, name, and roles.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <Controller
            name="icon"
            control={control}
            render={({ field }) => (
              <ProjectResourceIconPicker
                id="edit-pr-icon"
                value={field.value}
                onChange={field.onChange}
                error={errors.icon?.message}
              />
            )}
          />

          <div className="space-y-2">
            <Label htmlFor="edit-pr-name">Name</Label>
            <Input
              id="edit-pr-name"
              placeholder="Project resource name"
              className={cn(errors.name && "border-danger")}
              {...register("name")}
            />
            {errors.name && (
              <p className="text-sm text-danger">{errors.name.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-pr-roles">Roles</Label>
            <Input
              id="edit-pr-roles"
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
            <Button type="submit" disabled={isPending || !item}>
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

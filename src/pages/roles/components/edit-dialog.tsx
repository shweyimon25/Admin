import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2 } from "lucide-react"
import type { Role } from "@/api-config/types"
import { Button } from "@/components/ui/button"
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useUpdateRole } from "@/api-config/queries/roles.queries"
import {
  updateRoleSchema,
  PERMISSION_OPTIONS,
  getRolePermissionValue,
  type UpdateRoleFormValues,
} from "@/pages/roles/schema/role.schema"
import { cn } from "@/lib/utils"

interface EditRoleDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  role: Role | null
}

export function EditRoleDialog({ open, onOpenChange, role }: EditRoleDialogProps) {
  const { mutate: updateRole, isPending, error } = useUpdateRole()

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<UpdateRoleFormValues>({
    resolver: zodResolver(updateRoleSchema),
    values: role
      ? {
          name: role.name,
          description: role.description,
          permission: getRolePermissionValue(role.permission),
        }
      : undefined,
  })

  const onSubmit = (values: UpdateRoleFormValues) => {
    if (!role) return

    updateRole(
      {
        id: role.id,
        payload: {
          name: values.name,
          description: values.description,
          ...(values.permission ? { permission: values.permission } : {}),
        },
      },
      { onSuccess: () => onOpenChange(false) }
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Edit Role</DialogTitle>
          <DialogDescription>
            Update role name, description, and permission level.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="space-y-2">
            <Label htmlFor="edit-role-name">Name</Label>
            <Input
              id="edit-role-name"
              placeholder="Role name"
              className={cn(errors.name && "border-danger")}
              {...register("name")}
            />
            {errors.name && (
              <p className="text-sm text-danger">{errors.name.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-role-description">Description</Label>
            <Input
              id="edit-role-description"
              placeholder="Role description"
              className={cn(errors.description && "border-danger")}
              {...register("description")}
            />
            {errors.description && (
              <p className="text-sm text-danger">{errors.description.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label>Permission</Label>
            <Controller
              name="permission"
              control={control}
              render={({ field }) => (
                <Select
                  key={role?.id}
                  value={field.value}
                  onValueChange={field.onChange}
                >
                  <SelectTrigger className={cn(errors.permission && "border-danger")}>
                    <SelectValue placeholder="Select permission" />
                  </SelectTrigger>
                  <SelectContent>
                    {PERMISSION_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.permission && (
              <p className="text-sm text-danger">{errors.permission.message}</p>
            )}
          </div>

          {error && (
            <p className="rounded-lg border border-danger/20 bg-danger/10 px-3 py-2.5 text-sm text-danger">
              Failed to update role. Please try again.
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
            <Button type="submit" disabled={isPending || !role}>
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

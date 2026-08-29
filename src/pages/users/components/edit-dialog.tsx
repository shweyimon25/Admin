import { useEffect, useMemo } from "react"
import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2 } from "lucide-react"
import type { User } from "@/api-config/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { PasswordInput } from "@/components/ui/password-input"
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
import { useRoleOptions } from "@/api-config/queries/roles.queries"
import { useUpdateUser } from "@/api-config/queries/users.queries"
import {
  updateUserSchema,
  type UpdateUserFormValues,
} from "@/pages/users/schema/user.schema"
import { cn } from "@/lib/utils"
import { useToast } from "@/components/ui/toast"
import { crudToast } from "@/lib/crud-toast"

interface EditUserDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  user: User | null
}

export function EditUserDialog({ open, onOpenChange, user }: EditUserDialogProps) {
  const { data: roles = [], isLoading: rolesLoading } = useRoleOptions()
  const { mutate: updateUser, isPending } = useUpdateUser()
  const toast = useToast()

  const roleOptions = useMemo(() => {
    if (!user?.role) return roles
    if (roles.some((role) => role.id === user.role.id)) return roles
    return [
      {
        id: user.role.id,
        name: user.role.name,
        description: "",
        permission: "",
        createdAt: "",
        updatedAt: "",
      },
      ...roles,
    ]
  }, [roles, user])

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<UpdateUserFormValues>({
    resolver: zodResolver(updateUserSchema),
    defaultValues: {
      name: "",
      employeeId: "",
      email: "",
      roleId: 0,
      status: "ACTIVE",
      password: "",
      passwordConfirm: "",
    },
  })

  useEffect(() => {
    if (!open || !user) return

    reset({
      name: user.name,
      employeeId: user.employeeId,
      email: user.email,
      roleId: user.role.id,
      status: user.status.toUpperCase() as "ACTIVE" | "INACTIVE",
      password: "",
      passwordConfirm: "",
    })
  }, [open, user, reset])

  const onSubmit = (values: UpdateUserFormValues) => {
    if (!user) return

    updateUser(
      {
        id: user.id,
        payload: {
          name: values.name,
          employeeId: values.employeeId,
          email: values.email,
          roleId: values.roleId,
          status: values.status,
          ...(values.password ? { password: values.password } : {}),
          ...(values.passwordConfirm
            ? { passwordConfirm: values.passwordConfirm }
            : {}),
        },
      },
      { onSuccess: () => {
          toast.success(crudToast.updated("User", values.name))
          onOpenChange(false)
        } }
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Edit User</DialogTitle>
          <DialogDescription>
            Update user account details and permissions.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="edit-user-name">Name</Label>
              <Input
                id="edit-user-name"
                placeholder="Full name"
                className={cn(errors.name && "border-danger")}
                {...register("name")}
              />
              {errors.name && (
                <p className="text-sm text-danger">{errors.name.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-user-employee-id">Employee ID</Label>
              <Input
                id="edit-user-employee-id"
                placeholder="00001"
                className={cn(errors.employeeId && "border-danger")}
                {...register("employeeId")}
              />
              {errors.employeeId && (
                <p className="text-sm text-danger">{errors.employeeId.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-user-email">Email</Label>
              <Input
                id="edit-user-email"
                type="email"
                placeholder="user@ayabank.com"
                className={cn(errors.email && "border-danger")}
                {...register("email")}
              />
              {errors.email && (
                <p className="text-sm text-danger">{errors.email.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label>Role</Label>
              <Controller
                name="roleId"
                control={control}
                render={({ field }) => (
                  <Select
                    key={`edit-user-role-${user?.id ?? "new"}-${field.value}-${roleOptions.length}`}
                    value={field.value > 0 ? String(field.value) : undefined}
                    onValueChange={(value) => field.onChange(Number(value))}
                    disabled={rolesLoading}
                  >
                    <SelectTrigger className={cn(errors.roleId && "border-danger")}>
                      <SelectValue placeholder="Select role" />
                    </SelectTrigger>
                    <SelectContent>
                      {roleOptions.map((role) => (
                        <SelectItem key={role.id} value={String(role.id)}>
                          {role.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.roleId && (
                <p className="text-sm text-danger">{errors.roleId.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label>Status</Label>
              <Controller
                name="status"
                control={control}
                render={({ field }) => (
                  <Select
                    key={`edit-user-status-${user?.id ?? "new"}-${field.value}`}
                    value={field.value}
                    onValueChange={field.onChange}
                  >
                    <SelectTrigger className={cn(errors.status && "border-danger")}>
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ACTIVE">Active</SelectItem>
                      <SelectItem value="INACTIVE">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.status && (
                <p className="text-sm text-danger">{errors.status.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-user-password">Password (optional)</Label>
              <PasswordInput
                id="edit-user-password"
                placeholder="Leave blank to keep current"
                className={cn(errors.password && "border-danger")}
                autoComplete="new-password"
                {...register("password")}
              />
              {errors.password && (
                <p className="text-sm text-danger">{errors.password.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-user-password-confirm">
                Confirm Password (optional)
              </Label>
              <PasswordInput
                id="edit-user-password-confirm"
                placeholder="Confirm password"
                className={cn(errors.passwordConfirm && "border-danger")}
                autoComplete="new-password"
                {...register("passwordConfirm")}
              />
              {errors.passwordConfirm && (
                <p className="text-sm text-danger">
                  {errors.passwordConfirm.message}
                </p>
              )}
            </div>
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
            <Button type="submit" disabled={isPending || !user}>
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

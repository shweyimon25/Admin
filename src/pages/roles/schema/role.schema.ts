import { z } from "zod"

export const PERMISSION_OPTIONS = [
  { value: "FULL_CONTROL", label: "Full Control" },
  { value: "PROJECT_MANAGEMENT", label: "Project Management" },
] as const

export const permissionValues = PERMISSION_OPTIONS.map((option) => option.value)

export const roleSchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().min(1, "Description is required"),
  permission: z.enum(permissionValues, {
    message: "Permission is required",
  }),
})

export const updateRoleSchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().min(1, "Description is required"),
  permission: z.enum(permissionValues).optional(),
})

export type RoleFormValues = z.infer<typeof roleSchema>
export type UpdateRoleFormValues = z.infer<typeof updateRoleSchema>

export function getRolePermissionValue(
  permission: string
): UpdateRoleFormValues["permission"] {
  return PERMISSION_OPTIONS.find((option) => option.value === permission)?.value
}

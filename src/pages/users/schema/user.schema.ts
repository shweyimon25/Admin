import { z } from "zod"

const userFormFields = {
  name: z.string().min(1, "Name is required"),
  employeeId: z.string().min(1, "Employee ID is required"),
  email: z
    .string()
    .min(1, "Email is required")
    .email("Please enter a valid email address"),
  roleId: z.number().min(1, "Role is required"),
  status: z.enum(["ACTIVE", "INACTIVE"], {
    message: "Status is required",
  }),
  password: z.string().optional(),
  passwordConfirm: z.string().optional(),
}

export const createUserSchema = z
  .object({
    ...userFormFields,
    password: z.string().min(1, "Password is required"),
    passwordConfirm: z.string().min(1, "Please confirm password"),
  })
  .refine((data) => data.password === data.passwordConfirm, {
    message: "Passwords do not match",
    path: ["passwordConfirm"],
  })

export const updateUserSchema = z
  .object(userFormFields)
  .refine(
    (data) => {
      if (!data.password && !data.passwordConfirm) return true
      return data.password === data.passwordConfirm
    },
    {
      message: "Passwords do not match",
      path: ["passwordConfirm"],
    }
  )

export type CreateUserFormValues = z.infer<typeof createUserSchema>
export type UpdateUserFormValues = z.infer<typeof updateUserSchema>

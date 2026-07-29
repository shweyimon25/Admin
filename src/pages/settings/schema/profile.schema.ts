import { z } from "zod"

export const profileSchema = z
  .object({
    name: z.string().min(1, "Name is required"),
    email: z
      .string()
      .min(1, "Email is required")
      .email("Please enter a valid email address"),
    employeeId: z.string().min(1, "Employee ID is required"),
    password: z.string().optional(),
    passwordConfirm: z.string().optional(),
  })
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

export type ProfileFormValues = z.infer<typeof profileSchema>

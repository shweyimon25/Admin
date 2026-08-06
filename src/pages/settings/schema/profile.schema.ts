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
  .superRefine((data, ctx) => {
    const password = data.password?.trim() ?? ""
    const passwordConfirm = data.passwordConfirm?.trim() ?? ""

    if (!password && !passwordConfirm) return

    if (password && !passwordConfirm) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Confirm password is required",
        path: ["passwordConfirm"],
      })
      return
    }

    if (password !== passwordConfirm) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Passwords do not match",
        path: ["passwordConfirm"],
      })
    }
  })

export type ProfileFormValues = z.infer<typeof profileSchema>


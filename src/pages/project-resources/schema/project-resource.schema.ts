import { z } from "zod"
import { PROJECT_RESOURCE_ICON_SLUGS } from "@/pages/project-resources/constants/project-resource-icons"

export const projectResourceSchema = z.object({
  icon: z.enum(PROJECT_RESOURCE_ICON_SLUGS, { message: "Select an icon" }),
  name: z.string().min(1, "Name is required"),
  roles: z.string().optional(),
})

export type ProjectResourceFormValues = z.infer<typeof projectResourceSchema>

export const defaultProjectResourceFormValues: ProjectResourceFormValues = {
  icon: "software-engineering",
  name: "",
  roles: "",
}

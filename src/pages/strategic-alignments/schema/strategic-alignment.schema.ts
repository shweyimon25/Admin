import { z } from "zod"
import { STRATEGIC_ALIGNMENT_ICON_SLUGS } from "@/pages/strategic-alignments/constants/strategic-alignment-icons"

export const strategicAlignmentSchema = z.object({
  icon: z.enum(STRATEGIC_ALIGNMENT_ICON_SLUGS, {
    message: "Select an icon",
  }),
  name: z.string().min(1, "Name is required"),
  description: z.string().optional(),
})

export type StrategicAlignmentFormValues = z.infer<
  typeof strategicAlignmentSchema
>

export const defaultStrategicAlignmentFormValues: StrategicAlignmentFormValues =
  {
    icon: "digital-transformation",
    name: "",
    description: "",
  }

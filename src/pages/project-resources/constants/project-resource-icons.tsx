import {
  BarChart3,
  Bug,
  CircleDot,
  Code,
  Database,
  PenTool,
} from "lucide-react"

export const PROJECT_RESOURCE_ICONS = [
  { slug: "software-engineering", label: "Software Engineering", Icon: Code },
  { slug: "ui-ux-design", label: "UI/UX Design", Icon: PenTool },
  { slug: "quality-assurance", label: "Quality Assurance", Icon: Bug },
  {
    slug: "product-management",
    label: "Product Management",
    Icon: BarChart3,
  },
  { slug: "data-engineering", label: "Data Engineering", Icon: Database },
] as const

export type ProjectResourceIconSlug =
  (typeof PROJECT_RESOURCE_ICONS)[number]["slug"]

export const PROJECT_RESOURCE_ICON_SLUGS = PROJECT_RESOURCE_ICONS.map(
  (item) => item.slug
) as [ProjectResourceIconSlug, ...ProjectResourceIconSlug[]]

const iconBySlug = new Map(
  PROJECT_RESOURCE_ICONS.map((item) => [item.slug, item])
)

export function getProjectResourceIcon(slug: string | null | undefined) {
  if (!slug) return null
  return iconBySlug.get(slug as ProjectResourceIconSlug) ?? null
}

export function ProjectResourceIcon({
  slug,
  className,
}: {
  slug: string
  className?: string
}) {
  const icon = getProjectResourceIcon(slug)
  const Icon = icon?.Icon ?? CircleDot
  return <Icon className={className} aria-hidden />
}

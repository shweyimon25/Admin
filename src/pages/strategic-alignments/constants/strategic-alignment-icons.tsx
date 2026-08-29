import {
  Award,
  CircleDot,
  CreditCard,
  Database,
  HeartHandshake,
  Landmark,
  Shield,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  UsersRound,
} from "lucide-react"

export const STRATEGIC_ALIGNMENT_ICONS = [
  {
    slug: "digital-transformation",
    label: "Digital Transformation",
    Icon: Sparkles,
  },
  {
    slug: "customer-experience",
    label: "Customer Experience",
    Icon: HeartHandshake,
  },
  {
    slug: "data-platform",
    label: "Data Platform",
    Icon: Database,
  },
  {
    slug: "risk-compliance",
    label: "Risk & Compliance",
    Icon: ShieldCheck,
  },
  {
    slug: "service-excellence",
    label: "Service Excellence",
    Icon: Award,
  },
  {
    slug: "payments-modernization",
    label: "Payments Modernization",
    Icon: CreditCard,
  },
  {
    slug: "people-operations",
    label: "People Operations",
    Icon: UsersRound,
  },
  {
    slug: "cyber-resilience",
    label: "Cyber Resilience",
    Icon: Shield,
  },
  {
    slug: "credit-growth",
    label: "Credit Growth",
    Icon: TrendingUp,
  },
  {
    slug: "open-banking",
    label: "Open Banking",
    Icon: Landmark,
  },
] as const

export type StrategicAlignmentIconSlug =
  (typeof STRATEGIC_ALIGNMENT_ICONS)[number]["slug"]

export const STRATEGIC_ALIGNMENT_ICON_SLUGS = STRATEGIC_ALIGNMENT_ICONS.map(
  (item) => item.slug
) as [StrategicAlignmentIconSlug, ...StrategicAlignmentIconSlug[]]

const iconBySlug = new Map(
  STRATEGIC_ALIGNMENT_ICONS.map((item) => [item.slug, item])
)

export function getStrategicAlignmentIcon(slug: string | null | undefined) {
  if (!slug) return null
  return iconBySlug.get(slug as StrategicAlignmentIconSlug) ?? null
}

interface StrategicAlignmentIconProps {
  slug: string
  className?: string
}

export function StrategicAlignmentIcon({
  slug,
  className,
}: StrategicAlignmentIconProps) {
  const icon = getStrategicAlignmentIcon(slug)
  const Icon = icon?.Icon ?? CircleDot
  return <Icon className={className} aria-hidden />
}

export type BreadcrumbItem = {
  label: string
  href?: string
}

const ROUTE_LABELS: Record<string, string> = {
  users: "Users",
  roles: "Roles",
  projects: "Projects",
  help: "Help Center",
  settings: "Settings",
  appearance: "Appearance",
}

function formatSegment(segment: string) {
  return segment
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ")
}

export function getBreadcrumbs(pathname: string): BreadcrumbItem[] {
  const normalized = pathname.replace(/\/$/, "") || "/"

  if (normalized === "/") {
    return [{ label: "Dashboard" }]
  }

  const items: BreadcrumbItem[] = [{ label: "Dashboard", href: "/" }]
  const segments = normalized.split("/").filter(Boolean)
  let path = ""

  for (let i = 0; i < segments.length; i++) {
    const segment = segments[i]
    path += `/${segment}`
    const isLast = i === segments.length - 1

    if (segment === "settings" && isLast) {
      items.push({ label: "Settings", href: "/settings" })
      items.push({ label: "Profile" })
      break
    }

    const label = ROUTE_LABELS[segment] ?? formatSegment(segment)
    items.push(isLast ? { label } : { label, href: path })
  }

  return items
}

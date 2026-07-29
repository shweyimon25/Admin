import { Badge } from "@/components/ui/badge"
import type { ProjectOwner } from "@/api-config/services/projects.service"
import { cn } from "@/lib/utils"

function getOwnerInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "?"
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

function getOwnerAccent(id: number) {
  const accents = [
    "bg-rose-500/15 text-rose-700 dark:text-rose-300",
    "bg-sky-500/15 text-sky-700 dark:text-sky-300",
    "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
    "bg-amber-500/15 text-amber-700 dark:text-amber-300",
    "bg-violet-500/15 text-violet-700 dark:text-violet-300",
  ]
  return accents[id % accents.length]
}

interface ProjectOwnerChipsProps {
  owners: ProjectOwner[]
  userNameById?: Map<number, string>
  /** Show all owners in the details dialog; table shows 2 + overflow. */
  showAll?: boolean
  className?: string
}

export function ProjectOwnerChips({
  owners,
  userNameById,
  showAll = false,
  className,
}: ProjectOwnerChipsProps) {
  const resolved = owners.map((owner) => ({
    id: owner.id,
    name:
      owner.name ||
      userNameById?.get(owner.id) ||
      `User #${owner.id}`,
  }))

  if (resolved.length === 0) {
    return <span className="text-muted-foreground">—</span>
  }

  const visibleOwners = showAll ? resolved : resolved.slice(0, 2)
  const remaining = resolved.length - visibleOwners.length
  const allNames = resolved.map((owner) => owner.name).join(", ")

  return (
    <div className={cn("min-w-0", className)} title={allNames}>
      <div className="flex flex-wrap items-center gap-1.5">
        {visibleOwners.map((owner) => (
          <div
            key={owner.id}
            className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-border/80 bg-muted/40 py-0.5 pl-0.5 pr-2.5"
          >
            <span
              className={cn(
                "flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold",
                getOwnerAccent(owner.id)
              )}
            >
              {getOwnerInitials(owner.name)}
            </span>
            <span className="truncate text-xs font-medium text-foreground">
              {owner.name}
            </span>
          </div>
        ))}
        {remaining > 0 && (
          <Badge
            variant="outline"
            className="h-7 rounded-full border-dashed px-2.5 text-[11px] font-medium text-muted-foreground"
          >
            +{remaining}
          </Badge>
        )}
      </div>
    </div>
  )
}

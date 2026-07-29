import { ProjectsTable } from "@/pages/projects/components/table"

export function ProjectsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Projects
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Track project portfolio status, progress, and delivery stages.
        </p>
      </div>

      <ProjectsTable />
    </div>
  )
}

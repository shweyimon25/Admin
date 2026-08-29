import { ProjectResourcesTable } from "@/pages/project-resources/components/table"

export function ProjectResourcesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Project Resources
        </h1>
      </div>
      <ProjectResourcesTable />
    </div>
  )
}

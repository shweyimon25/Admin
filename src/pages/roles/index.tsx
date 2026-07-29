import { RolesTable } from "@/pages/roles/components/table"

export function RolesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Roles
        </h1>
      </div>

      <RolesTable />
    </div>
  )
}

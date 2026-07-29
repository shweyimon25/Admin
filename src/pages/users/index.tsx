import { UsersTable } from "@/pages/users/components/table"

export function UsersPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Users
        </h1>
      </div>

      <UsersTable />
    </div>
  )
}

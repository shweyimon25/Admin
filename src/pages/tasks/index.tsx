import { TasksTable } from "@/pages/tasks/components/table"

export function TasksPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Tasks
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Track project tasks, TAC checkpoints, and completion progress.
        </p>
      </div>

      <TasksTable />
    </div>
  )
}

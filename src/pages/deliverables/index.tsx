import { DeliverablesTable } from "@/pages/deliverables/components/table"

export function DeliverablesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Deliverables
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Track project deliverables, TAC checkpoints, and completion progress.
        </p>
      </div>

      <DeliverablesTable />
    </div>
  )
}

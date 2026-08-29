import { StrategicAlignmentsTable } from "@/pages/strategic-alignments/components/table"

export function StrategicAlignmentsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Strategic Alignments
        </h1>
      </div>

      <StrategicAlignmentsTable />
    </div>
  )
}

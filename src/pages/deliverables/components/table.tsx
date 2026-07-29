import { useEffect, useState } from "react"
import { Package, SlidersHorizontal } from "lucide-react"
import type { Deliverable, DeliverableListParams } from "@/api-config/types"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  DataTable,
  DataTableFilterPanel,
  FilterField,
} from "@/components/data-table"
import { useDeliverables } from "@/api-config/queries/deliverables.queries"
import { useProjectOptions } from "@/api-config/queries/projects.queries"
import { getDeliverableColumns } from "@/pages/deliverables/components/table-columns"
import { CreateDeliverableDialog } from "@/pages/deliverables/components/create-dialog"
import { EditDeliverableDialog } from "@/pages/deliverables/components/edit-dialog"
import { ViewDeliverableDialog } from "@/pages/deliverables/components/view-dialog"
import { DeleteDeliverableDialog } from "@/pages/deliverables/components/delete-dialog"
import { STATUS_FILTER_OPTIONS } from "@/pages/projects/schema/project.constants"
import { cn } from "@/lib/utils"

const EMPTY_FILTERS = {
  deliverable: "",
  tac: "",
  projectId: "all",
  status: "all",
}

export function DeliverablesTable() {
  const [showFilters, setShowFilters] = useState(true)
  const [draftFilters, setDraftFilters] = useState(EMPTY_FILTERS)
  const [appliedFilters, setAppliedFilters] = useState(EMPTY_FILTERS)
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 })
  const [createDialogOpen, setCreateDialogOpen] = useState(false)
  const [viewDialogOpen, setViewDialogOpen] = useState(false)
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [viewingDeliverable, setViewingDeliverable] =
    useState<Deliverable | null>(null)
  const [editingDeliverable, setEditingDeliverable] = useState<Deliverable | null>(
    null
  )
  const [deletingDeliverable, setDeletingDeliverable] =
    useState<Deliverable | null>(null)

  const { data: projects = [] } = useProjectOptions()

  useEffect(() => {
    setPagination((prev) => ({ ...prev, pageIndex: 0 }))
  }, [appliedFilters])

  const queryParams: DeliverableListParams = {
    page: pagination.pageIndex + 1,
    perPage: pagination.pageSize,
    deliverable: appliedFilters.deliverable || undefined,
    tac: appliedFilters.tac || undefined,
    projectId:
      appliedFilters.projectId !== "all" ? appliedFilters.projectId : undefined,
    status: appliedFilters.status !== "all" ? appliedFilters.status : undefined,
  }

  const { data, isLoading, isError, error } = useDeliverables(queryParams)

  const deliverables = data?.data ?? []
  const meta = data?.meta

  const updateDraft = (key: keyof typeof EMPTY_FILTERS, value: string) => {
    setDraftFilters((prev) => ({ ...prev, [key]: value }))
  }

  const handleSearch = () => {
    setAppliedFilters({ ...draftFilters })
  }

  const handleClear = () => {
    setDraftFilters(EMPTY_FILTERS)
    setAppliedFilters(EMPTY_FILTERS)
    setPagination((prev) => ({ ...prev, pageIndex: 0 }))
  }

  const handleCreate = () => {
    setCreateDialogOpen(true)
  }

  const handleView = (deliverable: Deliverable) => {
    setViewingDeliverable(deliverable)
    setViewDialogOpen(true)
  }

  const handleEdit = (deliverable: Deliverable) => {
    setEditingDeliverable(deliverable)
    setEditDialogOpen(true)
  }

  const handleDelete = (deliverable: Deliverable) => {
    setDeletingDeliverable(deliverable)
    setDeleteDialogOpen(true)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-end gap-2">
        <Button
          variant="outline"
          className={cn("h-10 gap-2", showFilters && "border-primary text-primary")}
          onClick={() => setShowFilters((prev) => !prev)}
        >
          <SlidersHorizontal className="h-4 w-4" />
          Filter
        </Button>
        <Button className="h-10 gap-2" onClick={handleCreate}>
          <Package className="h-4 w-4" />
          Add Deliverable
        </Button>
      </div>

      {showFilters && (
        <DataTableFilterPanel
          footer={
            <>
              <Button variant="ghost" onClick={handleClear}>
                Clear filters
              </Button>
              <Button onClick={handleSearch}>Search</Button>
            </>
          }
        >
          <FilterField label="Deliverable">
            <Input
              placeholder="Enter deliverable"
              className="h-10 bg-background"
              value={draftFilters.deliverable}
              onChange={(e) => updateDraft("deliverable", e.target.value)}
            />
          </FilterField>

          <FilterField label="TAC">
            <Input
              type="date"
              className="h-10 bg-background"
              value={draftFilters.tac}
              onChange={(e) => updateDraft("tac", e.target.value)}
            />
          </FilterField>

          <FilterField label="Project">
            <Select
              value={draftFilters.projectId}
              onValueChange={(value) => updateDraft("projectId", value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select project" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                {projects.map((project) => (
                  <SelectItem key={project.id} value={String(project.id)}>
                    {project.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FilterField>

          <FilterField label="Status">
            <Select
              value={draftFilters.status}
              onValueChange={(value) => updateDraft("status", value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                {STATUS_FILTER_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FilterField>
        </DataTableFilterPanel>
      )}

      {isError ? (
        <div className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-8 text-center">
          <p className="text-sm font-medium text-destructive">
            Failed to load deliverables
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {error instanceof Error ? error.message : "Something went wrong."}
          </p>
        </div>
      ) : (
        <DataTable
          columns={getDeliverableColumns(pagination.pageIndex, pagination.pageSize, {
            onView: handleView,
            onEdit: handleEdit,
            onDelete: handleDelete,
          })}
          data={deliverables}
          isLoading={isLoading}
          pageCount={meta?.totalPages ?? 0}
          totalCount={meta?.totalCount ?? 0}
          pagination={pagination}
          onPaginationChange={setPagination}
          emptyMessage="No deliverables found."
        />
      )}

      <CreateDeliverableDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
      />

      <ViewDeliverableDialog
        open={viewDialogOpen}
        onOpenChange={setViewDialogOpen}
        deliverable={viewingDeliverable}
      />

      <EditDeliverableDialog
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        deliverable={editingDeliverable}
      />

      <DeleteDeliverableDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        deliverable={deletingDeliverable}
      />
    </div>
  )
}

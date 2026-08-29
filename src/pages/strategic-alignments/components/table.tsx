import { useEffect, useState } from "react"
import type {
  StrategicAlignment,
  StrategicAlignmentListParams,
} from "@/api-config/types"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  DataTable,
  DataTableActionBar,
  DataTableFilterPanel,
  FilterField,
} from "@/components/data-table"
import { useStrategicAlignments } from "@/api-config/queries/strategic-alignments.queries"
import { getStrategicAlignmentColumns } from "@/pages/strategic-alignments/components/table-columns"
import { CreateStrategicAlignmentDialog } from "@/pages/strategic-alignments/components/create-dialog"
import { EditStrategicAlignmentDialog } from "@/pages/strategic-alignments/components/edit-dialog"
import { ViewStrategicAlignmentDialog } from "@/pages/strategic-alignments/components/view-dialog"
import { DeleteStrategicAlignmentDialog } from "@/pages/strategic-alignments/components/delete-dialog"
import { usePermissions } from "@/hooks/use-permissions"

const EMPTY_FILTERS = {
  name: "",
}

export function StrategicAlignmentsTable() {
  const { canManageStrategicAlignments } = usePermissions()
  const [quickSearch, setQuickSearch] = useState("")
  const [debouncedSearch, setDebouncedSearch] = useState("")
  const [showFilters, setShowFilters] = useState(true)
  const [draftFilters, setDraftFilters] = useState(EMPTY_FILTERS)
  const [appliedFilters, setAppliedFilters] = useState(EMPTY_FILTERS)
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 })
  const [createDialogOpen, setCreateDialogOpen] = useState(false)
  const [viewDialogOpen, setViewDialogOpen] = useState(false)
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [viewingItem, setViewingItem] = useState<StrategicAlignment | null>(
    null
  )
  const [editingItem, setEditingItem] = useState<StrategicAlignment | null>(
    null
  )
  const [deletingItem, setDeletingItem] = useState<StrategicAlignment | null>(
    null
  )

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(quickSearch), 300)
    return () => clearTimeout(timer)
  }, [quickSearch])

  useEffect(() => {
    setPagination((prev) => ({ ...prev, pageIndex: 0 }))
  }, [debouncedSearch, appliedFilters])

  const queryParams: StrategicAlignmentListParams = {
    page: pagination.pageIndex + 1,
    perPage: pagination.pageSize,
    name: appliedFilters.name || debouncedSearch || undefined,
  }

  const { data, isLoading, isError, error } = useStrategicAlignments(queryParams)

  const items = data?.data ?? []
  const meta = data?.meta

  const handleSearch = () => {
    setAppliedFilters({ ...draftFilters })
    setQuickSearch("")
    setDebouncedSearch("")
  }

  const handleClear = () => {
    setDraftFilters(EMPTY_FILTERS)
    setAppliedFilters(EMPTY_FILTERS)
    setQuickSearch("")
    setDebouncedSearch("")
    setPagination((prev) => ({ ...prev, pageIndex: 0 }))
  }

  return (
    <div className="space-y-6">
      <DataTableActionBar
        searchValue={quickSearch}
        onSearchChange={setQuickSearch}
        searchPlaceholder="Search by name..."
        showFilters={showFilters}
        onToggleFilters={() => setShowFilters((prev) => !prev)}
        onAdd={
          canManageStrategicAlignments
            ? () => setCreateDialogOpen(true)
            : undefined
        }
        addLabel="Add Strategic Alignment"
      />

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
          <FilterField label="Name">
            <Input
              placeholder="Enter name"
              className="h-10 bg-background"
              value={draftFilters.name}
              onChange={(e) =>
                setDraftFilters((prev) => ({ ...prev, name: e.target.value }))
              }
            />
          </FilterField>
        </DataTableFilterPanel>
      )}

      {isError ? (
        <div className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-8 text-center">
          <p className="text-sm font-medium text-destructive">
            Failed to load strategic alignments
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {error instanceof Error ? error.message : "Something went wrong."}
          </p>
        </div>
      ) : (
        <DataTable
          columns={getStrategicAlignmentColumns(
            pagination.pageIndex,
            pagination.pageSize,
            {
              onView: (item) => {
                setViewingItem(item)
                setViewDialogOpen(true)
              },
              onEdit: canManageStrategicAlignments
                ? (item) => {
                    setEditingItem(item)
                    setEditDialogOpen(true)
                  }
                : undefined,
              onDelete: canManageStrategicAlignments
                ? (item) => {
                    setDeletingItem(item)
                    setDeleteDialogOpen(true)
                  }
                : undefined,
            }
          )}
          data={items}
          isLoading={isLoading}
          pageCount={meta?.totalPages ?? 0}
          totalCount={meta?.totalCount ?? 0}
          pagination={pagination}
          onPaginationChange={setPagination}
          emptyMessage="No strategic alignments found."
        />
      )}

      {canManageStrategicAlignments && (
        <CreateStrategicAlignmentDialog
          open={createDialogOpen}
          onOpenChange={setCreateDialogOpen}
          onSuccess={() =>
            setPagination((prev) => ({ ...prev, pageIndex: 0 }))
          }
        />
      )}

      <ViewStrategicAlignmentDialog
        open={viewDialogOpen}
        onOpenChange={setViewDialogOpen}
        item={viewingItem}
      />

      {canManageStrategicAlignments && (
        <>
          <EditStrategicAlignmentDialog
            open={editDialogOpen}
            onOpenChange={setEditDialogOpen}
            item={editingItem}
          />

          <DeleteStrategicAlignmentDialog
            open={deleteDialogOpen}
            onOpenChange={setDeleteDialogOpen}
            item={deletingItem}
          />
        </>
      )}
    </div>
  )
}

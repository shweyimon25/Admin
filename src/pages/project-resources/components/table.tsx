import { useEffect, useState } from "react"
import type {
  ProjectResource,
  ProjectResourceListParams,
} from "@/api-config/types"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  DataTable,
  DataTableActionBar,
  DataTableFilterPanel,
  FilterField,
} from "@/components/data-table"
import { useProjectResources } from "@/api-config/queries/project-resources.queries"
import { getProjectResourceColumns } from "@/pages/project-resources/components/table-columns"
import { CreateProjectResourceDialog } from "@/pages/project-resources/components/create-dialog"
import { EditProjectResourceDialog } from "@/pages/project-resources/components/edit-dialog"
import { ViewProjectResourceDialog } from "@/pages/project-resources/components/view-dialog"
import { DeleteProjectResourceDialog } from "@/pages/project-resources/components/delete-dialog"
import { usePermissions } from "@/hooks/use-permissions"

const EMPTY_FILTERS = {
  name: "",
}

export function ProjectResourcesTable() {
  const { canManageProjectResources } = usePermissions()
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
  const [viewingItem, setViewingItem] = useState<ProjectResource | null>(null)
  const [editingItem, setEditingItem] = useState<ProjectResource | null>(null)
  const [deletingItem, setDeletingItem] = useState<ProjectResource | null>(null)

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(quickSearch), 300)
    return () => clearTimeout(timer)
  }, [quickSearch])

  useEffect(() => {
    setPagination((prev) => ({ ...prev, pageIndex: 0 }))
  }, [debouncedSearch, appliedFilters])

  const queryParams: ProjectResourceListParams = {
    page: pagination.pageIndex + 1,
    perPage: pagination.pageSize,
    name: appliedFilters.name || debouncedSearch || undefined,
  }

  const { data, isLoading, isError, error } = useProjectResources(queryParams)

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
          canManageProjectResources
            ? () => setCreateDialogOpen(true)
            : undefined
        }
        addLabel="Add Project Resource"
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
            Failed to load project resources
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {error instanceof Error ? error.message : "Something went wrong."}
          </p>
        </div>
      ) : (
        <DataTable
          columns={getProjectResourceColumns(
            pagination.pageIndex,
            pagination.pageSize,
            {
              onView: (item) => {
                setViewingItem(item)
                setViewDialogOpen(true)
              },
              onEdit: canManageProjectResources
                ? (item) => {
                    setEditingItem(item)
                    setEditDialogOpen(true)
                  }
                : undefined,
              onDelete: canManageProjectResources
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
          emptyMessage="No project resources found."
        />
      )}

      {canManageProjectResources && (
        <CreateProjectResourceDialog
          open={createDialogOpen}
          onOpenChange={setCreateDialogOpen}
          onSuccess={() =>
            setPagination((prev) => ({ ...prev, pageIndex: 0 }))
          }
        />
      )}

      <ViewProjectResourceDialog
        open={viewDialogOpen}
        onOpenChange={setViewDialogOpen}
        item={viewingItem}
      />

      {canManageProjectResources && (
        <>
          <EditProjectResourceDialog
            open={editDialogOpen}
            onOpenChange={setEditDialogOpen}
            item={editingItem}
          />

          <DeleteProjectResourceDialog
            open={deleteDialogOpen}
            onOpenChange={setDeleteDialogOpen}
            item={deletingItem}
          />
        </>
      )}
    </div>
  )
}

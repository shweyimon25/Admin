import { useEffect, useState } from "react"
import type { Role, RoleListParams } from "@/api-config/types"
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
  DataTableActionBar,
  DataTableFilterPanel,
  FilterField,
} from "@/components/data-table"
import { useRoles } from "@/api-config/queries/roles.queries"
import { getRoleColumns } from "@/pages/roles/components/table-columns"
import { CreateRoleDialog } from "@/pages/roles/components/create-dialog"
import { EditRoleDialog } from "@/pages/roles/components/edit-dialog"
import { ViewRoleDialog } from "@/pages/roles/components/view-dialog"
import { DeleteRoleDialog } from "@/pages/roles/components/delete-dialog"
import { PERMISSION_OPTIONS } from "@/pages/roles/schema/role.schema"
import { usePermissions } from "@/hooks/use-permissions"

const EMPTY_FILTERS = {
  name: "",
  permission: "all",
}

const PERMISSION_FILTER_OPTIONS = [
  { label: "All", value: "all" },
  ...PERMISSION_OPTIONS,
]

export function RolesTable() {
  const { canManageRoles } = usePermissions()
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
  const [viewingRole, setViewingRole] = useState<Role | null>(null)
  const [editingRole, setEditingRole] = useState<Role | null>(null)
  const [deletingRole, setDeletingRole] = useState<Role | null>(null)

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(quickSearch), 300)
    return () => clearTimeout(timer)
  }, [quickSearch])

  useEffect(() => {
    setPagination((prev) => ({ ...prev, pageIndex: 0 }))
  }, [debouncedSearch, appliedFilters])

  const queryParams: RoleListParams = {
    page: pagination.pageIndex + 1,
    perPage: pagination.pageSize,
    name: appliedFilters.name || debouncedSearch || undefined,
    permission:
      appliedFilters.permission !== "all" ? appliedFilters.permission : undefined,
  }

  const { data, isLoading, isError, error } = useRoles(queryParams)

  const roles = data?.data ?? []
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

  const handleCreate = () => {
    setCreateDialogOpen(true)
  }

  const handleView = (role: Role) => {
    setViewingRole(role)
    setViewDialogOpen(true)
  }

  const handleEdit = (role: Role) => {
    setEditingRole(role)
    setEditDialogOpen(true)
  }

  const handleDelete = (role: Role) => {
    setDeletingRole(role)
    setDeleteDialogOpen(true)
  }

  return (
    <div className="space-y-6">
      <DataTableActionBar
        searchValue={quickSearch}
        onSearchChange={setQuickSearch}
        searchPlaceholder="Search by name..."
        showFilters={showFilters}
        onToggleFilters={() => setShowFilters((prev) => !prev)}
        onAdd={canManageRoles ? handleCreate : undefined}
        addLabel="Add Role"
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

          <FilterField label="Permission">
            <Select
              value={draftFilters.permission}
              onValueChange={(value) =>
                setDraftFilters((prev) => ({ ...prev, permission: value }))
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select permission" />
              </SelectTrigger>
              <SelectContent>
                {PERMISSION_FILTER_OPTIONS.map((option) => (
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
          <p className="text-sm font-medium text-destructive">Failed to load roles</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {error instanceof Error ? error.message : "Something went wrong."}
          </p>
        </div>
      ) : (
        <DataTable
          columns={getRoleColumns(pagination.pageIndex, pagination.pageSize, {
            onView: handleView,
            onEdit: canManageRoles ? handleEdit : undefined,
            onDelete: canManageRoles ? handleDelete : undefined,
          })}
          data={roles}
          isLoading={isLoading}
          pageCount={meta?.totalPages ?? 0}
          totalCount={meta?.totalCount ?? 0}
          pagination={pagination}
          onPaginationChange={setPagination}
          emptyMessage="No roles found."
        />
      )}

      {canManageRoles && (
        <CreateRoleDialog
          open={createDialogOpen}
          onOpenChange={setCreateDialogOpen}
        />
      )}

      <ViewRoleDialog
        open={viewDialogOpen}
        onOpenChange={setViewDialogOpen}
        role={viewingRole}
      />

      {canManageRoles && (
        <>
          <EditRoleDialog
            open={editDialogOpen}
            onOpenChange={setEditDialogOpen}
            role={editingRole}
          />

          <DeleteRoleDialog
            open={deleteDialogOpen}
            onOpenChange={setDeleteDialogOpen}
            role={deletingRole}
          />
        </>
      )}
    </div>
  )
}

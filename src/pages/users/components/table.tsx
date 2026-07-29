import { useEffect, useState } from "react";
import type { User } from "@/api-config/types";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DataTable,
  DataTableActionBar,
  DataTableFilterPanel,
  FilterField,
} from "@/components/data-table";
import { useUsers } from "@/api-config/queries/users.queries";
import { getUserColumns } from "@/pages/users/components/table-columns";
import { CreateUserDialog } from "@/pages/users/components/create-dialog";
import { EditUserDialog } from "@/pages/users/components/edit-dialog";
import { ViewUserDialog } from "@/pages/users/components/view-dialog";
import { usePermissions } from "@/hooks/use-permissions";
import type { UserListParams } from "@/api-config/types";

const EMPTY_FILTERS = {
  name: "",
  email: "",
  employeeId: "",
  status: "all",
};

const STATUS_OPTIONS = [
  { label: "All", value: "all" },
  { label: "Active", value: "ACTIVE" },
  { label: "Inactive", value: "INACTIVE" },
];

export function UsersTable() {
  const { canManageUsers } = usePermissions();
  const [quickSearch, setQuickSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [showFilters, setShowFilters] = useState(true);
  const [draftFilters, setDraftFilters] = useState(EMPTY_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState(EMPTY_FILTERS);
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 });
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [viewingUser, setViewingUser] = useState<User | null>(null);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(quickSearch), 300);
    return () => clearTimeout(timer);
  }, [quickSearch]);

  useEffect(() => {
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  }, [debouncedSearch, appliedFilters]);

  const queryParams: UserListParams = {
    name: appliedFilters.name || debouncedSearch || undefined,
    email: appliedFilters.email || undefined,
    employeeId: appliedFilters.employeeId || undefined,
    status: appliedFilters.status !== "all" ? appliedFilters.status : undefined,
  };

  const { data, isLoading, isError, error } = useUsers(queryParams);

  const users = data ?? [];
  const totalCount = users.length;
  const pageCount =
    totalCount === 0 ? 0 : Math.ceil(totalCount / pagination.pageSize);
  const pagedUsers = users.slice(
    pagination.pageIndex * pagination.pageSize,
    pagination.pageIndex * pagination.pageSize + pagination.pageSize,
  );

  const handleSearch = () => {
    setAppliedFilters({ ...draftFilters });
    setQuickSearch("");
    setDebouncedSearch("");
  };

  const handleClear = () => {
    setDraftFilters(EMPTY_FILTERS);
    setAppliedFilters(EMPTY_FILTERS);
    setQuickSearch("");
    setDebouncedSearch("");
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  };

  const updateDraft = (key: keyof typeof EMPTY_FILTERS, value: string) => {
    setDraftFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleCreate = () => {
    setCreateDialogOpen(true);
  };

  const handleView = (user: User) => {
    setViewingUser(user);
    setViewDialogOpen(true);
  };

  const handleEdit = (user: User) => {
    setEditingUser(user);
    setEditDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      <DataTableActionBar
        searchValue={quickSearch}
        onSearchChange={setQuickSearch}
        searchPlaceholder="Search by name or email..."
        showFilters={showFilters}
        onToggleFilters={() => setShowFilters((prev) => !prev)}
        onAdd={canManageUsers ? handleCreate : undefined}
        addLabel="Add User"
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
              onChange={(e) => updateDraft("name", e.target.value)}
            />
          </FilterField>

          <FilterField label="Email">
            <Input
              type="email"
              placeholder="Enter email"
              className="h-10 bg-background"
              value={draftFilters.email}
              onChange={(e) => updateDraft("email", e.target.value)}
            />
          </FilterField>

          <FilterField label="Employee ID">
            <Input
              placeholder="Enter employee ID"
              className="h-10 bg-background"
              value={draftFilters.employeeId}
              onChange={(e) => updateDraft("employeeId", e.target.value)}
            />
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
                {STATUS_OPTIONS.map((option) => (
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
            Failed to load users
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {error instanceof Error ? error.message : "Something went wrong."}
          </p>
        </div>
      ) : (
        <DataTable
          columns={getUserColumns(pagination.pageIndex, pagination.pageSize, {
            onView: handleView,
            onEdit: canManageUsers ? handleEdit : undefined,
          })}
          data={pagedUsers}
          isLoading={isLoading}
          pageCount={pageCount}
          totalCount={totalCount}
          pagination={pagination}
          onPaginationChange={setPagination}
          emptyMessage="No users found."
        />
      )}

      {canManageUsers && (
        <CreateUserDialog
          open={createDialogOpen}
          onOpenChange={setCreateDialogOpen}
        />
      )}

      <ViewUserDialog
        open={viewDialogOpen}
        onOpenChange={setViewDialogOpen}
        user={viewingUser}
      />

      {canManageUsers && (
        <EditUserDialog
          open={editDialogOpen}
          onOpenChange={setEditDialogOpen}
          user={editingUser}
        />
      )}
    </div>
  );
}

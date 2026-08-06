import { useEffect, useMemo, useState } from "react"
import type { Project, ProjectListParams } from "@/api-config/types"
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
import { useProjects } from "@/api-config/queries/projects.queries"
import {
  useProjectManagerOptions,
  useUserOptions,
} from "@/api-config/queries/users.queries"
import { getProjectColumns } from "@/pages/projects/components/table-columns"
import { CreateProjectDialog } from "@/pages/projects/components/create-dialog"
import { EditProjectDialog } from "@/pages/projects/components/edit-dialog"
import { WeeklyUpdateDialog } from "@/pages/projects/components/weekly-update-dialog"
import { ViewProjectDialog } from "@/pages/projects/components/view-dialog"
import { ProjectTasksDialog } from "@/pages/projects/components/project-tasks-dialog"
import {
  EMPTY_PROJECT_FILTERS,
  RAG_FILTER_OPTIONS,
  STAGE_FILTER_OPTIONS,
  STATUS_FILTER_OPTIONS,
  type ProjectFilters,
} from "@/pages/projects/schema/project.constants"
import { usePermissions } from "@/hooks/use-permissions"

function buildQueryParams(
  pagination: { pageIndex: number; pageSize: number },
  appliedFilters: ProjectFilters,
  debouncedSearch: string
): ProjectListParams {
  const selectValue = (value: string) => (value !== "all" ? value : undefined)

  return {
    page: pagination.pageIndex + 1,
    perPage: pagination.pageSize,
    name: appliedFilters.name || debouncedSearch || undefined,
    code: appliedFilters.code || undefined,
    department: appliedFilters.department || undefined,
    projectPhase: appliedFilters.projectPhase || undefined,
    rag: selectValue(appliedFilters.rag),
    risk: appliedFilters.risk || undefined,
    strategicAlignment: appliedFilters.strategicAlignment || undefined,
    currentStatus: appliedFilters.currentStatus || undefined,
    status: selectValue(appliedFilters.status),
    stage: selectValue(appliedFilters.stage),
    ownerId: selectValue(appliedFilters.ownerId),
  }
}

export function ProjectsTable() {
  const { canCreateProject, canEditProject } = usePermissions()
  const [quickSearch, setQuickSearch] = useState("")
  const [debouncedSearch, setDebouncedSearch] = useState("")
  const [showFilters, setShowFilters] = useState(true)
  const [draftFilters, setDraftFilters] = useState(EMPTY_PROJECT_FILTERS)
  const [appliedFilters, setAppliedFilters] = useState(EMPTY_PROJECT_FILTERS)
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 })
  const [createDialogOpen, setCreateDialogOpen] = useState(false)
  const [viewDialogOpen, setViewDialogOpen] = useState(false)
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [weeklyUpdateDialogOpen, setWeeklyUpdateDialogOpen] = useState(false)
  const [tasksDialogOpen, setTasksDialogOpen] = useState(false)
  const [viewingProject, setViewingProject] = useState<Project | null>(null)
  const [editingProject, setEditingProject] = useState<Project | null>(null)
  const [weeklyUpdateProject, setWeeklyUpdateProject] =
    useState<Project | null>(null)
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(quickSearch), 300)
    return () => clearTimeout(timer)
  }, [quickSearch])

  useEffect(() => {
    setPagination((prev) => ({ ...prev, pageIndex: 0 }))
  }, [debouncedSearch, appliedFilters])

  const queryParams = buildQueryParams(pagination, appliedFilters, debouncedSearch)

  const { data, isLoading, isError, error } = useProjects(queryParams)
  const { data: users = [] } = useUserOptions()
  const { data: owners = [], isLoading: ownersLoading } =
    useProjectManagerOptions()

  const projects = data?.data ?? []
  const meta = data?.meta

  useEffect(() => {
    if (!selectedProject) return
    const fresh = projects.find((item) => item.id === selectedProject.id)
    if (!fresh) return
    if (
      fresh.status !== selectedProject.status ||
      fresh.totalPercentage !== selectedProject.totalPercentage
    ) {
      setSelectedProject(fresh)
    }
  }, [projects, selectedProject])

  const userNameById = useMemo(
    () => new Map(users.map((user) => [user.id, user.name])),
    [users]
  )

  const updateDraft = (key: keyof ProjectFilters, value: string) => {
    setDraftFilters((prev) => ({ ...prev, [key]: value }))
  }

  const handleSearch = () => {
    setAppliedFilters({ ...draftFilters })
    setQuickSearch("")
    setDebouncedSearch("")
  }

  const handleClear = () => {
    setDraftFilters(EMPTY_PROJECT_FILTERS)
    setAppliedFilters(EMPTY_PROJECT_FILTERS)
    setQuickSearch("")
    setDebouncedSearch("")
    setPagination((prev) => ({ ...prev, pageIndex: 0 }))
  }

  const handleCreate = () => {
    setCreateDialogOpen(true)
  }

  const handleView = (project: Project) => {
    setViewingProject(project)
    setViewDialogOpen(true)
  }

  const handleEdit = (project: Project) => {
    if (!canEditProject(project)) return
    setEditingProject(project)
    setEditDialogOpen(true)
  }

  const handleWeeklyUpdate = (project: Project) => {
    if (!canEditProject(project)) return
    setWeeklyUpdateProject(project)
    setWeeklyUpdateDialogOpen(true)
  }

  const handleWeeklyUpdated = (project: Project) => {
    setWeeklyUpdateProject(project)
    if (viewingProject?.id === project.id) {
      setViewingProject(project)
    }
  }

  const handleViewTasks = (project: Project) => {
    setSelectedProject(project)
    setTasksDialogOpen(true)
  }

  return (
    <div className="space-y-6">
      <DataTableActionBar
        searchValue={quickSearch}
        onSearchChange={setQuickSearch}
        searchPlaceholder="Search by name..."
        showFilters={showFilters}
        onToggleFilters={() => setShowFilters((prev) => !prev)}
        onAdd={canCreateProject ? handleCreate : undefined}
        addLabel="Add Project"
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

          <FilterField label="Code">
            <Input
              placeholder="Enter code"
              className="h-10 bg-background"
              value={draftFilters.code}
              onChange={(e) => updateDraft("code", e.target.value)}
            />
          </FilterField>

          <FilterField label="Department">
            <Input
              placeholder="Enter department"
              className="h-10 bg-background"
              value={draftFilters.department}
              onChange={(e) => updateDraft("department", e.target.value)}
            />
          </FilterField>

          <FilterField label="Project Phase">
            <Input
              placeholder="Enter project phase"
              className="h-10 bg-background"
              value={draftFilters.projectPhase}
              onChange={(e) => updateDraft("projectPhase", e.target.value)}
            />
          </FilterField>

          <FilterField label="RAG">
            <Select
              value={draftFilters.rag}
              onValueChange={(value) => updateDraft("rag", value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select RAG" />
              </SelectTrigger>
              <SelectContent>
                {RAG_FILTER_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FilterField>

          <FilterField label="Risk">
            <Input
              placeholder="Enter risk"
              className="h-10 bg-background"
              value={draftFilters.risk}
              onChange={(e) => updateDraft("risk", e.target.value)}
            />
          </FilterField>

          <FilterField label="Strategic Alignment">
            <Input
              placeholder="Enter strategic alignment"
              className="h-10 bg-background"
              value={draftFilters.strategicAlignment}
              onChange={(e) =>
                updateDraft("strategicAlignment", e.target.value)
              }
            />
          </FilterField>

          <FilterField label="Current Status">
            <Input
              placeholder="Enter current status"
              className="h-10 bg-background"
              value={draftFilters.currentStatus}
              onChange={(e) => updateDraft("currentStatus", e.target.value)}
            />
          </FilterField>

          <FilterField label="Project manager">
            <Select
              value={draftFilters.ownerId}
              onValueChange={(value) => updateDraft("ownerId", value)}
              disabled={ownersLoading}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select project manager" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                {owners.map((owner) => (
                  <SelectItem key={owner.id} value={String(owner.id)}>
                    {owner.email}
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

          <FilterField label="Stage">
            <Select
              value={draftFilters.stage}
              onValueChange={(value) => updateDraft("stage", value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select stage" />
              </SelectTrigger>
              <SelectContent>
                {STAGE_FILTER_OPTIONS.map((option) => (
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
            Failed to load projects
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {error instanceof Error ? error.message : "Something went wrong."}
          </p>
        </div>
      ) : (
        <DataTable
          columns={getProjectColumns(
            pagination.pageIndex,
            pagination.pageSize,
            {
              onView: handleView,
              onEdit: handleEdit,
              onWeeklyUpdate: handleWeeklyUpdate,
              canEditProject,
              onViewTasks: handleViewTasks,
            },
            userNameById
          )}
          data={projects}
          isLoading={isLoading}
          pageCount={meta?.totalPages ?? 0}
          totalCount={meta?.totalCount ?? 0}
          pagination={pagination}
          onPaginationChange={setPagination}
          emptyMessage="No projects found."
        />
      )}

      {canCreateProject && (
        <CreateProjectDialog
          open={createDialogOpen}
          onOpenChange={setCreateDialogOpen}
        />
      )}

      <ViewProjectDialog
        open={viewDialogOpen}
        onOpenChange={setViewDialogOpen}
        project={viewingProject}
        canEdit={viewingProject ? canEditProject(viewingProject) : false}
        onWeeklyUpdate={() => {
          if (!viewingProject) return
          setViewDialogOpen(false)
          handleWeeklyUpdate(viewingProject)
        }}
      />

      <EditProjectDialog
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        project={editingProject}
      />

      <WeeklyUpdateDialog
        open={weeklyUpdateDialogOpen}
        onOpenChange={(open) => {
          setWeeklyUpdateDialogOpen(open)
          if (!open) setWeeklyUpdateProject(null)
        }}
        project={weeklyUpdateProject}
        onUpdated={handleWeeklyUpdated}
      />

      <ProjectTasksDialog
        open={tasksDialogOpen}
        onOpenChange={setTasksDialogOpen}
        project={selectedProject}
      />
    </div>
  )
}

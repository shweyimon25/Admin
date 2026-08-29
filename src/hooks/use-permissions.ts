import { useProfile } from "@/api-config/queries/auth.queries"
import type { Project } from "@/api-config/types"
import { getProjectOwners } from "@/api-config/services/projects.service"

const FULL_CONTROL = "FULL_CONTROL"

export function usePermissions() {
  const { data: profile, isLoading } = useProfile()
  const permission = profile?.role.permission?.toUpperCase() ?? ""
  const isFullControl = permission === FULL_CONTROL
  const userId = profile?.id

  const canManageUsers = isFullControl
  const canManageRoles = isFullControl
  const canManageStrategicAlignments = isFullControl
  const canManageProjectResources = isFullControl
  const canCreateProject = isFullControl

  const canEditProject = (project: Project) => {
    if (isFullControl) return true
    if (!userId) return false
    return getProjectOwners(project).some((owner) => owner.id === userId)
  }

  return {
    profile,
    isLoading,
    isFullControl,
    canManageUsers,
    canManageRoles,
    canManageStrategicAlignments,
    canManageProjectResources,
    canCreateProject,
    canEditProject,
  }
}

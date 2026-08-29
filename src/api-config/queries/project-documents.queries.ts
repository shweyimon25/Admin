import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { projectDocumentsService } from "@/api-config/services/project-documents.service"
import { projectKeys } from "@/api-config/queries/projects.queries"

export const projectDocumentKeys = {
  all: ["project-documents"] as const,
  list: (projectId: number) => ["project-documents", projectId] as const,
}

export function useProjectDocuments(projectId: number | null, enabled = true) {
  return useQuery({
    queryKey: projectDocumentKeys.list(projectId ?? 0),
    queryFn: async () => {
      if (!projectId) return []
      const response = await projectDocumentsService.list(projectId)
      return response.data.data
    },
    enabled: enabled && Boolean(projectId),
  })
}

export function useUploadProjectDocuments() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      projectId,
      files,
    }: {
      projectId: number
      files: File[]
    }) => projectDocumentsService.upload(projectId, files),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: projectDocumentKeys.list(variables.projectId),
      })
      queryClient.invalidateQueries({ queryKey: projectKeys.all })
    },
  })
}

export function useDeleteProjectDocument() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      projectId,
      documentId,
    }: {
      projectId: number
      documentId: number
    }) => projectDocumentsService.delete(projectId, documentId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: projectDocumentKeys.list(variables.projectId),
      })
      queryClient.invalidateQueries({ queryKey: projectKeys.all })
    },
  })
}

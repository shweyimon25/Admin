import { apiInstance } from "@/api-config/instance"
import type { ApiResponse } from "@/api-config/types/common.types"

export interface ProjectDocument {
  id: number
  projectId: number
  name: string
  originalName: string
  format: string
  mimeType: string
  filePath: string
  size: number
  owner: string | null
  createdAt: string
  updatedAt: string
}

export const projectDocumentsService = {
  list(projectId: number) {
    return apiInstance.get<ApiResponse<ProjectDocument[]>>(
      `/projects/${projectId}/documents`,
    )
  },

  upload(projectId: number, files: File[]) {
    const formData = new FormData()
    for (const file of files) {
      formData.append("files", file)
    }

    return apiInstance.post<ApiResponse<ProjectDocument[]>>(
      `/projects/${projectId}/documents`,
      formData,
    )
  },

  delete(projectId: number, documentId: number) {
    return apiInstance.delete<ApiResponse<null>>(
      `/projects/${projectId}/documents/${documentId}`,
    )
  },
}

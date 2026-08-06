import { apiInstance } from "@/api-config/instance"
import type { ApiResponse } from "@/api-config/types/common.types"

export interface SignInPayload {
  email: string
  password: string
}

export interface SignInResponse {
  status: boolean
  message: string
  data: { token: string }
}

export interface ProfileRole {
  id: number
  name: string
  permission: string
}

export interface Profile {
  id: number
  name: string
  email: string
  employeeId: string
  status: string
  profileCover?: string | null
  role: ProfileRole
  createdAt: string
  updatedAt: string
}

export interface ProfileUpdatePayload {
  name?: string
  email?: string
  employeeId?: string
  password?: string
  passwordConfirm?: string
  /** An avatar URL or a local image selected by the user. */
  profileCover?: string | File
}

function toProfileFormData(payload: ProfileUpdatePayload) {
  const formData = new FormData()

  if (payload.name != null) formData.append("name", payload.name)
  if (payload.email != null) formData.append("email", payload.email)
  if (payload.employeeId != null) {
    formData.append("employeeId", payload.employeeId)
  }
  if (payload.password) formData.append("password", payload.password)
  if (payload.passwordConfirm) {
    formData.append("passwordConfirm", payload.passwordConfirm)
  }
  if (payload.profileCover) {
    formData.append("profileCover", payload.profileCover)
  }

  return formData
}

export const authService = {
  signIn: async (payload: SignInPayload) => {
    const { data } = await apiInstance.post<SignInResponse>(
      "/auth/sign-in",
      payload
    )
    return data
  },

  getProfile: async () => {
    const { data } = await apiInstance.get<ApiResponse<Profile>>("/me")
    return data
  },

  updateProfile: async (payload: ProfileUpdatePayload) => {
    const { data } = await apiInstance.post<ApiResponse<Profile>>(
      "/me",
      toProfileFormData(payload)
    )
    return data
  },
}

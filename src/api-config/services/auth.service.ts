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
  role: ProfileRole
  createdAt: string
  updatedAt: string
}

export interface ProfileUpdatePayload {
  name: string
  email: string
  employeeId: string
  password?: string
  passwordConfirm?: string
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
    const { data } = await apiInstance.post<ApiResponse<Profile>>("/me", payload)
    return data
  },
}

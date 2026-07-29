import { apiInstance } from "@/api-config/instance"
import type {
  ApiResponse,
  PaginatedData,
  PaginationParams,
} from "@/api-config/types/common.types"

export interface UserRole {
  id: number
  name: string
}

export interface User {
  id: number
  name: string
  email: string
  employeeId: string
  status: string
  role: UserRole
  createdAt: string
  updatedAt: string
}

export interface UserPayload {
  name: string
  employeeId: string
  email: string
  roleId: number
  status: string
  password?: string
  passwordConfirm?: string
}

export interface UserListParams extends PaginationParams {
  name?: string
  email?: string
  employeeId?: string
  status?: string
}

export const usersService = {
  list: async (params?: UserListParams) => {
    const { data } = await apiInstance.get<ApiResponse<PaginatedData<User>>>(
      "/users",
      { params }
    )
    return data
  },

  get: async (id: number) => {
    const { data } = await apiInstance.get<ApiResponse<User>>(`/users/${id}`)
    return data
  },

  create: async (payload: UserPayload) => {
    const { data } = await apiInstance.post<ApiResponse<User>>("/users", payload)
    return data
  },

  update: async (id: number, payload: UserPayload) => {
    const { data } = await apiInstance.post<ApiResponse<User>>(
      `/users/${id}`,
      payload
    )
    return data
  },
}

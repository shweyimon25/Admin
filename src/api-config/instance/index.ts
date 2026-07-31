import axios from "axios"
import { getToken } from "@/lib/cookie"
import { toast } from "@/components/ui/toast"

export const BASE_URL =
  import.meta.env.VITE_API_BASE_URL ??
  "http://localhost:3030/api/admin/v1"

export const apiInstance = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
})

apiInstance.interceptors.request.use((config) => {
  const token = getToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

type ApiErrorBody = {
  status?: boolean
  message?: string
  error?: string
}

apiInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    const data = error.response?.data as ApiErrorBody | undefined
    const message =
      data?.message ?? error.message ?? "Something went wrong"
    const errorLabel = data?.error
    const requestUrl = String(error.config?.url ?? "")
    const skipToast =
      requestUrl.includes("/auth/sign-in") ||
      error.config?.headers?.["X-Skip-Error-Toast"] === "1"

    if (error.response && !skipToast) {
      toast.error({
        title: message,
        description:
          errorLabel && errorLabel !== message ? errorLabel : undefined,
      })
    }

    return Promise.reject(new Error(message))
  }
)

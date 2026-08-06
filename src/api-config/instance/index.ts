import axios from "axios"
import { getToken } from "@/lib/cookie"
import { toast } from "@/components/ui/toast"

export const BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? "http://localhost:3030/api/admin/v1"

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

  // Let the browser set multipart boundary when uploading files.
  if (config.data instanceof FormData) {
    delete config.headers["Content-Type"]
  }

  return config
})

type ApiErrorDetail = {
  field?: string
  issue?: string
}

type ApiErrorBody = {
  status?: boolean
  message?: string
  error?: string
  details?: ApiErrorDetail[]
}

function buildToastDescription(data?: ApiErrorBody): string | undefined {
  if (!data) return undefined

  const parts: string[] = []

  if (data.error) {
    parts.push(data.error)
  }

  if (data.details?.length) {
    for (const detail of data.details) {
      if (detail.field && detail.issue) {
        parts.push(`${detail.field}: ${detail.issue}`)
      } else if (detail.issue) {
        parts.push(detail.issue)
      }
    }
  }

  return parts.length > 0 ? parts.join("\n") : undefined
}

apiInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    const data = error.response?.data as ApiErrorBody | undefined
    const message =
      data?.message ?? error.message ?? "Something went wrong"
    const description = buildToastDescription(data)
    const skipToast = error.config?.headers?.["X-Skip-Error-Toast"] === "1"

    if (!skipToast) {
      toast.error({
        title: message,
        description,
      })
    }

    return Promise.reject(new Error(message))
  }
)

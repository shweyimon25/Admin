import { BASE_URL } from "@/api-config/instance"

/** Resolve absolute or relative media paths from the API. */
export function resolveMediaUrl(
  path?: string | null
): string | undefined {
  if (!path) return undefined
  if (
    /^https?:\/\//i.test(path) ||
    path.startsWith("blob:") ||
    path.startsWith("data:")
  ) {
    return path
  }

  try {
    const api = new URL(BASE_URL)
    return new URL(path.startsWith("/") ? path : `/${path}`, api.origin).href
  } catch {
    return path
  }
}

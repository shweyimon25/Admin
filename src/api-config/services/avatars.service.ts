import { apiInstance } from "@/api-config/instance"
import type { ApiResponse } from "@/api-config/types/common.types"

export interface AvatarOption {
  name: string
  url: string
  size: number
}

export const avatarsService = {
  list: async () => {
    const { data } =
      await apiInstance.get<ApiResponse<AvatarOption[]>>("/avatars")
    return data
  },
}

/** Download an avatar URL and convert it to a File for multipart upload. */
export async function avatarUrlToFile(
  url: string,
  filename: string
): Promise<File> {
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error("Failed to download avatar")
  }

  const blob = await response.blob()
  const type = blob.type || "image/png"
  return new File([blob], filename, { type })
}

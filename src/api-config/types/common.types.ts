export interface ApiResponse<T> {
  status: boolean
  message: string
  data: T
}

export interface PaginationMeta {
  totalCount: number
  totalPages: number
  currentPage: number
  perPage: number
  prevPage: number | null
  nextPage: number | null
  hasPrevPage: boolean
  hasNextPage: boolean
}

export interface PaginatedData<T> {
  data: T[]
  meta: PaginationMeta
}

export interface PaginationParams {
  page?: number
  perPage?: number
}

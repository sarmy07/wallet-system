export interface PaginationMeta {
  page: number;
  limit: number;
  totalPages: number;
  lastPage: number;
}

export interface PaginationResponse<T> {
  data: T[];
  meta: PaginationMeta;
}

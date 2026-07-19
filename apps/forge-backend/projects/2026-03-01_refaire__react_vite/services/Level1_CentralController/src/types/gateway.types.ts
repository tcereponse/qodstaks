export interface APIResponse<T = any> {
  data?: T;
  error?: string;
  meta?: {
    timestamp: string;
    requestId: string;
  };
}

export interface PaginatedResponse<T> extends APIResponse<T[]> {
  meta: {
    timestamp: string;
    requestId: string;
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

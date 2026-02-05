export interface StandardResponse<T>{
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
  timestamp: string;
  path: string;
}

export interface ErrorResponse {
  success: boolean;
  statusCode: number;
  message: string;
  error: string;
  timestamp: string;
  path: string;
  details?: any;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;       
    page: number;        
    limit: number;       
    totalPages: number;  
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}
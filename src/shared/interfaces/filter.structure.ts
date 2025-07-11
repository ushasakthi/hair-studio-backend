export interface PaginationData {
  page: number;
  limit: number;
  offset: number;
}

export interface PaginationSearchParams {
  paginationData: PaginationData;
  search: string;
}

export interface PaginationStructure {
  data: any[];
  model: any;
  query: any;
  currentPage: number;
  dataLimit: number;
}

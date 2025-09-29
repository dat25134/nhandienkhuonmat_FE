export interface CheckinRecord {
  id: string
  delegateId: string
  delegateName: string
  organization: string
  position: string
  avatar?: string
  checkinTime: string
  confidence: number
  status: "success" | "failed" | "manual"
  location?: string
  notes?: string
}

export interface CheckinStats {
  total: number
  success: number
  failed: number
  manual: number
  uniqueDelegates: number
  avgConfidence: number
}

export interface Pagination {
  page: number
  pageSize: number
  totalItems: number
  totalPages: number
  hasNext: boolean
  hasPrev: boolean
}

export interface ListResponse {
  items: CheckinRecord[]
  pagination?: Pagination
  stats?: CheckinStats
}



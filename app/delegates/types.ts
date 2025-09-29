export interface Delegate {
  id: string
  code?: string | null
  name: string
  organization: string
  position?: string | null
  email?: string | null
  phone?: string | null
  avatar?: string | null
  trainingImageUrls?: string[] | null
  badgeId?: string | null
  registeredAt?: string | null
  lastCheckinTime?: string | null
  totalCheckins: number
  status: "active" | "inactive" | "blacklisted" | "pending"
  notes?: string | null
}

export interface DelegateStats {
  total: number
  active: number
  inactive: number
  blacklisted: number
  checkedInToday: number
  uniqueOrganizations: number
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
  items: Delegate[]
  pagination?: Pagination
  stats?: DelegateStats
}



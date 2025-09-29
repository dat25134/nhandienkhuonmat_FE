"use client"

import { useState, useEffect, useMemo } from "react"
import type { DateRange } from "react-day-picker"
import { Clock } from "lucide-react"
import { SummaryCards } from "./components/SummaryCards"
import { FiltersBar } from "./components/FiltersBar"
import { CheckinTable } from "./components/CheckinTable"
import { PaginationBar } from "./components/PaginationBar"
import type { CheckinRecord, CheckinStats, ListResponse } from "./types"

export default function HistoryPage() {
  const [checkinRecords, setCheckinRecords] = useState<CheckinRecord[]>([])
  const [filteredRecords, setFilteredRecords] = useState<CheckinRecord[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [dateRange, setDateRange] = useState<DateRange | undefined>()
  const [isLoading, setIsLoading] = useState(true)
  const [serverStats, setServerStats] = useState<CheckinStats | null>(null)
  const [isExporting, setIsExporting] = useState(false)
  const [page, setPage] = useState(1)
  const [pageSize] = useState(20)
  const [totalPages, setTotalPages] = useState(0)
  const [totalItems, setTotalItems] = useState<number | undefined>(undefined)

  const API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL || "").replace(/\/$/, "")
  const buildUrl = (pathname: string, params?: URLSearchParams) => {
    const path = pathname.startsWith("/") ? pathname : `/${pathname}`
    const url = `${API_BASE}${path}`
    return params && params.toString().length > 0 ? `${url}?${params.toString()}` : url
  }

  // Fetch data from BE according to filters
  useEffect(() => {
    const controller = new AbortController()

    const fetchData = async () => {
      try {
        setIsLoading(true)
        const params = new URLSearchParams()
        if (searchTerm) params.set("search", searchTerm)
        params.set("status", statusFilter || "all")
        if (dateRange?.from) params.set("dateFrom", new Date(dateRange.from).toISOString())
        if (dateRange?.to) params.set("dateTo", new Date(dateRange.to).toISOString())
        params.set("page", String(page))
        params.set("pageSize", String(pageSize))
        params.set("sortBy", "checkinTime")
        params.set("sortOrder", "desc")
        params.set("includeStats", "true")

        const res = await fetch(buildUrl("/api/checkins", params), {
          method: "GET",
          signal: controller.signal,
        })
        if (!res.ok) throw new Error(`Failed to load: ${res.status}`)
        const data: ListResponse = await res.json()
        const items = data.items || []
        setCheckinRecords(items)
        setFilteredRecords(items)
        setServerStats(data.stats ?? null)
        if (data.pagination) {
          setTotalPages(data.pagination.totalPages)
          setTotalItems(data.pagination.totalItems)
        } else {
          setTotalPages(0)
          setTotalItems(undefined)
        }
      } catch (err) {
        if ((err as any)?.name !== "AbortError") {
          // Fail silently but keep UI usable
          setCheckinRecords([])
          setFilteredRecords([])
          setServerStats(null)
        }
      } finally {
      setIsLoading(false)
      }
    }

    fetchData()
    return () => controller.abort()
  }, [searchTerm, statusFilter, dateRange, page, pageSize])

  // Client-side filtering no longer needed as BE handles filters.
  useEffect(() => {
    setFilteredRecords(checkinRecords)
  }, [checkinRecords])

  const exportData = async () => {
    if (isExporting) return
    setIsExporting(true)
    try {
      const params = new URLSearchParams()
      if (searchTerm) params.set("search", searchTerm)
      params.set("status", statusFilter || "all")
      if (dateRange?.from) params.set("dateFrom", new Date(dateRange.from).toISOString())
      if (dateRange?.to) params.set("dateTo", new Date(dateRange.to).toISOString())
      params.set("format", "csv")
      params.set("timezone", Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Ho_Chi_Minh")

      const res = await fetch(buildUrl("/api/checkins/export", params))
      const contentType = res.headers.get("content-type") || ""
      if (contentType.includes("application/json")) {
        const json = await res.json()
        if (json?.fileUrl) {
          const baseUrl = API_BASE || window.location.origin
          const baseOrigin = (() => {
            try {
              const u = new URL(baseUrl, window.location.origin)
              return `${u.origin}`
            } catch {
              return window.location.origin
            }
          })()
          const fileUrl: string = String(json.fileUrl).startsWith("http")
            ? json.fileUrl
            : `${baseOrigin}${String(json.fileUrl).startsWith("/") ? "" : "/"}${json.fileUrl}`

          const a = document.createElement("a")
          a.href = fileUrl
          a.download = json.fileName || `checkin-history-${new Date().toISOString().split("T")[0]}.csv`
          document.body.appendChild(a)
          a.click()
          a.remove()
        }
      } else {
        const blob = await res.blob()
        const url = URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url
        a.download = `checkin-history-${new Date().toISOString().split("T")[0]}.csv`
        document.body.appendChild(a)
        a.click()
        a.remove()
        URL.revokeObjectURL(url)
      }
    } catch (e) {
      // ignore
    } finally {
      setIsExporting(false)
    }
  }

  const stats: CheckinStats = useMemo(() => {
    if (serverStats) return serverStats
    const total = checkinRecords.length
    const success = checkinRecords.filter((r) => r.status === "success").length
    const failed = checkinRecords.filter((r) => r.status === "failed").length
    const manual = checkinRecords.filter((r) => r.status === "manual").length
    const uniqueDelegates = new Set(checkinRecords.map((r) => r.delegateId)).size
    const avgConfidence =
      checkinRecords.reduce((sum, r) => sum + r.confidence, 0) / (checkinRecords.length || 1)
    return { total, success, failed, manual, uniqueDelegates, avgConfidence }
  }, [serverStats, checkinRecords])

  // Do not block the whole page with a loader; the table will handle loading state

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">Lịch sử Check-in</h1>
        <p className="text-muted-foreground">Theo dõi và quản lý lịch sử check-in của tất cả đại biểu</p>
      </div>

      <SummaryCards stats={stats} />

      <FiltersBar
        search={searchTerm}
        status={statusFilter}
        dateRange={dateRange}
        onSearchChange={setSearchTerm}
        onStatusChange={setStatusFilter}
        onDateRangeChange={setDateRange}
        onExport={exportData}
        exporting={isExporting}
      />

      <CheckinTable records={filteredRecords} isLoading={isLoading} />
      <PaginationBar
        page={page}
        totalPages={totalPages}
        totalItems={totalItems}
        pageSize={pageSize}
        onPageChange={(p) => setPage(p)}
      />
    </div>
  )
}

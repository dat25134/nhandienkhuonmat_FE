"use client"

import { useEffect, useMemo, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Users } from "lucide-react"
import type { DateRange } from "react-day-picker"
import { DelegatesTable } from "./components/DelegatesTable"
import { DelegatesSummaryCards } from "./components/SummaryCards"
import { DelegatesFiltersBar } from "./components/FiltersBar"
import { PaginationBar } from "../history/components/PaginationBar"
import { DelegateDetailDialog } from "./components/DelegateDetailDialog"
import { DelegateEditDialog } from "./components/DelegateEditDialog"
import { DeleteConfirmDialog } from "./components/DeleteConfirmDialog"
import type { Delegate, DelegateStats, ListResponse } from "./types"

export default function DelegatesPage() {
  const [delegates, setDelegates] = useState<Delegate[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [organization, setOrganization] = useState("")
  const [checkedIn, setCheckedIn] = useState("all")
  const [dateRange, setDateRange] = useState<DateRange | undefined>()
  const [isLoading, setIsLoading] = useState(true)
  const [stats, setStats] = useState<DelegateStats | null>(null)
  const [page, setPage] = useState(1)
  const [pageSize] = useState(20)
  const [totalPages, setTotalPages] = useState(0)
  const [totalItems, setTotalItems] = useState<number | undefined>(undefined)
  const [selectedDelegate, setSelectedDelegate] = useState<Delegate | null>(null)
  const [showDetail, setShowDetail] = useState(false)
  const [showEdit, setShowEdit] = useState(false)
  const [showDelete, setShowDelete] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL || "").replace(/\/$/, "")
  const buildUrl = (pathname: string, params?: URLSearchParams) => {
    const path = pathname.startsWith("/") ? pathname : `/${pathname}`
    const url = `${API_BASE}${path}`
    return params && params.toString().length > 0 ? `${url}?${params.toString()}` : url
  }

  useEffect(() => {
    const controller = new AbortController()
    const fetchData = async () => {
      try {
        setIsLoading(true)
        const params = new URLSearchParams()
        if (searchTerm) params.set("search", searchTerm)
        if (organization) params.set("organization", organization)
        params.set("status", statusFilter || "all")
        params.set("checkedIn", checkedIn || "all")
        if (dateRange?.from) params.set("dateFrom", new Date(dateRange.from).toISOString())
        if (dateRange?.to) params.set("dateTo", new Date(dateRange.to).toISOString())
        params.set("page", String(page))
        params.set("pageSize", String(pageSize))
        params.set("sortBy", "lastCheckinTime")
        params.set("sortOrder", "desc")
        params.set("includeStats", "true")

        const res = await fetch(buildUrl("/api/delegates", params), { signal: controller.signal })
        if (!res.ok) throw new Error("Failed to load delegates")
        const data: ListResponse = await res.json()
        setDelegates(data.items || [])
        setStats(data.stats || null)
        if (data.pagination) {
          setTotalPages(data.pagination.totalPages)
          setTotalItems(data.pagination.totalItems)
        } else {
          setTotalPages(0)
          setTotalItems(undefined)
        }
      } catch (e) {
        setDelegates([])
        setStats(null)
      } finally {
        setIsLoading(false)
      }
    }
    fetchData()
    return () => controller.abort()
  }, [searchTerm, statusFilter, organization, checkedIn, dateRange, page, pageSize])

  // Handlers for detail, update, delete
  const fetchDelegateDetail = async (id: string) => {
    try {
      const res = await fetch(buildUrl(`/api/delegates/${id}`))
      if (!res.ok) throw new Error("Failed to load delegate detail")
      const data: Delegate = await res.json()
      setSelectedDelegate(data)
    } catch (e) {
      // keep previous state on error
    }
  }

  const handleEditSubmit = async (payload: Partial<Delegate>) => {
    if (!selectedDelegate) return
    setIsSubmitting(true)
    try {
      const res = await fetch(buildUrl(`/api/delegates/${selectedDelegate.id}`), {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      if (!res.ok) throw new Error("Update failed")
      const updated: Delegate = await res.json()
      setSelectedDelegate(updated)
      // refresh list
      const controller = new AbortController()
      const params = new URLSearchParams()
      if (searchTerm) params.set("search", searchTerm)
      if (organization) params.set("organization", organization)
      params.set("status", statusFilter || "all")
      params.set("checkedIn", checkedIn || "all")
      if (dateRange?.from) params.set("dateFrom", new Date(dateRange.from).toISOString())
      if (dateRange?.to) params.set("dateTo", new Date(dateRange.to).toISOString())
      params.set("page", String(page))
      params.set("pageSize", String(pageSize))
      params.set("sortBy", "lastCheckinTime")
      params.set("sortOrder", "desc")
      params.set("includeStats", "true")
      const listRes = await fetch(buildUrl("/api/delegates", params), { signal: controller.signal })
      if (listRes.ok) {
        const data: ListResponse = await listRes.json()
        setDelegates(data.items || [])
        setStats(data.stats || null)
        if (data.pagination) {
          setTotalPages(data.pagination.totalPages)
          setTotalItems(data.pagination.totalItems)
        }
      }
      setShowEdit(false)
    } catch (e) {
      // swallow
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async () => {
    if (!selectedDelegate) return
    setIsSubmitting(true)
    try {
      const res = await fetch(buildUrl(`/api/delegates/${selectedDelegate.id}`), { method: "DELETE" })
      if (!res.ok) throw new Error("Delete failed")
      // After delete, refetch list and close dialogs
      setShowDelete(false)
      setSelectedDelegate(null)
      const controller = new AbortController()
      const params = new URLSearchParams()
      if (searchTerm) params.set("search", searchTerm)
      if (organization) params.set("organization", organization)
      params.set("status", statusFilter || "all")
      params.set("checkedIn", checkedIn || "all")
      if (dateRange?.from) params.set("dateFrom", new Date(dateRange.from).toISOString())
      if (dateRange?.to) params.set("dateTo", new Date(dateRange.to).toISOString())
      params.set("page", String(page))
      params.set("pageSize", String(pageSize))
      params.set("sortBy", "lastCheckinTime")
      params.set("sortOrder", "desc")
      params.set("includeStats", "true")
      const listRes = await fetch(buildUrl("/api/delegates", params), { signal: controller.signal })
      if (listRes.ok) {
        const data: ListResponse = await listRes.json()
        setDelegates(data.items || [])
        setStats(data.stats || null)
        if (data.pagination) {
          setTotalPages(data.pagination.totalPages)
          setTotalItems(data.pagination.totalItems)
        }
      }
    } catch (e) {
      // swallow
    } finally {
      setIsSubmitting(false)
    }
  }

  const computedStats: DelegateStats | null = useMemo(() => {
    if (stats) return stats
    const total = delegates.length
    const active = delegates.filter((d) => d.status === "active").length
    const inactive = delegates.filter((d) => d.status === "inactive").length
    const blacklisted = delegates.filter((d) => d.status === "blacklisted").length
    const checkedInToday = 0
    const uniqueOrganizations = new Set(delegates.map((d) => d.organization)).size
    return { total, active, inactive, blacklisted, checkedInToday, uniqueOrganizations }
  }, [stats, delegates])

  // Table handles loading state; do not block whole page

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">Quản lý đại biểu</h1>
        <p className="text-muted-foreground">Danh sách và thông tin các đại biểu đã đăng ký training</p>
      </div>

      <DelegatesSummaryCards stats={computedStats!} />

      <DelegatesFiltersBar
        search={searchTerm}
        status={statusFilter}
        organization={organization}
        checkedIn={checkedIn}
        dateRange={dateRange}
        onSearchChange={setSearchTerm}
        onStatusChange={setStatusFilter}
        onOrganizationChange={setOrganization}
        onCheckedInChange={setCheckedIn}
        onDateRangeChange={setDateRange}
      />

      <Card>
        <CardHeader>
          <CardTitle>Danh sách đại biểu ({delegates.length})</CardTitle>
          <CardDescription>Thông tin chi tiết các đại biểu đã đăng ký</CardDescription>
        </CardHeader>
        <CardContent>
          <DelegatesTable
            data={delegates}
            isLoading={isLoading}
            onView={(d) => { setSelectedDelegate(d); setShowDetail(true); fetchDelegateDetail(d.id) }}
            onEdit={(d) => { setSelectedDelegate(d); setShowEdit(true); fetchDelegateDetail(d.id) }}
            onDelete={(d) => { setSelectedDelegate(d); setShowDelete(true) }}
          />
          {delegates.length === 0 && !isLoading && (
            <div className="text-center py-8">
              <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">Không tìm thấy đại biểu nào phù hợp với tiêu chí tìm kiếm.</p>
            </div>
          )}
          <PaginationBar
            page={page}
            totalPages={totalPages}
            totalItems={totalItems}
            pageSize={pageSize}
            onPageChange={(p) => setPage(p)}
          />
        </CardContent>
      </Card>

      <DelegateDetailDialog open={showDetail} onOpenChange={setShowDetail} delegate={selectedDelegate} />
      <DelegateEditDialog
        open={showEdit}
        onOpenChange={setShowEdit}
        initial={selectedDelegate}
        submitting={isSubmitting}
        onSubmit={handleEditSubmit}
      />
      <DeleteConfirmDialog
        open={showDelete}
        onOpenChange={setShowDelete}
        loading={isSubmitting}
        onConfirm={handleDelete}
      />
    </div>
  )
}

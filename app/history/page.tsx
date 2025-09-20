"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Calendar, Search, Download, Filter, Clock, TrendingUp, Users, CheckCircle } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DatePickerWithRange } from "@/components/date-range-picker"
import type { DateRange } from "react-day-picker"

interface CheckinRecord {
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

export default function HistoryPage() {
  const [checkinRecords, setCheckinRecords] = useState<CheckinRecord[]>([])
  const [filteredRecords, setFilteredRecords] = useState<CheckinRecord[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [dateRange, setDateRange] = useState<DateRange | undefined>()
  const [isLoading, setIsLoading] = useState(true)

  // Mock data - in real implementation, fetch from API
  useEffect(() => {
    const mockRecords: CheckinRecord[] = [
      {
        id: "CHK001",
        delegateId: "DEL001",
        delegateName: "Nguyễn Văn An",
        organization: "Công ty ABC",
        position: "Giám đốc",
        avatar: "/professional-headshot.png",
        checkinTime: "2024-01-20T08:15:00Z",
        confidence: 0.95,
        status: "success",
        location: "Cổng chính",
      },
      {
        id: "CHK002",
        delegateId: "DEL002",
        delegateName: "Trần Thị Bình",
        organization: "Tập đoàn XYZ",
        position: "Phó Giám đốc",
        checkinTime: "2024-01-20T08:22:00Z",
        confidence: 0.88,
        status: "success",
        location: "Cổng chính",
      },
      {
        id: "CHK003",
        delegateId: "DEL004",
        delegateName: "Phạm Thu Hương",
        organization: "Đại học GHI",
        position: "Giảng viên",
        checkinTime: "2024-01-20T07:45:00Z",
        confidence: 0.92,
        status: "success",
        location: "Cổng phụ",
      },
      {
        id: "CHK004",
        delegateId: "DEL001",
        delegateName: "Nguyễn Văn An",
        organization: "Công ty ABC",
        position: "Giám đốc",
        avatar: "/professional-headshot.png",
        checkinTime: "2024-01-19T09:30:00Z",
        confidence: 0.97,
        status: "success",
        location: "Cổng chính",
      },
      {
        id: "CHK005",
        delegateId: "DEL005",
        delegateName: "Hoàng Đức Minh",
        organization: "Startup JKL",
        position: "CEO",
        checkinTime: "2024-01-19T10:15:00Z",
        confidence: 0.75,
        status: "failed",
        location: "Cổng chính",
        notes: "Độ chính xác thấp, cần xác nhận thủ công",
      },
      {
        id: "CHK006",
        delegateId: "DEL002",
        delegateName: "Trần Thị Bình",
        organization: "Tập đoàn XYZ",
        position: "Phó Giám đốc",
        checkinTime: "2024-01-19T08:45:00Z",
        confidence: 1.0,
        status: "manual",
        location: "Lễ tân",
        notes: "Check-in thủ công do sự cố hệ thống",
      },
      {
        id: "CHK007",
        delegateId: "DEL004",
        delegateName: "Phạm Thu Hương",
        organization: "Đại học GHI",
        position: "Giảng viên",
        checkinTime: "2024-01-18T14:20:00Z",
        confidence: 0.89,
        status: "success",
        location: "Cổng chính",
      },
      {
        id: "CHK008",
        delegateId: "DEL001",
        delegateName: "Nguyễn Văn An",
        organization: "Công ty ABC",
        position: "Giám đốc",
        avatar: "/professional-headshot.png",
        checkinTime: "2024-01-18T08:10:00Z",
        confidence: 0.94,
        status: "success",
        location: "Cổng chính",
      },
    ]

    setTimeout(() => {
      setCheckinRecords(mockRecords)
      setFilteredRecords(mockRecords)
      setIsLoading(false)
    }, 1000)
  }, [])

  // Filter records based on search, status, and date range
  useEffect(() => {
    let filtered = checkinRecords

    if (searchTerm) {
      filtered = filtered.filter(
        (record) =>
          record.delegateName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          record.organization.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter((record) => record.status === statusFilter)
    }

    if (dateRange?.from && dateRange?.to) {
      filtered = filtered.filter((record) => {
        const recordDate = new Date(record.checkinTime)
        return recordDate >= dateRange.from! && recordDate <= dateRange.to!
      })
    }

    setFilteredRecords(filtered)
  }, [checkinRecords, searchTerm, statusFilter, dateRange])

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "success":
        return <Badge className="bg-green-100 text-green-800">Thành công</Badge>
      case "failed":
        return <Badge className="bg-red-100 text-red-800">Thất bại</Badge>
      case "manual":
        return <Badge className="bg-blue-100 text-blue-800">Thủ công</Badge>
      default:
        return <Badge variant="outline">Không xác định</Badge>
    }
  }

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("vi-VN", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    })
  }

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2)
  }

  const exportData = () => {
    // In real implementation, this would generate and download CSV/Excel file
    const csvContent = [
      ["Thời gian", "Đại biểu", "Tổ chức", "Trạng thái", "Độ chính xác", "Vị trí", "Ghi chú"],
      ...filteredRecords.map((record) => [
        formatDateTime(record.checkinTime),
        record.delegateName,
        record.organization,
        record.status === "success" ? "Thành công" : record.status === "failed" ? "Thất bại" : "Thủ công",
        `${Math.round(record.confidence * 100)}%`,
        record.location || "",
        record.notes || "",
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n")

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const link = document.createElement("a")
    link.href = URL.createObjectURL(blob)
    link.download = `checkin-history-${new Date().toISOString().split("T")[0]}.csv`
    link.click()
  }

  const stats = {
    total: checkinRecords.length,
    success: checkinRecords.filter((r) => r.status === "success").length,
    failed: checkinRecords.filter((r) => r.status === "failed").length,
    manual: checkinRecords.filter((r) => r.status === "manual").length,
    uniqueDelegates: new Set(checkinRecords.map((r) => r.delegateId)).size,
    avgConfidence: checkinRecords.reduce((sum, r) => sum + r.confidence, 0) / checkinRecords.length || 0,
  }

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent mx-auto mb-4"></div>
            <p className="text-muted-foreground">Đang tải lịch sử check-in...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">Lịch sử Check-in</h1>
        <p className="text-muted-foreground">Theo dõi và quản lý lịch sử check-in của tất cả đại biểu</p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tổng check-in</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
            <p className="text-xs text-muted-foreground">Tất cả các lần check-in</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Thành công</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.success}</div>
            <p className="text-xs text-muted-foreground">
              {stats.total > 0 ? Math.round((stats.success / stats.total) * 100) : 0}% tổng số
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Đại biểu duy nhất</CardTitle>
            <Users className="h-4 w-4 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-accent">{stats.uniqueDelegates}</div>
            <p className="text-xs text-muted-foreground">Số đại biểu đã check-in</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Độ chính xác TB</CardTitle>
            <TrendingUp className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{Math.round(stats.avgConfidence * 100)}%</div>
            <p className="text-xs text-muted-foreground">Trung bình nhận diện</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">Tìm kiếm và lọc</CardTitle>
            <Button onClick={exportData} variant="outline" className="bg-transparent">
              <Download className="h-4 w-4 mr-2" />
              Xuất dữ liệu
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Tìm kiếm theo tên đại biểu hoặc tổ chức..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="w-full lg:w-48">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Lọc theo trạng thái" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tất cả trạng thái</SelectItem>
                  <SelectItem value="success">Thành công</SelectItem>
                  <SelectItem value="failed">Thất bại</SelectItem>
                  <SelectItem value="manual">Thủ công</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="w-full lg:w-64">
              <DatePickerWithRange date={dateRange} setDate={setDateRange} />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Check-in History Table */}
      <Card>
        <CardHeader>
          <CardTitle>Lịch sử check-in ({filteredRecords.length})</CardTitle>
          <CardDescription>Chi tiết các lần check-in của đại biểu</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Thời gian</TableHead>
                  <TableHead>Đại biểu</TableHead>
                  <TableHead>Tổ chức</TableHead>
                  <TableHead>Trạng thái</TableHead>
                  <TableHead>Độ chính xác</TableHead>
                  <TableHead>Vị trí</TableHead>
                  <TableHead>Ghi chú</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRecords.map((record) => (
                  <TableRow key={record.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <div className="text-sm">
                          <div className="font-medium">{formatDateTime(record.checkinTime).split(" ")[0]}</div>
                          <div className="text-muted-foreground">
                            {formatDateTime(record.checkinTime).split(" ")[1]}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8">
                          <AvatarImage src={record.avatar || "/placeholder.svg"} alt={record.delegateName} />
                          <AvatarFallback className="text-xs">{getInitials(record.delegateName)}</AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-medium text-sm">{record.delegateName}</div>
                          <div className="text-xs text-muted-foreground">{record.position}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">{record.organization}</div>
                    </TableCell>
                    <TableCell>{getStatusBadge(record.status)}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div
                          className={`text-sm font-medium ${
                            record.confidence >= 0.9
                              ? "text-green-600"
                              : record.confidence >= 0.8
                                ? "text-yellow-600"
                                : "text-red-600"
                          }`}
                        >
                          {Math.round(record.confidence * 100)}%
                        </div>
                        <div
                          className={`w-2 h-2 rounded-full ${
                            record.confidence >= 0.9
                              ? "bg-green-600"
                              : record.confidence >= 0.8
                                ? "bg-yellow-600"
                                : "bg-red-600"
                          }`}
                        />
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">{record.location || "Không xác định"}</div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm text-muted-foreground max-w-32 truncate">
                        {record.notes || "Không có"}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          {filteredRecords.length === 0 && (
            <div className="text-center py-8">
              <Clock className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">
                Không tìm thấy lịch sử check-in nào phù hợp với tiêu chí tìm kiếm.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Search, Eye, Edit, Trash2, Users, UserCheck, Clock, Filter } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface Delegate {
  id: string
  name: string
  organization: string
  position: string
  email: string
  phone: string
  avatar?: string
  status: "active" | "inactive" | "pending"
  trainingDate: string
  lastCheckin?: string
  checkinCount: number
  notes?: string
}

export default function DelegatesPage() {
  const [delegates, setDelegates] = useState<Delegate[]>([])
  const [filteredDelegates, setFilteredDelegates] = useState<Delegate[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [selectedDelegate, setSelectedDelegate] = useState<Delegate | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Mock data - in real implementation, fetch from API
  useEffect(() => {
    const mockDelegates: Delegate[] = [
      {
        id: "DEL001",
        name: "Nguyễn Văn An",
        organization: "Công ty ABC",
        position: "Giám đốc",
        email: "an.nguyen@abc.com",
        phone: "0901234567",
        avatar: "/professional-headshot.png",
        status: "active",
        trainingDate: "2024-01-15T10:30:00Z",
        lastCheckin: "2024-01-20T08:15:00Z",
        checkinCount: 5,
        notes: "VIP delegate",
      },
      {
        id: "DEL002",
        name: "Trần Thị Bình",
        organization: "Tập đoàn XYZ",
        position: "Phó Giám đốc",
        email: "binh.tran@xyz.com",
        phone: "0912345678",
        status: "active",
        trainingDate: "2024-01-16T14:20:00Z",
        lastCheckin: "2024-01-19T09:30:00Z",
        checkinCount: 3,
      },
      {
        id: "DEL003",
        name: "Lê Minh Cường",
        organization: "Viện Nghiên cứu DEF",
        position: "Trưởng phòng",
        email: "cuong.le@def.org",
        phone: "0923456789",
        status: "pending",
        trainingDate: "2024-01-18T16:45:00Z",
        checkinCount: 0,
        notes: "Chờ xác nhận thông tin",
      },
      {
        id: "DEL004",
        name: "Phạm Thu Hương",
        organization: "Đại học GHI",
        position: "Giảng viên",
        email: "huong.pham@ghi.edu.vn",
        phone: "0934567890",
        status: "active",
        trainingDate: "2024-01-17T11:15:00Z",
        lastCheckin: "2024-01-20T07:45:00Z",
        checkinCount: 7,
      },
      {
        id: "DEL005",
        name: "Hoàng Đức Minh",
        organization: "Startup JKL",
        position: "CEO",
        email: "minh.hoang@jkl.com",
        phone: "0945678901",
        status: "inactive",
        trainingDate: "2024-01-14T09:00:00Z",
        lastCheckin: "2024-01-16T10:20:00Z",
        checkinCount: 1,
        notes: "Tạm ngưng tham gia",
      },
    ]

    setTimeout(() => {
      setDelegates(mockDelegates)
      setFilteredDelegates(mockDelegates)
      setIsLoading(false)
    }, 1000)
  }, [])

  // Filter delegates based on search and status
  useEffect(() => {
    let filtered = delegates

    if (searchTerm) {
      filtered = filtered.filter(
        (delegate) =>
          delegate.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          delegate.organization.toLowerCase().includes(searchTerm.toLowerCase()) ||
          delegate.email.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter((delegate) => delegate.status === statusFilter)
    }

    setFilteredDelegates(filtered)
  }, [delegates, searchTerm, statusFilter])

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return <Badge className="bg-green-100 text-green-800">Hoạt động</Badge>
      case "inactive":
        return <Badge variant="secondary">Tạm ngưng</Badge>
      case "pending":
        return <Badge className="bg-yellow-100 text-yellow-800">Chờ xử lý</Badge>
      default:
        return <Badge variant="outline">Không xác định</Badge>
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("vi-VN", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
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

  const stats = {
    total: delegates.length,
    active: delegates.filter((d) => d.status === "active").length,
    pending: delegates.filter((d) => d.status === "pending").length,
    totalCheckins: delegates.reduce((sum, d) => sum + d.checkinCount, 0),
  }

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent mx-auto mb-4"></div>
            <p className="text-muted-foreground">Đang tải dữ liệu...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">Quản lý đại biểu</h1>
        <p className="text-muted-foreground">Danh sách và thông tin các đại biểu đã đăng ký training</p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tổng đại biểu</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Đang hoạt động</CardTitle>
            <UserCheck className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.active}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Chờ xử lý</CardTitle>
            <Clock className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{stats.pending}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tổng check-in</CardTitle>
            <UserCheck className="h-4 w-4 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-accent">{stats.totalCheckins}</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-lg">Tìm kiếm và lọc</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Tìm kiếm theo tên, tổ chức hoặc email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="w-full sm:w-48">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Lọc theo trạng thái" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tất cả trạng thái</SelectItem>
                  <SelectItem value="active">Hoạt động</SelectItem>
                  <SelectItem value="pending">Chờ xử lý</SelectItem>
                  <SelectItem value="inactive">Tạm ngưng</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Delegates Table */}
      <Card>
        <CardHeader>
          <CardTitle>Danh sách đại biểu ({filteredDelegates.length})</CardTitle>
          <CardDescription>Thông tin chi tiết các đại biểu đã đăng ký</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Đại biểu</TableHead>
                  <TableHead>Tổ chức</TableHead>
                  <TableHead>Liên hệ</TableHead>
                  <TableHead>Trạng thái</TableHead>
                  <TableHead>Training</TableHead>
                  <TableHead>Check-in</TableHead>
                  <TableHead>Thao tác</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredDelegates.map((delegate) => (
                  <TableRow key={delegate.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar>
                          <AvatarImage src={delegate.avatar || "/placeholder.svg"} alt={delegate.name} />
                          <AvatarFallback>{getInitials(delegate.name)}</AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-medium">{delegate.name}</div>
                          <div className="text-sm text-muted-foreground">{delegate.position}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{delegate.organization}</TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <div>{delegate.email}</div>
                        <div className="text-muted-foreground">{delegate.phone}</div>
                      </div>
                    </TableCell>
                    <TableCell>{getStatusBadge(delegate.status)}</TableCell>
                    <TableCell>
                      <div className="text-sm">{formatDate(delegate.trainingDate)}</div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <div className="font-medium">{delegate.checkinCount} lần</div>
                        {delegate.lastCheckin && (
                          <div className="text-muted-foreground">Cuối: {formatDate(delegate.lastCheckin)}</div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setSelectedDelegate(delegate)}
                              className="bg-transparent"
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-2xl">
                            <DialogHeader>
                              <DialogTitle>Thông tin chi tiết</DialogTitle>
                              <DialogDescription>Chi tiết thông tin đại biểu</DialogDescription>
                            </DialogHeader>
                            {selectedDelegate && (
                              <div className="space-y-4">
                                <div className="flex items-center gap-4">
                                  <Avatar className="h-16 w-16">
                                    <AvatarImage
                                      src={selectedDelegate.avatar || "/placeholder.svg"}
                                      alt={selectedDelegate.name}
                                    />
                                    <AvatarFallback className="text-lg">
                                      {getInitials(selectedDelegate.name)}
                                    </AvatarFallback>
                                  </Avatar>
                                  <div>
                                    <h3 className="text-xl font-semibold">{selectedDelegate.name}</h3>
                                    <p className="text-muted-foreground">{selectedDelegate.position}</p>
                                    <p className="text-muted-foreground">{selectedDelegate.organization}</p>
                                  </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                  <div>
                                    <h4 className="font-medium mb-2">Thông tin liên hệ</h4>
                                    <div className="space-y-1 text-sm">
                                      <p>Email: {selectedDelegate.email}</p>
                                      <p>Điện thoại: {selectedDelegate.phone}</p>
                                    </div>
                                  </div>
                                  <div>
                                    <h4 className="font-medium mb-2">Thống kê</h4>
                                    <div className="space-y-1 text-sm">
                                      <p>Training: {formatDate(selectedDelegate.trainingDate)}</p>
                                      <p>Số lần check-in: {selectedDelegate.checkinCount}</p>
                                      {selectedDelegate.lastCheckin && (
                                        <p>Check-in cuối: {formatDate(selectedDelegate.lastCheckin)}</p>
                                      )}
                                    </div>
                                  </div>
                                </div>
                                {selectedDelegate.notes && (
                                  <div>
                                    <h4 className="font-medium mb-2">Ghi chú</h4>
                                    <p className="text-sm text-muted-foreground">{selectedDelegate.notes}</p>
                                  </div>
                                )}
                                <div className="flex items-center gap-2">
                                  <span className="text-sm font-medium">Trạng thái:</span>
                                  {getStatusBadge(selectedDelegate.status)}
                                </div>
                              </div>
                            )}
                          </DialogContent>
                        </Dialog>
                        <Button variant="ghost" size="sm" className="bg-transparent">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" className="text-destructive bg-transparent">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          {filteredDelegates.length === 0 && (
            <div className="text-center py-8">
              <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">Không tìm thấy đại biểu nào phù hợp với tiêu chí tìm kiếm.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

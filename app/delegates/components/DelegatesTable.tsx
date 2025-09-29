"use client"

import { memo } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Eye, Edit, Trash2 } from "lucide-react"
import type { Delegate } from "../types"

interface Props {
  data: Delegate[]
  isLoading?: boolean
  onView: (d: Delegate) => void
  onEdit: (d: Delegate) => void
  onDelete: (d: Delegate) => void
}

const getStatusBadge = (status: Delegate["status"]) => {
  switch (status) {
    case "active":
      return <Badge className="bg-green-100 text-green-800">Hoạt động</Badge>
    case "inactive":
      return <Badge variant="secondary">Tạm ngưng</Badge>
    case "pending":
      return <Badge className="bg-yellow-100 text-yellow-800">Chờ xử lý</Badge>
    case "blacklisted":
      return <Badge className="bg-red-100 text-red-800">Blacklist</Badge>
    default:
      return <Badge variant="outline">Không xác định</Badge>
  }
}

const formatDate = (date?: string | null) => {
  if (!date) return "-"
  return new Date(date).toLocaleDateString("vi-VN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  })
}

const getInitials = (name: string) =>
  name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)

function DelegatesTableImpl({ data, isLoading, onView, onEdit, onDelete }: Props) {
  return (
    <div className="overflow-x-auto">
      {isLoading && (
        <div className="py-6 text-center text-sm text-muted-foreground">Đang tải dữ liệu...</div>
      )}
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
          {data.map((delegate) => (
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
                  <div>{delegate.email || "-"}</div>
                  <div className="text-muted-foreground">{delegate.phone || "-"}</div>
                </div>
              </TableCell>
              <TableCell>{getStatusBadge(delegate.status)}</TableCell>
              <TableCell>
                <div className="text-sm">{formatDate(delegate.registeredAt)}</div>
              </TableCell>
              <TableCell>
                <div className="text-sm">
                  <div className="font-medium">{delegate.totalCheckins} lần</div>
                  {delegate.lastCheckinTime && (
                    <div className="text-muted-foreground">Cuối: {formatDate(delegate.lastCheckinTime)}</div>
                  )}
                </div>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="sm" className="bg-transparent" onClick={() => onView(delegate)}>
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm" className="bg-transparent" onClick={() => onEdit(delegate)}>
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-destructive bg-transparent"
                    onClick={() => onDelete(delegate)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {data.length === 0 && !isLoading && (
        <div className="text-center py-8 text-muted-foreground">Không có dữ liệu</div>
      )}
    </div>
  )
}

export const DelegatesTable = memo(DelegatesTableImpl)



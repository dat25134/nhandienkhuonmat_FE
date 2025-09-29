"use client"

import { memo } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Calendar, Clock } from "lucide-react"
import type { CheckinRecord } from "../types"

interface Props {
  records: CheckinRecord[]
  isLoading?: boolean
}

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

function CheckinTableImpl({ records, isLoading }: Props) {
  return (
    <div className="overflow-x-auto">
      {isLoading && (
        <div className="py-6 text-center text-sm text-muted-foreground">Đang tải dữ liệu...</div>
      )}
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
          {records.map((record) => (
            <TableRow key={record.id}>
              <TableCell>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <div className="text-sm">
                    <div className="font-medium">{formatDateTime(record.checkinTime).split(" ")[0]}</div>
                    <div className="text-muted-foreground">{formatDateTime(record.checkinTime).split(" ")[1]}</div>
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
                <div className="text-sm text-muted-foreground max-w-32 truncate">{record.notes || "Không có"}</div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {records.length === 0 && (
        <div className="text-center py-8">
          <Clock className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">Không tìm thấy lịch sử check-in nào phù hợp với tiêu chí tìm kiếm.</p>
        </div>
      )}
    </div>
  )
}

export const CheckinTable = memo(CheckinTableImpl)



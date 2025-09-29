"use client"

import { memo } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import type { Delegate } from "../types"

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  delegate: Delegate | null
}

const getInitials = (name: string) =>
  name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)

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

function DelegateDetailDialogImpl({ open, onOpenChange, delegate }: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-xl">Thông tin đại biểu</DialogTitle>
          <DialogDescription>Chi tiết hồ sơ và các thống kê gần đây</DialogDescription>
        </DialogHeader>
        {delegate && (
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <Avatar className="h-16 w-16">
                <AvatarImage src={delegate.avatar || "/placeholder.svg"} alt={delegate.name} />
                <AvatarFallback className="text-lg">{getInitials(delegate.name)}</AvatarFallback>
              </Avatar>
              <div>
                <h3 className="text-xl font-semibold leading-tight">{delegate.name}</h3>
                <p className="text-muted-foreground">{delegate.position || "-"}</p>
                <p className="text-muted-foreground">{delegate.organization}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium mb-2">Liên hệ</h4>
                <div className="space-y-1 text-sm">
                  <p>Email: {delegate.email || "-"}</p>
                  <p>Điện thoại: {delegate.phone || "-"}</p>
                  <p>Mã thẻ: {delegate.badgeId || "-"}</p>
                </div>
              </div>
              <div>
                <h4 className="font-medium mb-2">Thống kê</h4>
                <div className="space-y-1 text-sm">
                  <p>Đăng ký: {formatDate(delegate.registeredAt)}</p>
                  <p>Số lần check-in: {delegate.totalCheckins}</p>
                  <p>Check-in cuối: {formatDate(delegate.lastCheckinTime)}</p>
                </div>
              </div>
            </div>

            {delegate.trainingImageUrls && delegate.trainingImageUrls.length > 0 && (
              <div>
                <h4 className="font-medium mb-2">Ảnh đã training</h4>
                <div className="grid grid-cols-3 gap-3">
                  {delegate.trainingImageUrls.slice(0, 3).map((url, idx) => (
                    <div key={idx} className="aspect-square overflow-hidden rounded-md border">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={url} alt={`training-${idx + 1}`} className="h-full w-full object-cover" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {delegate.notes && (
              <div>
                <h4 className="font-medium mb-2">Ghi chú</h4>
                <p className="text-sm text-muted-foreground">{delegate.notes}</p>
              </div>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}

export const DelegateDetailDialog = memo(DelegateDetailDialogImpl)



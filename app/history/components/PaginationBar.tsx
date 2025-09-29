"use client"

import { memo } from "react"
import { Button } from "@/components/ui/button"

interface Props {
  page: number
  totalPages: number
  totalItems?: number
  pageSize?: number
  onPageChange: (page: number) => void
}

function PaginationBarImpl({ page, totalPages, totalItems, pageSize, onPageChange }: Props) {
  const canPrev = page > 1
  const canNext = totalPages > 0 && page < totalPages

  return (
    <div className="flex items-center justify-between mt-4">
      <div className="text-sm text-muted-foreground">
        {typeof totalItems === "number" && typeof pageSize === "number"
          ? `Hiển thị ${(page - 1) * pageSize + 1}-${Math.min(page * pageSize, totalItems)} trên ${totalItems}`
          : totalPages > 0
          ? `Trang ${page}/${totalPages}`
          : ""}
      </div>
      <div className="flex gap-2">
        <Button variant="outline" onClick={() => onPageChange(1)} disabled={!canPrev}>
          « Đầu
        </Button>
        <Button variant="outline" onClick={() => onPageChange(page - 1)} disabled={!canPrev}>
          ‹ Trước
        </Button>
        <Button variant="outline" onClick={() => onPageChange(page + 1)} disabled={!canNext}>
          Sau ›
        </Button>
        <Button variant="outline" onClick={() => onPageChange(totalPages)} disabled={!canNext}>
          Cuối »
        </Button>
      </div>
    </div>
  )
}

export const PaginationBar = memo(PaginationBarImpl)



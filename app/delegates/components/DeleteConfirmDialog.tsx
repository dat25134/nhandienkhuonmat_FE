"use client"

import { memo } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: () => Promise<void> | void
  loading?: boolean
  title?: string
  description?: string
}

function DeleteConfirmDialogImpl({ open, onOpenChange, onConfirm, loading, title, description }: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl text-destructive">{title || "Xóa đại biểu?"}</DialogTitle>
          <DialogDescription>{description || "Hành động này không thể hoàn tác."}</DialogDescription>
        </DialogHeader>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="bg-transparent">Hủy</Button>
          <Button variant="destructive" onClick={onConfirm} disabled={!!loading}>
            {loading ? "Đang xóa..." : "Xóa"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export const DeleteConfirmDialog = memo(DeleteConfirmDialogImpl)



"use client"

import { memo, useEffect, useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import type { Delegate } from "../types"

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  initial: Delegate | null
  onSubmit: (data: Partial<Delegate>) => Promise<void> | void
  submitting?: boolean
}

function DelegateEditDialogImpl({ open, onOpenChange, initial, onSubmit, submitting }: Props) {
  const [form, setForm] = useState<Partial<Delegate>>({})

  useEffect(() => {
    setForm(initial || {})
  }, [initial])

  const set = (key: keyof Delegate) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }))

  const handleSubmit = async () => {
    // Ensure trainingImageUrls, avatar (immutable training images) are not sent unless edited explicitly
    const { trainingImageUrls, ...payload } = form
    await onSubmit(payload)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle className="text-xl">Chỉnh sửa đại biểu</DialogTitle>
        </DialogHeader>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label>Họ tên</Label>
            <Input value={form.name || ""} onChange={set("name")} placeholder="Nguyễn Văn A" />
          </div>
          <div>
            <Label>Tổ chức</Label>
            <Input value={form.organization || ""} onChange={set("organization")} placeholder="Công ty ABC" />
          </div>
          <div>
            <Label>Chức vụ</Label>
            <Input value={form.position || ""} onChange={set("position")} placeholder="Giám đốc" />
          </div>
          <div>
            <Label>Email</Label>
            <Input type="email" value={form.email || ""} onChange={set("email")} placeholder="email@example.com" />
          </div>
          <div>
            <Label>Điện thoại</Label>
            <Input value={form.phone || ""} onChange={set("phone")} placeholder="0901234567" />
          </div>
          <div>
            <Label>Mã thẻ</Label>
            <Input value={form.badgeId || ""} onChange={set("badgeId")} placeholder="B-001" />
          </div>
          <div className="md:col-span-2">
            <Label>Ghi chú</Label>
            <Input value={form.notes || ""} onChange={set("notes")} placeholder="Ghi chú thêm" />
          </div>
        </div>
        {initial?.trainingImageUrls && initial.trainingImageUrls.length > 0 && (
          <div>
            <h4 className="font-medium mt-4 mb-2">Ảnh đã training (không thể chỉnh sửa)</h4>
            <div className="grid grid-cols-3 gap-3">
              {initial.trainingImageUrls.slice(0, 3).map((url, idx) => (
                <div key={idx} className="aspect-square overflow-hidden rounded-md border">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={url} alt={`training-${idx + 1}`} className="h-full w-full object-cover" />
                </div>
              ))}
            </div>
          </div>
        )}
        <div className="flex justify-end gap-2 pt-4">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="bg-transparent">Hủy</Button>
          <Button onClick={handleSubmit} disabled={!!submitting}>Lưu</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export const DelegateEditDialog = memo(DelegateEditDialogImpl)



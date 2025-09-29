"use client"

import { memo, useEffect, useMemo, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DatePickerWithRange } from "@/components/date-range-picker"
import { Search, Filter, Download } from "lucide-react"
import type { DateRange } from "react-day-picker"

interface Props {
  search: string
  status: string
  dateRange: DateRange | undefined
  onSearchChange: (value: string) => void
  onStatusChange: (value: string) => void
  onDateRangeChange: (range: DateRange | undefined) => void
  onExport: () => void
  exporting?: boolean
}

function useDebouncedValue<T>(value: T, delayMs: number) {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delayMs)
    return () => clearTimeout(t)
  }, [value, delayMs])
  return debounced
}

function FiltersBarImpl({ search, status, dateRange, onSearchChange, onStatusChange, onDateRangeChange, onExport, exporting }: Props) {
  const [searchLocal, setSearchLocal] = useState(search)
  const debounced = useDebouncedValue(searchLocal, 350)

  useEffect(() => {
    onSearchChange(debounced)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced])

  useEffect(() => {
    setSearchLocal(search)
  }, [search])

  return (
    <Card className="mb-6">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">Tìm kiếm và lọc</CardTitle>
          <Button onClick={onExport} variant="outline" className="bg-transparent" disabled={!!exporting}>
            <Download className="h-4 w-4 mr-2" />
            {exporting ? "Đang xuất..." : "Xuất dữ liệu"}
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
                value={searchLocal}
                onChange={(e) => setSearchLocal(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
          <div className="w-full lg:w-48">
            <Select value={status} onValueChange={onStatusChange}>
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
            <DatePickerWithRange date={dateRange} setDate={onDateRangeChange} />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export const FiltersBar = memo(FiltersBarImpl)



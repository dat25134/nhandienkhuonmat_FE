"use client"

import { memo, useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, Filter } from "lucide-react"
import type { DateRange } from "react-day-picker"
import { DatePickerWithRange } from "@/components/date-range-picker"

interface Props {
  search: string
  status: string
  organization: string
  checkedIn: string
  dateRange: DateRange | undefined
  onSearchChange: (v: string) => void
  onStatusChange: (v: string) => void
  onOrganizationChange: (v: string) => void
  onCheckedInChange: (v: string) => void
  onDateRangeChange: (r: DateRange | undefined) => void
}

function useDebounced<T>(value: T, delay: number) {
  const [v, setV] = useState(value)
  useEffect(() => {
    const t = setTimeout(() => setV(value), delay)
    return () => clearTimeout(t)
  }, [value, delay])
  return v
}

function FiltersBarImpl({ search, status, organization, checkedIn, dateRange, onSearchChange, onStatusChange, onOrganizationChange, onCheckedInChange, onDateRangeChange }: Props) {
  const [localSearch, setLocalSearch] = useState(search)
  const debounced = useDebounced(localSearch, 350)

  useEffect(() => {
    onSearchChange(debounced)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced])

  useEffect(() => setLocalSearch(search), [search])

  return (
    <Card className="mb-6">
      <CardHeader>
        <CardTitle className="text-lg">Tìm kiếm và lọc</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="md:col-span-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Tìm theo tên, email, điện thoại hoặc mã"
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
          <div>
            <Select value={status} onValueChange={onStatusChange}>
              <SelectTrigger>
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Trạng thái" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả</SelectItem>
                <SelectItem value="active">Hoạt động</SelectItem>
                <SelectItem value="inactive">Tạm ngưng</SelectItem>
                <SelectItem value="blacklisted">Blacklist</SelectItem>
                <SelectItem value="pending">Chờ xử lý</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Input placeholder="Tổ chức" value={organization} onChange={(e) => onOrganizationChange(e.target.value)} />
          </div>
          <div>
            <Select value={checkedIn} onValueChange={onCheckedInChange}>
              <SelectTrigger>
                <SelectValue placeholder="Đã check-in" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả</SelectItem>
                <SelectItem value="yes">Đã check-in</SelectItem>
                <SelectItem value="no">Chưa check-in</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="md:col-span-2 lg:col-span-2">
            <DatePickerWithRange date={dateRange} setDate={onDateRangeChange} />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export const DelegatesFiltersBar = memo(FiltersBarImpl)



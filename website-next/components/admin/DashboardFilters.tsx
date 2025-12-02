"use client"

import { useRouter, useSearchParams, usePathname } from "next/navigation"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useState, useEffect } from "react"
import { Filter, Calendar } from "lucide-react"

export default function DashboardFilters({ showShift = true }: { showShift?: boolean }) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  
  const [dateRange, setDateRange] = useState(searchParams.get("range") || "this-month")
  const [shift, setShift] = useState(searchParams.get("shift") || "all")
  const [startDate, setStartDate] = useState(searchParams.get("startDate") || "")
  const [endDate, setEndDate] = useState(searchParams.get("endDate") || "")
  const [isCustom, setIsCustom] = useState(searchParams.get("range") === "custom")

  // Update state when URL changes
  useEffect(() => {
    const range = searchParams.get("range") || "today"
    setDateRange(range)
    setIsCustom(range === "custom")
    
    if (range === "custom") {
      setStartDate(searchParams.get("startDate") || "")
      setEndDate(searchParams.get("endDate") || "")
    } else {
      setStartDate("")
      setEndDate("")
    }

    if (showShift) {
      setShift(searchParams.get("shift") || "all")
    }
  }, [searchParams, showShift])

  const handleApply = () => {
    const params = new URLSearchParams(searchParams.toString())
    params.set("range", dateRange)
    
    if (dateRange === "custom") {
      if (startDate) params.set("startDate", startDate)
      if (endDate) params.set("endDate", endDate)
    } else {
      params.delete("startDate")
      params.delete("endDate")
    }

    if (showShift) {
      if (shift && shift !== "all") {
        params.set("shift", shift)
      } else {
        params.delete("shift")
      }
    }
    router.push(`${pathname}?${params.toString()}`)
  }

  return (
    <div className="flex flex-wrap gap-2 items-center mb-6 bg-white p-4 rounded-lg shadow-sm border">
      <div className="flex items-center gap-2 mr-2 text-gray-500">
        <Filter size={18} />
        <span className="text-sm font-medium">Filters:</span>
      </div>
      
      <Select value={dateRange} onValueChange={(val) => {
        setDateRange(val)
        setIsCustom(val === "custom")
      }}>
        <SelectTrigger className="w-[180px] bg-white">
          <SelectValue placeholder="Select Date Range" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="today">Today</SelectItem>
          <SelectItem value="yesterday">Yesterday</SelectItem>
          <SelectItem value="this-week">This Week</SelectItem>
          <SelectItem value="last-week">Last Week</SelectItem>
          <SelectItem value="this-month">This Month</SelectItem>
          <SelectItem value="last-month">Last Month</SelectItem>
          <SelectItem value="custom">Custom Range</SelectItem>
        </SelectContent>
      </Select>

      {isCustom && (
        <div className="flex items-center gap-2">
          <Input 
            type="date" 
            value={startDate} 
            onChange={(e) => setStartDate(e.target.value)}
            className="w-[140px]"
          />
          <span className="text-gray-400">-</span>
          <Input 
            type="date" 
            value={endDate} 
            onChange={(e) => setEndDate(e.target.value)}
            className="w-[140px]"
          />
        </div>
      )}

      {showShift && (
        <Select value={shift} onValueChange={setShift}>
          <SelectTrigger className="w-[150px] bg-white">
            <SelectValue placeholder="All Shifts" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Shifts</SelectItem>
            <SelectItem value="morning">Morning</SelectItem>
            <SelectItem value="afternoon">Afternoon</SelectItem>
            <SelectItem value="evening">Evening</SelectItem>
          </SelectContent>
        </Select>
      )}

      <Button onClick={handleApply} variant="default" size="sm">
        Apply Filters
      </Button>
    </div>
  )
}

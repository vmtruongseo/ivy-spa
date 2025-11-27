"use client"

import { useRouter, useSearchParams, usePathname } from "next/navigation"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useState, useEffect } from "react"
import { Filter, ArrowUpDown } from "lucide-react"
import SearchInput from "./SearchInput"

export default function FinanceToolbar() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  
  const [dateRange, setDateRange] = useState(searchParams.get("range") || "this-month")
  const [startDate, setStartDate] = useState(searchParams.get("startDate") || "")
  const [endDate, setEndDate] = useState(searchParams.get("endDate") || "")
  const [isCustom, setIsCustom] = useState(searchParams.get("range") === "custom")
  const [sort, setSort] = useState(searchParams.get("sort") || "newest")

  // Update state when URL changes
  useEffect(() => {
    const range = searchParams.get("range") || "this-month"
    setDateRange(range)
    setIsCustom(range === "custom")
    
    if (range === "custom") {
      setStartDate(searchParams.get("startDate") || "")
      setEndDate(searchParams.get("endDate") || "")
    }

    setSort(searchParams.get("sort") || "newest")
  }, [searchParams])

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

    params.set("sort", sort)
    
    router.push(`${pathname}?${params.toString()}`)
  }

  return (
    <div className="flex flex-col xl:flex-row gap-4 items-start xl:items-center justify-between bg-white p-4 rounded-lg shadow-sm border border-gray-100 mb-6">
      <div className="w-full xl:w-1/3">
        <SearchInput placeholder="Search orders or expenses..." />
      </div>

      <div className="flex flex-wrap gap-2 items-center w-full xl:w-auto">
        <div className="flex items-center gap-2 text-gray-500">
            <Filter size={16} />
            <span className="text-sm font-medium hidden sm:inline">Filter:</span>
        </div>
        
        <Select value={dateRange} onValueChange={(val) => {
            setDateRange(val)
            setIsCustom(val === "custom")
        }}>
            <SelectTrigger className="w-[140px] h-9 text-sm">
            <SelectValue placeholder="Date Range" />
            </SelectTrigger>
            <SelectContent>
            <SelectItem value="today">Today</SelectItem>
            <SelectItem value="yesterday">Yesterday</SelectItem>
            <SelectItem value="this-week">This Week</SelectItem>
            <SelectItem value="last-week">Last Week</SelectItem>
            <SelectItem value="this-month">This Month</SelectItem>
            <SelectItem value="last-month">Last Month</SelectItem>
            <SelectItem value="custom">Custom</SelectItem>
            </SelectContent>
        </Select>

        {isCustom && (
            <div className="flex items-center gap-2">
            <Input 
                type="date" 
                value={startDate} 
                onChange={(e) => setStartDate(e.target.value)}
                className="w-[130px] h-9 text-sm"
            />
            <span className="text-gray-400">-</span>
            <Input 
                type="date" 
                value={endDate} 
                onChange={(e) => setEndDate(e.target.value)}
                className="w-[130px] h-9 text-sm"
            />
            </div>
        )}

        <div className="w-px h-6 bg-gray-200 mx-2 hidden sm:block"></div>

        <div className="flex items-center gap-2 text-gray-500">
            <ArrowUpDown size={16} />
            <span className="text-sm font-medium hidden sm:inline">Sort:</span>
        </div>

        <Select value={sort} onValueChange={setSort}>
            <SelectTrigger className="w-[140px] h-9 text-sm">
            <SelectValue placeholder="Sort By" />
            </SelectTrigger>
            <SelectContent>
            <SelectItem value="newest">Newest</SelectItem>
            <SelectItem value="oldest">Oldest</SelectItem>
            <SelectItem value="amount-desc">Highest Amount</SelectItem>
            <SelectItem value="amount-asc">Lowest Amount</SelectItem>
            </SelectContent>
        </Select>

        <Button onClick={handleApply} variant="default" size="sm" className="ml-auto xl:ml-2">
            Apply
        </Button>
      </div>
    </div>
  )
}

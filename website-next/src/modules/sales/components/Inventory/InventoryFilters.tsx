"use client"

import { useRouter, useSearchParams } from "next/navigation"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface InventoryFiltersProps {
  locations: { id: string; name: string }[]
}

export default function InventoryFilters({ locations }: InventoryFiltersProps) {
  const router = useRouter()
  const searchParams = useSearchParams()

  const currentBranch = searchParams.get("branch") || "all"
  const currentStatus = searchParams.get("status") || "all"

  const handleFilterChange = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString())
    if (value === "all") {
      params.delete(key)
    } else {
      params.set(key, value)
    }
    router.push(`?${params.toString()}`)
  }

  return (
    <div className="flex gap-2">
      <Select value={currentBranch} onValueChange={(v) => handleFilterChange("branch", v)}>
        <SelectTrigger className="w-[180px] bg-white">
          <SelectValue placeholder="All Branches" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Branches</SelectItem>
          {locations.map(loc => (
            <SelectItem key={loc.id} value={loc.id}>{loc.name}</SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={currentStatus} onValueChange={(v) => handleFilterChange("status", v)}>
        <SelectTrigger className="w-[150px] bg-white">
          <SelectValue placeholder="All Status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Status</SelectItem>
          <SelectItem value="low">Low Stock</SelectItem>
          <SelectItem value="out">Out of Stock</SelectItem>
        </SelectContent>
      </Select>
    </div>
  )
}

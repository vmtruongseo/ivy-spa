"use client"

import { useRouter, useSearchParams } from "next/navigation"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface InventoryFiltersProps {
  locations: { id: string; name: string }[];
  suppliers: { id: string; name: string }[];
}

export default function InventoryFilters({ locations, suppliers }: InventoryFiltersProps) {
  const router = useRouter()
  const searchParams = useSearchParams()

  const currentBranch = searchParams.get("branch") || "all"
  const currentStatus = searchParams.get("status") || "all"
  const currentType = searchParams.get("type") || "all"
  const currentSupplier = searchParams.get("supplier") || "all"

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
    <div className="flex gap-2 flex-wrap">
      <Select value={currentBranch} onValueChange={(v) => handleFilterChange("branch", v)}>
        <SelectTrigger className="w-[160px] bg-white">
          <SelectValue placeholder="All Branches" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Branches</SelectItem>
          {locations.map(loc => (
            <SelectItem key={loc.id} value={loc.id}>{loc.name}</SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={currentType} onValueChange={(v) => handleFilterChange("type", v)}>
        <SelectTrigger className="w-[160px] bg-white">
          <SelectValue placeholder="All Types" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Types</SelectItem>
          <SelectItem value="retail">Retail Product</SelectItem>
          <SelectItem value="consumable">Consumable</SelectItem>
          <SelectItem value="asset">Asset</SelectItem>
        </SelectContent>
      </Select>

      <Select value={currentSupplier} onValueChange={(v) => handleFilterChange("supplier", v)}>
        <SelectTrigger className="w-[160px] bg-white">
          <SelectValue placeholder="All Suppliers" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Suppliers</SelectItem>
          {suppliers.map(sup => (
            <SelectItem key={sup.id} value={sup.id}>{sup.name}</SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={currentStatus} onValueChange={(v) => handleFilterChange("status", v)}>
        <SelectTrigger className="w-[140px] bg-white">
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

"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { AlertTriangle, Package } from "lucide-react"

interface InventoryItem {
  id: string
  name: string
  sku: string
  currentStock: number
  minStock: number
  location: string
}

interface InventoryStatusProps {
  lowStockItems: InventoryItem[]
}

export default function InventoryStatus({ lowStockItems }: InventoryStatusProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-base font-medium">
          Inventory Alerts
        </CardTitle>
        <Package className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="space-y-4 mt-4">
          {lowStockItems.length === 0 ? (
            <p className="text-sm text-muted-foreground">All stock levels are healthy.</p>
          ) : (
            lowStockItems.map((item) => (
              <div key={item.id} className="flex items-center justify-between border-b pb-2 last:border-0 last:pb-0">
                <div className="space-y-1">
                  <p className="text-sm font-medium leading-none">{item.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {item.location} • SKU: {item.sku}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="text-right">
                    <p className="text-sm font-bold text-red-500">{item.currentStock} left</p>
                    <p className="text-xs text-muted-foreground">Min: {item.minStock}</p>
                  </div>
                  <Badge variant="destructive" className="h-6 w-6 p-0 flex items-center justify-center rounded-full">
                    <AlertTriangle className="h-3 w-3" />
                  </Badge>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  )
}

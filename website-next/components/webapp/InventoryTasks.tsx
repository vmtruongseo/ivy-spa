"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { AlertTriangle, ShoppingCart } from "lucide-react"

interface InventoryTask {
  id: string
  name: string
  currentStock: number
  minStock: number
  status: "critical" | "warning"
}

interface InventoryTasksProps {
  tasks: InventoryTask[]
}

export default function InventoryTasks({ tasks }: InventoryTasksProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-base font-medium">
          Inventory Tasks
        </CardTitle>
        <ShoppingCart className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="space-y-4 mt-4">
          {tasks.length === 0 ? (
            <p className="text-sm text-muted-foreground">No inventory tasks pending.</p>
          ) : (
            tasks.map((task) => (
              <div key={task.id} className="flex items-center justify-between border-b pb-2 last:border-0 last:pb-0">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium leading-none">{task.name}</p>
                    {task.status === "critical" && (
                        <Badge variant="destructive" className="text-[10px] h-5 px-1">Critical</Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Stock: {task.currentStock} (Min: {task.minStock})
                  </p>
                </div>
                <Button size="sm" variant="outline" className="h-8 text-xs">
                  Restock
                </Button>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  )
}

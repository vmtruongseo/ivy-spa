"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Minus, Plus, Save, X } from "lucide-react"
import { adjustStock } from "@/actions/inventory"
import { toast } from "sonner"

interface QuickStockAdjustProps {
  stockId: string
  currentQuantity: number
  unit: string
}

export default function QuickStockAdjust({ stockId, currentQuantity, unit }: QuickStockAdjustProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [quantity, setQuantity] = useState(currentQuantity)
  const [loading, setLoading] = useState(false)

  const handleSave = async () => {
    if (quantity === currentQuantity) {
        setIsEditing(false)
        return
    }
    setLoading(true)
    const result = await adjustStock(stockId, quantity, "Manual adjustment")
    if (result.success) {
      toast.success("Stock updated")
      setIsEditing(false)
    } else {
      toast.error("Failed to update stock")
      setQuantity(currentQuantity)
    }
    setLoading(false)
  }

  if (isEditing) {
    return (
      <div className="flex items-center gap-1 justify-end">
        <Button 
            variant="outline" 
            size="icon" 
            className="h-7 w-7" 
            onClick={() => setQuantity(q => Math.max(0, q - 1))}
            disabled={loading}
        >
            <Minus size={12} />
        </Button>
        <Input 
            type="number" 
            value={quantity} 
            onChange={(e) => setQuantity(Number(e.target.value))}
            className="h-7 w-16 text-center p-0 text-xs"
            disabled={loading}
        />
        <Button 
            variant="outline" 
            size="icon" 
            className="h-7 w-7" 
            onClick={() => setQuantity(q => q + 1)}
            disabled={loading}
        >
            <Plus size={12} />
        </Button>
        <Button 
            variant="ghost" 
            size="icon" 
            className="h-7 w-7 text-green-600 hover:text-green-700 hover:bg-green-50" 
            onClick={handleSave}
            disabled={loading}
        >
            <Save size={14} />
        </Button>
        <Button 
            variant="ghost" 
            size="icon" 
            className="h-7 w-7 text-red-600 hover:text-red-700 hover:bg-red-50" 
            onClick={() => {
                setQuantity(currentQuantity)
                setIsEditing(false)
            }}
            disabled={loading}
        >
            <X size={14} />
        </Button>
      </div>
    )
  }

  return (
    <div className="flex items-center gap-2 justify-end group">
        <span className="font-medium text-gray-900">{currentQuantity} {unit}</span>
        <Button 
            variant="ghost" 
            size="sm" 
            className="h-7 px-2 text-ivy-primary opacity-0 group-hover:opacity-100 transition-opacity hover:bg-ivy-primary/10"
            onClick={() => {
                setQuantity(currentQuantity)
                setIsEditing(true)
            }}
        >
            Adjust
        </Button>
    </div>
  )
}

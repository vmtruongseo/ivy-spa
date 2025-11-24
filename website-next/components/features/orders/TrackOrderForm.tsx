"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Search, Package, Clock, CheckCircle, XCircle } from "lucide-react"
import { toast } from "sonner"
import { formatCurrency } from "@/lib/utils"

export function TrackOrderForm() {
  const [orderId, setOrderId] = useState("")
  const [loading, setLoading] = useState(false)
  const [order, setOrder] = useState<any>(null)

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!orderId) return

    setLoading(true)
    setOrder(null)

    try {
      const res = await fetch(`/api/orders/${orderId}`)
      if (!res.ok) {
        throw new Error("Order not found")
      }
      const data = await res.json()
      setOrder(data)
    } catch (error) {
      toast.error("Không tìm thấy đơn hàng. Vui lòng kiểm tra lại mã.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleTrack} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="orderId">Mã Đơn Hàng</Label>
          <div className="flex gap-2">
            <Input
              id="orderId"
              placeholder="Ví dụ: 6743..."
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
              className="flex-1"
            />
            <Button type="submit" disabled={loading} className="bg-ivy-primary hover:bg-ivy-primary/90 text-white">
              {loading ? "Đang tìm..." : <Search className="w-4 h-4" />}
            </Button>
          </div>
        </div>
      </form>

      {order && (
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 space-y-4 animate-in fade-in slide-in-from-bottom-4">
          <div className="flex items-center justify-between border-b pb-4">
            <div>
              <p className="text-sm text-gray-500">Đơn hàng</p>
              <p className="font-mono font-bold text-gray-900">#{order.id.slice(-6).toUpperCase()}</p>
            </div>
            <StatusBadge status={order.status} />
          </div>

          <div className="space-y-2">
            <p className="text-sm font-medium text-gray-900">Chi tiết:</p>
            {order.items?.map((item: any, idx: number) => (
              <div key={idx} className="flex justify-between text-sm">
                <span className="text-gray-600">
                  {item.quantity}x {item.product?.name || item.service?.name?.vi || item.service?.name || "Sản phẩm"}
                </span>
                <span className="font-medium">{formatCurrency(item.price)}</span>
              </div>
            ))}
          </div>

          <div className="border-t pt-4 flex justify-between items-center">
            <span className="font-bold text-gray-900">Tổng cộng</span>
            <span className="font-bold text-ivy-primary text-lg">
              {formatCurrency(order.total)}
            </span>
          </div>
        </div>
      )}
    </div>
  )
}

function StatusBadge({ status }: { status: string }) {
  const styles = {
    pending: "bg-yellow-100 text-yellow-800",
    completed: "bg-green-100 text-green-800",
    cancelled: "bg-red-100 text-red-800",
  }
  
  const labels = {
    pending: "Chờ xử lý",
    completed: "Hoàn thành",
    cancelled: "Đã hủy",
  }

  const icons = {
    pending: Clock,
    completed: CheckCircle,
    cancelled: XCircle,
  }

  const Icon = icons[status as keyof typeof icons] || Package
  const style = styles[status as keyof typeof styles] || "bg-gray-100 text-gray-800"
  const label = labels[status as keyof typeof labels] || status

  return (
    <span className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${style}`}>
      <Icon className="w-3.5 h-3.5" />
      {label}
    </span>
  )
}

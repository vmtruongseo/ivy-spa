import { Metadata } from "next"
import { TrackOrderForm } from "@/components/features/orders/TrackOrderForm"

export const metadata: Metadata = {
  title: "Track Order - IVY Beauty & Spa",
  description: "Track the status of your order or booking.",
}

export default function TrackOrderPage() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center bg-ivy-bg py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <h2 className="mt-6 text-3xl font-playfair font-bold text-gray-900">
            Tra Cứu Đơn Hàng
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Nhập mã đơn hàng để kiểm tra trạng thái
          </p>
        </div>
        <TrackOrderForm />
      </div>
    </div>
  )
}

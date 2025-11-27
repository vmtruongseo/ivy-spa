import { Metadata } from "next"
import { auth } from "@/auth"
import { getPayloadClient } from "@/lib/payload"
import { notFound } from "next/navigation"
import { format } from "date-fns"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import { PrintButton } from "@/components/account/PrintButton"

export const metadata: Metadata = {
  title: "Invoice Details - IVY Beauty & Spa",
}

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const session = await auth()
  if (!session?.user?.id) return null

  const payload = await getPayloadClient()
  const order = await payload.findByID({
    collection: 'orders',
    id: resolvedParams.id,
    depth: 2,
  })

  if (!order || (order.customerInfo?.user as any)?.id !== session.user.id) {
    notFound()
  }

  const subtotal = order.items.reduce((acc, item) => acc + (item.price * item.quantity), 0);

  return (
    <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100 max-w-4xl mx-auto print:shadow-none print:border-none">
      {/* Header Actions */}
      <div className="flex justify-between items-center mb-8 print:hidden">
        <Link href="/account/invoices" className="text-gray-500 hover:text-ivy-primary flex items-center gap-2">
          <ArrowLeft className="w-4 h-4" />
          Back to Invoices
        </Link>
        <PrintButton />
      </div>

      {/* Invoice Header */}
      <div className="flex justify-between items-start border-b border-gray-100 pb-8 mb-8">
        <div>
          <h1 className="text-3xl font-playfair font-bold text-ivy-text mb-2">INVOICE</h1>
          <p className="text-gray-500">#{order.id.slice(-6).toUpperCase()}</p>
        </div>
        <div className="text-right">
          <h2 className="font-playfair font-bold text-xl text-ivy-primary mb-1">IVY Beauty & Spa</h2>
          <p className="text-sm text-gray-500">123 Luxury Ave, District 1</p>
          <p className="text-sm text-gray-500">Ho Chi Minh City, Vietnam</p>
          <p className="text-sm text-gray-500">contact@ivyspa.com</p>
        </div>
      </div>

      {/* Invoice Details */}
      <div className="grid grid-cols-2 gap-8 mb-8">
        <div>
          <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2">Billed To</h3>
          <p className="font-bold text-gray-900">{order.customerInfo?.fullName}</p>
          <p className="text-gray-600">{order.customerInfo?.email}</p>
          <p className="text-gray-600">{order.customerInfo?.phone}</p>
        </div>
        <div className="text-right">
          <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2">Invoice Details</h3>
          <div className="space-y-1">
            <div className="flex justify-end gap-4">
              <span className="text-gray-500">Date:</span>
              <span className="font-medium">{format(new Date(order.createdAt), 'MMM d, yyyy')}</span>
            </div>
            <div className="flex justify-end gap-4">
              <span className="text-gray-500">Status:</span>
              <Badge variant={order.status === 'completed' ? 'default' : 'outline'}>
                {order.status.toUpperCase()}
              </Badge>
            </div>
          </div>
        </div>
      </div>

      {/* Items Table */}
      <table className="w-full mb-8">
        <thead>
          <tr className="border-b border-gray-200">
            <th className="text-left py-3 font-bold text-gray-600">Item</th>
            <th className="text-center py-3 font-bold text-gray-600">Qty</th>
            <th className="text-right py-3 font-bold text-gray-600">Price</th>
            <th className="text-right py-3 font-bold text-gray-600">Total</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {order.items.map((item: any, index: number) => (
            <tr key={index}>
              <td className="py-4">
                <p className="font-medium text-gray-900">
                  {item.type === 'service' 
                    ? (item.service?.name?.en || item.service?.name?.vi || 'Service')
                    : (item.product?.name?.en || item.product?.name?.vi || 'Product')
                  }
                </p>
                <p className="text-sm text-gray-500 capitalize">{item.type}</p>
              </td>
              <td className="text-center py-4">{item.quantity}</td>
              <td className="text-right py-4">
                {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(item.price)}
              </td>
              <td className="text-right py-4 font-medium">
                {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(item.price * item.quantity)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Totals */}
      <div className="flex justify-end border-t border-gray-100 pt-8">
        <div className="w-64 space-y-3">
          <div className="flex justify-between text-gray-600">
            <span>Subtotal</span>
            <span>{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(subtotal)}</span>
          </div>
          {(order.discount || 0) > 0 && (
            <div className="flex justify-between text-green-600">
              <span>Discount</span>
              <span>-{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(order.discount || 0)}</span>
            </div>
          )}
          <div className="flex justify-between text-xl font-bold text-ivy-primary border-t border-gray-200 pt-3">
            <span>Total</span>
            <span>{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(order.total)}</span>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-12 text-center text-sm text-gray-400 pt-8 border-t border-gray-100">
        <p>Thank you for choosing IVY Beauty & Spa.</p>
        <p>For questions about this invoice, please contact support.</p>
      </div>
    </div>
  )
}

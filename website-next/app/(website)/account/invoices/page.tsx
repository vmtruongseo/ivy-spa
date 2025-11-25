import { Metadata } from "next"
import { auth } from "@/auth"
import { getPayloadClient } from "@/lib/payload"
import { format } from "date-fns"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Download, Printer, FileText } from "lucide-react"
import Link from "next/link"

export const metadata: Metadata = {
  title: "My Invoices - IVY Beauty & Spa",
}

export default async function InvoicesPage() {
  const session = await auth()
  
  if (!session?.user?.id) {
    return null
  }

  const payload = await getPayloadClient()
  const orders = await payload.find({
    collection: 'orders',
    where: {
      and: [
        {
          'customerInfo.user': {
            equals: session.user.id,
          },
        },
        {
          'status': {
            equals: 'completed',
          }
        }
      ]
    },
    sort: '-createdAt',
    depth: 1,
  })

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 min-h-[400px]">
      <h2 className="text-2xl font-playfair font-bold text-ivy-text mb-6">My Invoices</h2>
      
      {orders.totalDocs === 0 ? (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <FileText className="w-8 h-8 text-gray-400" />
          </div>
          <p className="text-gray-500 mb-4">No invoices found.</p>
          <p className="text-sm text-gray-400">Invoices are generated after payment is completed.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.docs.map((order: any) => (
            <div key={order.id} className="border border-gray-100 rounded-lg p-4 hover:shadow-md transition-shadow flex flex-col md:flex-row justify-between items-center gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-1">
                  <h3 className="font-bold text-gray-900">
                    Invoice #{order.id.slice(-6).toUpperCase()}
                  </h3>
                  <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                    Paid
                  </Badge>
                </div>
                <p className="text-sm text-gray-500">
                  {format(new Date(order.createdAt), 'MMMM d, yyyy')} • {order.items.length} items
                </p>
              </div>

              <div className="text-right mr-4">
                <p className="font-montserrat font-bold text-lg text-ivy-primary">
                  {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(order.total)}
                </p>
              </div>

              <div className="flex gap-2">
                <Link href={`/account/orders/${order.id}`} target="_blank">
                    <Button variant="outline" size="sm" className="gap-2">
                    <Printer className="w-4 h-4" />
                    View
                    </Button>
                </Link>
                <Button variant="ghost" size="sm" className="gap-2 text-gray-500" disabled>
                  <Download className="w-4 h-4" />
                  PDF
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

import { Metadata } from "next"
import { auth } from "@/auth"
import { getPayloadClient } from "@/lib/payload"
import { format } from "date-fns"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"

export const metadata: Metadata = {
  title: "My Orders - IVY Beauty & Spa",
}

export default async function OrdersPage() {
  const session = await auth()
  
  if (!session?.user?.id) {
    return null
  }

  const payload = await getPayloadClient()
  const orders = await payload.find({
    collection: 'orders',
    where: {
      'customerInfo.user': {
        equals: session.user.id,
      },
    },
    sort: '-createdAt',
    depth: 1,
  })

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 min-h-[400px]">
      <h2 className="text-2xl font-playfair font-bold text-ivy-text mb-6">My Orders</h2>
      
      {orders.totalDocs === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500 mb-4">You haven't placed any orders yet.</p>
          <Link href="/products" className="inline-block px-6 py-3 bg-ivy-primary text-white rounded-lg font-medium hover:bg-ivy-primary/90 transition-colors">
            Shop Products
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.docs.map((order: any) => (
            <div key={order.id} className="border border-gray-100 rounded-lg p-4 hover:shadow-md transition-shadow">
              <div className="flex flex-col md:flex-row justify-between gap-4">
                <div className="space-y-2 flex-1">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <h3 className="font-playfair font-bold text-lg text-ivy-text">
                        Order #{order.id.slice(-6).toUpperCase()}
                      </h3>
                      <Badge variant={
                        order.status === 'completed' ? 'default' : 
                        order.status === 'cancelled' ? 'destructive' : 'outline'
                      }>
                        {order.status}
                      </Badge>
                    </div>
                    <span className="font-montserrat font-bold text-ivy-primary">
                      {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(order.total)}
                    </span>
                  </div>
                  
                  <div className="text-sm text-gray-500">
                    {format(new Date(order.createdAt), 'MMMM d, yyyy h:mm a')}
                  </div>

                  <div className="mt-2 space-y-1">
                    {order.items.map((item: any, index: number) => (
                      <div key={index} className="flex items-center justify-between text-sm">
                        <span className="text-gray-700">
                          {item.quantity}x {item.type === 'service' 
                            ? (item.service?.name?.en || item.service?.name?.vi || 'Service')
                            : (item.product?.name?.en || item.product?.name?.vi || 'Product')
                          }
                        </span>
                        <span className="text-gray-500">
                          {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(item.price)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

import { Metadata } from "next"
import { auth } from "@/auth"
import { getPayloadClient } from "@/lib/payload"
import { format } from "date-fns"
import { Calendar, Clock, MapPin, RotateCcw } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export const metadata: Metadata = {
  title: "My Bookings - IVY Beauty & Spa",
}

export default async function BookingsPage() {
  const session = await auth()
  
  if (!session?.user?.id) {
    return null
  }

  const payload = await getPayloadClient()
  const bookings = await payload.find({
    collection: 'bookings',
    where: {
      'customer.user': {
        equals: session.user.id,
      },
    },
    sort: '-startTime',
    depth: 2,
  })

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 min-h-[400px]">
      <h2 className="text-2xl font-playfair font-bold text-ivy-text mb-6">My Bookings</h2>
      
      {bookings.totalDocs === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500 mb-4">You haven't made any appointments yet.</p>
          <Link href="/booking" className="inline-block px-6 py-3 bg-ivy-primary text-white rounded-lg font-medium hover:bg-ivy-primary/90 transition-colors">
            Book an Appointment
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.docs.map((booking: any) => (
            <div key={booking.id} className="border border-gray-100 rounded-lg p-4 hover:shadow-md transition-shadow">
              <div className="flex flex-col md:flex-row justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-playfair font-bold text-lg text-ivy-text">
                      {Array.isArray(booking.service) 
                        ? booking.service.map((s: any) => s.name?.en || s.name?.vi || s.name).join(', ')
                        : booking.service?.name?.en || booking.service?.name?.vi || booking.service?.name || 'Service'}
                    </h3>
                    <Badge variant={
                      booking.status === 'confirmed' ? 'default' : 
                      booking.status === 'completed' ? 'secondary' : 
                      booking.status === 'cancelled' ? 'destructive' : 'outline'
                    }>
                      {booking.status}
                    </Badge>
                  </div>
                  
                  <div className="flex flex-col gap-1 text-sm text-gray-600">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-ivy-primary" />
                      <span>{format(new Date(booking.startTime), 'EEEE, MMMM d, yyyy')}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-ivy-primary" />
                      <span>{format(new Date(booking.startTime), 'h:mm a')} - {format(new Date(booking.endTime), 'h:mm a')}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-ivy-primary" />
                      <span>{booking.location?.name?.en || booking.location?.name?.vi || booking.location?.name || 'Location'}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center">
                  <Button asChild variant="outline" size="sm" className="w-full md:w-auto gap-2">
                    <Link href={`/booking?serviceId=${Array.isArray(booking.service) ? booking.service[0]?.id : booking.service?.id}&locationId=${booking.location?.id}`}>
                      <RotateCcw className="w-4 h-4" />
                      Book Again
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

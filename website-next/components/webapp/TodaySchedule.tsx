"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Calendar, Clock, User, MapPin } from "lucide-react"
import { format, parseISO } from "date-fns"
import { Badge } from "@/components/ui/badge"

interface Booking {
  id: string
  startTime: string
  endTime: string
  service: {
    name: string
  }
  customer: {
    name: string
  }
  status: string
  location?: {
      name: string
  }
}

interface TodayScheduleProps {
  bookings: Booking[]
}

export default function TodaySchedule({ bookings }: TodayScheduleProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'completed': return 'bg-blue-100 text-blue-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-base font-medium">
          Today's Schedule
        </CardTitle>
        <Calendar className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent className="flex-1 overflow-auto mt-4">
        {bookings.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground py-8">
            <Calendar className="h-8 w-8 mb-2 opacity-20" />
            <p className="text-sm">No appointments scheduled for today.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {bookings.map((booking) => (
              <div key={booking.id} className="flex items-start space-x-4 border-b pb-4 last:border-0 last:pb-0">
                <div className="flex flex-col items-center min-w-[60px]">
                  <span className="text-sm font-bold text-gray-900">
                    {format(parseISO(booking.startTime), 'HH:mm')}
                  </span>
                  <span className="text-xs text-gray-500">
                    {format(parseISO(booking.endTime), 'HH:mm')}
                  </span>
                </div>
                
                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium leading-none">{booking.service?.name || 'Service'}</p>
                    <Badge variant="secondary" className={getStatusColor(booking.status)}>
                      {booking.status}
                    </Badge>
                  </div>
                  
                  <div className="flex items-center text-xs text-muted-foreground gap-2">
                    <User className="h-3 w-3" />
                    <span>{booking.customer?.name || 'Guest'}</span>
                  </div>
                  
                  {booking.location && (
                    <div className="flex items-center text-xs text-muted-foreground gap-2">
                        <MapPin className="h-3 w-3" />
                        <span>{booking.location.name}</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

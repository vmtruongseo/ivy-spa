'use client'

import React from 'react';
import { useRouter } from 'next/navigation';
import { Booking, Customer, Service, Staff, Role } from '@/payload-types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Calendar, Clock, MapPin } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import BookingStatusSelector from "@/modules/sales/components/POS/BookingStatusSelector";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import BookingEditDialog from './booking-edit-dialog';

interface BookingDetailViewProps {
  booking: Booking;
}

export default function BookingDetailView({ booking }: BookingDetailViewProps) {
  const router = useRouter();

  // Safe casting and handling of relationships
  const customer = booking.customer as unknown as Customer;
  
  // Service can be an array or single ID/Object depending on depth and schema
  const rawService = booking.service;
  const service = (Array.isArray(rawService) ? rawService[0] : rawService) as Service;
  
  const staff = booking.staff as unknown as Staff;
  
  // Handle roles (array of strings or objects)
  const staffRoles = staff?.roles?.map((r: any) => 
    typeof r === 'object' && r.name ? r.name : r
  ).join(', ') || 'Staff';

  const handleStatusChange = async (newStatus: any) => {
      router.refresh();
  };

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Booking #{booking.id.slice(-6)}</h1>
            <div className="flex items-center gap-2 text-muted-foreground text-sm">
              <Calendar className="h-3 w-3" /> {format(parseISO(booking.startTime), 'dd/MM/yyyy')}
              <Clock className="h-3 w-3 ml-2" /> {format(parseISO(booking.startTime), 'HH:mm')} - {format(parseISO(booking.endTime), 'HH:mm')}
            </div>
          </div>
        </div>
        <div className="flex gap-2 items-center">
           <BookingEditDialog booking={booking} />
           <BookingStatusSelector 
             bookingId={booking.id} 
             currentStatus={booking.status as any} 
             onStatusChange={handleStatusChange} 
           />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="md:col-span-2 space-y-6">
          {/* Customer Info */}
          <Card>
            <CardHeader>
              <CardTitle>Customer</CardTitle>
            </CardHeader>
            <CardContent className="flex items-center gap-4">
               <Avatar className="h-12 w-12">
                  <AvatarImage src={(customer as any)?.avatar?.url} />
                  <AvatarFallback>{customer?.fullName?.charAt(0) || 'C'}</AvatarFallback>
               </Avatar>
               <div>
                 <div className="font-medium text-lg">{customer?.fullName || 'Guest'}</div>
                 <div className="text-muted-foreground">{customer?.phone}</div>
                 <div className="text-muted-foreground text-sm">{customer?.email}</div>
                 {customer?.dob && (
                    <div className="text-muted-foreground text-sm flex items-center gap-1 mt-1">
                        <Calendar className="h-3 w-3" />
                        {format(parseISO(customer.dob), 'dd/MM/yyyy')}
                    </div>
                 )}
               </div>
               <Button variant="outline" className="ml-auto" onClick={() => router.push(`/webapp/customers/${customer?.id}`)}>
                 View Profile
               </Button>
            </CardContent>
          </Card>

          {/* Service Info */}
          <Card>
            <CardHeader>
              <CardTitle>Service Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
               <div className="flex justify-between">
                 <span className="text-muted-foreground">Service</span>
                 <span className="font-medium">{service?.name}</span>
               </div>
               <div className="flex justify-between">
                 <span className="text-muted-foreground">Duration</span>
                 <span>{service?.duration} mins</span>
               </div>
               <div className="flex justify-between">
                 <span className="text-muted-foreground">Price</span>
                 <span>{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(service?.price || 0)}</span>
               </div>
               {booking.clientNote && (
                 <div className="pt-4 border-t">
                   <span className="text-muted-foreground block mb-1">Notes</span>
                   <p className="text-sm">{booking.clientNote}</p>
                 </div>
               )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
           {/* Staff */}
           <Card>
            <CardHeader>
              <CardTitle>Assigned Staff</CardTitle>
            </CardHeader>
            <CardContent>
              {staff ? (
                 <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarImage src={(staff as any)?.avatar?.url} />
                      <AvatarFallback>{(staff as any)?.name?.charAt(0) || 'S'}</AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="font-medium">{(staff as any)?.name}</div>
                      <div className="text-xs text-muted-foreground capitalize">{staffRoles}</div>
                    </div>
                 </div>
              ) : (
                <div className="text-muted-foreground text-sm">No staff assigned</div>
              )}
            </CardContent>
           </Card>

           {/* Location */}
           <Card>
             <CardHeader>
               <CardTitle>Location</CardTitle>
             </CardHeader>
             <CardContent className="flex items-start gap-2">
               <MapPin className="h-4 w-4 mt-1 text-muted-foreground" />
               <div>
                 <div className="font-medium">IVY Spa</div>
                 <div className="text-sm text-muted-foreground">123 Main St, City</div>
               </div>
             </CardContent>
           </Card>
        </div>
      </div>
    </div>
  );
}

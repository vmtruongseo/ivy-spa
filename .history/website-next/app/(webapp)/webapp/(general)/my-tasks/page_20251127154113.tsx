'use client';

import React from 'react';
import useSWR from 'swr';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { format, parseISO } from 'date-fns';
import { Clock, User, Calendar, ArrowRight, Stethoscope } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export default function ServiceExecutionPage() {
  const { data: session, status } = useSession();
  
  // Fetch bookings that are checked-in or in-service
  // Filter by the logged-in staff member's email
  const shouldFetch = status === 'authenticated' && session?.user?.email;
  
  const { data, error, isLoading } = useSWR(
    shouldFetch 
      ? `/api/bookings?where[status][in]=checked-in,in-service&where[staff.email][equals]=${session.user.email}&sort=startTime`
      : null,
    fetcher
  );

  const bookings = data?.docs || [];

  if (status === 'loading' || (shouldFetch && isLoading)) return <div className="p-6">Loading...</div>;
  if (error) return <div className="p-6 text-red-500">Error loading bookings</div>;
  if (status === 'unauthenticated') return <div className="p-6">Please log in to view your tasks.</div>;

  return (
    <div className="h-full p-6 flex flex-col overflow-y-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 font-playfair">My Treatments</h1>
        <p className="text-gray-500">Manage active treatments and clinical records</p>
      </div>

      {bookings.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-64 bg-white rounded-xl border border-dashed border-gray-300">
          <Stethoscope className="w-12 h-12 text-gray-300 mb-3" />
          <p className="text-gray-500 font-medium">No active treatments found</p>
          <p className="text-sm text-gray-400">Wait for reception to check-in guests</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {bookings.map((booking: any) => (
            <div key={booking.id} className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start mb-3">
                <Badge className={booking.status === 'in-service' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'}>
                  {booking.status === 'in-service' ? 'In Progress' : 'Ready for Treatment'}
                </Badge>
                <span className="text-xs text-gray-500 font-mono">#{booking.id.slice(-6).toUpperCase()}</span>
              </div>

              <h3 className="font-bold text-lg text-gray-900 mb-1">
                {booking.service?.name?.vi || booking.service?.name || 'Service'}
              </h3>
              
              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <User className="w-4 h-4 text-gray-400" />
                  <span>{booking.customer?.name}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Clock className="w-4 h-4 text-gray-400" />
                  <span>{format(parseISO(booking.startTime), 'HH:mm')} - {format(parseISO(booking.endTime), 'HH:mm')}</span>
                </div>
                {booking.staff && (
                   <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Stethoscope className="w-4 h-4 text-gray-400" />
                    <span>{booking.staff.name}</span>
                  </div>
                )}
              </div>

              <Link href={`/webapp/my-tasks/${booking.id}`}>
                <Button className="w-full bg-ivy-primary hover:bg-ivy-primary/90 text-white gap-2">
                  {booking.status === 'in-service' ? 'Continue Treatment' : 'Start Treatment'}
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

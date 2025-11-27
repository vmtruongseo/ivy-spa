import React from 'react';
import BookingList from '@/src/modules/service-ops/components/Dashboard/BookingList';

export const metadata = {
  title: 'Booking Management | IVY Spa',
  description: 'Manage all bookings, filter by status, and search customers.',
};

export default function BookingsPage() {
  return (
    <div className="h-[calc(100vh-6rem)]">
      <BookingList />
    </div>
  );
}

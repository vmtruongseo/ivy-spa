import React from 'react';
import BookingCalendar from '@/modules/service-ops/components/Dashboard/BookingCalendar';

export const metadata = {
  title: 'Booking Calendar | IVY Spa',
};

export default function CalendarPage() {
  return (
    <div className="h-full p-6 flex flex-col">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 font-playfair">Booking Calendar</h1>
        <p className="text-gray-500">Manage appointments and schedules</p>
      </div>
      <div className="flex-1 min-h-0">
        <BookingCalendar />
      </div>
    </div>
  );
}

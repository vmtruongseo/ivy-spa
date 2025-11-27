'use client';

import React, { useState } from 'react';
import BookingCalendar from '@/modules/service-ops/components/Dashboard/BookingCalendar';
import { Button } from "@/components/ui/button";
import { Plus, List } from 'lucide-react';
import Link from 'next/link';

export default function CalendarView() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div className="h-full p-6 flex flex-col">
      <div className="mb-6 flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 font-playfair">Booking Calendar</h1>
          <p className="text-gray-500">Manage appointments and schedules</p>
        </div>
        <div className="flex gap-2">
          <Link href="/webapp/bookings">
            <Button variant="outline" className="gap-2">
              <List className="w-4 h-4" />
              Booking List
            </Button>
          </Link>
          <Button 
            onClick={() => setIsModalOpen(true)} 
            className="bg-ivy-primary hover:bg-ivy-primary/90 text-white gap-2"
          >
            <Plus className="w-4 h-4" />
            New Booking
          </Button>
        </div>
      </div>
      <div className="flex-1 min-h-0">
        <BookingCalendar 
          isCreateModalOpen={isModalOpen}
          onCreateModalClose={() => setIsModalOpen(false)}
        />
      </div>
    </div>
  );
}

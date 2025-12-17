'use client';

import React, { useState, useEffect } from 'react';
import BookingCalendar from '@/modules/service-ops/components/Dashboard/BookingCalendar';
import { Button } from "@/components/ui/button";
import { Plus, List, Filter } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import useSWR from 'swr';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from '@/lib/utils';

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export default function CalendarView() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const locationFilter = searchParams.get('location') || 'all';
  const showFilters = searchParams.get('showFilters') === 'true';

  const { data: locationsData } = useSWR('/api/locations?limit=100', fetcher);
  const locations = (locationsData?.docs || []).map((l: any) => ({ id: l.id, name: l.name }));

  const handleLocationChange = (value: string) => {
    const params = new URLSearchParams(searchParams);
    if (value === 'all') params.delete('location');
    else params.set('location', value);
    router.replace(`${pathname}?${params.toString()}`);
  };

  const toggleFilters = () => {
    const params = new URLSearchParams(searchParams);
    if (showFilters) params.delete('showFilters');
    else params.set('showFilters', 'true');
    router.replace(`${pathname}?${params.toString()}`);
  };

  return (
    <div className="h-full p-2 md:p-4 flex flex-col">
      <div className="mb-2 md:mb-2 flex flex-col md:flex-row justify-between items-start gap-2 md:gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-gray-900 font-playfair">Booking Calendar</h1>
          <p className="text-gray-500 hidden lag:block">Manage appointments and schedules</p>
        </div>
        <div className="flex flex-row gap-2 w-full md:w-auto items-center">
           {/* Location Selector */}
           <div className="flex-1 md:w-[200px] min-w-0">
            <Select value={locationFilter} onValueChange={handleLocationChange}>
              <SelectTrigger className="bg-white h-9 md:h-10 text-sm">
                <SelectValue placeholder="All Locations" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Locations</SelectItem>
                {locations.map((loc: any) => (
                  <SelectItem key={loc.id} value={loc.id}>{loc.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Filter Toggle */}
          <Button 
            variant="outline" 
            onClick={toggleFilters}
            className={cn("h-9 w-9 md:h-10 md:w-auto p-0 md:px-4 gap-2 shrink-0", showFilters && "bg-gray-100")}
          >
            <Filter className="w-4 h-4" />
            <span className="hidden md:inline">Filter</span>
          </Button>

          <Link href="/webapp/bookings" className="shrink-0">
            <Button variant="outline" className="h-9 w-9 md:h-10 md:w-auto p-0 md:px-4 gap-2">
              <List className="w-4 h-4" />
              <span className="hidden md:inline">Booking List</span>
            </Button>
          </Link>
          <Button 
            onClick={() => setIsModalOpen(true)} 
            className="bg-ivy-primary hover:bg-ivy-primary/90 text-white h-9 md:h-10 px-3 md:px-4 gap-2 shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden md:inline">New Booking</span>
            <span className="md:hidden">New</span>
          </Button>
        </div>
      </div>

      {/* Status Legend */}
      <div className="hidden md:flex flex-wrap gap-3 mb-2 px-1 text-xs text-gray-600">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-sm bg-[#FEF7E0] border border-[#F9A825]"></div>
          <span>Pending</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-sm bg-[#E6F4EA] border border-[#1E4620]"></div>
          <span>Confirmed</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-sm bg-[#F3E8FD] border border-[#7B1FA2]"></div>
          <span>Checked In</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-sm bg-[#E3F2FD] border border-[#1565C0]"></div>
          <span>In Service</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-sm bg-[#F5F5F5] border border-[#757575]"></div>
          <span>Completed</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-sm bg-[#FFEBEE] border border-[#C62828]"></div>
          <span>Cancelled</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-sm bg-gray-800 border border-black"></div>
          <span>No Show</span>
        </div>
      </div>

      <div className="flex-1 min-h-0 -mx-2 md:mx-0">
        <BookingCalendar 
          isCreateModalOpen={isModalOpen}
          onCreateModalClose={() => setIsModalOpen(false)}
        />
      </div>
    </div>
  );
}


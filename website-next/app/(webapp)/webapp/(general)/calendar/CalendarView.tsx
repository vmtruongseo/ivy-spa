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
    <div className="h-full p-4 md:p-6 flex flex-col">
      <div className="mb-6 flex flex-col md:flex-row justify-between items-start gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 font-playfair">Booking Calendar</h1>
          <p className="text-gray-500">Manage appointments and schedules</p>
        </div>
        <div className="flex flex-wrap gap-2 w-full md:w-auto items-center">
           {/* Location Selector */}
           <div className="w-full md:w-[200px]">
            <Select value={locationFilter} onValueChange={handleLocationChange}>
              <SelectTrigger className="bg-white">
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
            className={cn("gap-2", showFilters && "bg-gray-100")}
          >
            <Filter className="w-4 h-4" />
            <span className="hidden sm:inline">Filter</span>
          </Button>

          <Link href="/webapp/bookings" className="flex-1 md:flex-none">
            <Button variant="outline" className="gap-2 w-full md:w-auto">
              <List className="w-4 h-4" />
              <span className="hidden sm:inline">Booking List</span>
              <span className="sm:hidden">List</span>
            </Button>
          </Link>
          <Button 
            onClick={() => setIsModalOpen(true)} 
            className="bg-ivy-primary hover:bg-ivy-primary/90 text-white gap-2 flex-1 md:flex-none w-full md:w-auto"
          >
            <Plus className="w-4 h-4" />
            New Booking
          </Button>
        </div>
      </div>
      <div className="flex-1 min-h-0 -mx-4 md:mx-0">
        <BookingCalendar 
          isCreateModalOpen={isModalOpen}
          onCreateModalClose={() => setIsModalOpen(false)}
        />
      </div>
    </div>
  );
}


'use client';

import React, { useState, useEffect } from 'react';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import useSWR from 'swr';
import { 
  format, startOfWeek, addDays, isSameDay, parseISO, startOfDay, endOfDay, 
  addWeeks, subWeeks, addHours, addMinutes, isWithinInterval,
  startOfMonth, endOfMonth, addMonths, subMonths, eachDayOfInterval, endOfWeek
} from 'date-fns';
import { vi } from 'date-fns/locale';
import { 
  ChevronLeft, ChevronRight, Calendar as CalendarIcon, Clock, User, MapPin, 
  Sun, Sunset, Moon, X, Plus, Phone, Mail, MessageCircle, List, Users,
  CheckCircle2, UserCheck, PlayCircle, CheckCheck, XCircle, Ghost, HelpCircle
} from 'lucide-react';
import { cn, getLocalizedName } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import BookingStatusSelector from "@/modules/sales/components/POS/BookingStatusSelector";
import { BookingModal } from '@/components/features/booking/BookingModal';
import { QuickBookingDialog } from './QuickBookingDialog';
import BookingDetailsCard from '@/modules/service-ops/components/Shared/BookingDetailsCard';
import { useSession } from "next-auth/react";
import { MultiStaffSelect } from "@/components/ui/multi-staff-select";

// Fetcher
const fetcher = (url: string) => fetch(url).then((res) => res.json());

// RBAC Helper
const canViewAllStaff = (roles: (string | { slug?: string })[]) => {
  const roleSlugs = roles.map(r => typeof r === 'string' ? r : r.slug || '');
  return roleSlugs.some(r => ['admin', 'super-admin', 'super-manager', 'manager', 'branch-manager', 'receptionist'].includes(r));
};

const canViewAllLocations = (roles: (string | { slug?: string })[]) => {
  const roleSlugs = roles.map(r => typeof r === 'string' ? r : r.slug || '');
  return roleSlugs.some(r => ['admin', 'super-admin', 'super-manager', 'manager'].includes(r));
};

interface BookingCalendarProps {
  isCreateModalOpen?: boolean;
  onCreateModalClose?: () => void;
}

interface Booking {
  id: string;
  startTime: string;
  endTime: string;
  duration?: number;
  service: {
    name: string;
    duration: number;
    price?: number;
  };
  customer: {
    name: string;
    phone: string;
    email?: string;
  };
  status: string;
  notes?: string;
  staff?: {
    id: string;
    name: string;
  };
  location?: {
    id: string;
    name: string;
  } | string;
}

interface Location {
  id: string;
  name: string;
}

type ShiftType = 'all' | 'morning' | 'afternoon' | 'evening';

export default function BookingCalendar({ isCreateModalOpen, onCreateModalClose }: BookingCalendarProps) {
  const { data: session } = useSession();
  const userRoles = (session?.user?.roles as (string | { slug?: string })[]) || [];
  const userEmail = session?.user?.email;
  
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  // Initialize state from URL params
  const initialDate = searchParams.get('date') ? parseISO(searchParams.get('date')!) : new Date();
  const paramView = searchParams.get('view');
  const initialView = (paramView === 'staff' ? 'day' : (paramView === 'month' ? 'month' : (paramView as 'day' | 'week' | 'month'))) || 'week';
  const initialLocation = searchParams.get('location') || 'all';
  const initialShift = (searchParams.get('shift') as ShiftType) || 'all';
  const initialStaffMode = searchParams.get('mode') ? searchParams.get('mode') === 'staff' : true;
  const initialStaffFilter = searchParams.get('staff') ? searchParams.get('staff')!.split(',') : [];
  const initialShowFilters = searchParams.get('showFilters') === 'true';

  const [currentDate, setCurrentDate] = useState(initialDate);
  const [view, setView] = useState<'day' | 'week' | 'month'>(initialView as 'day' | 'week' | 'month');
  const [isStaffView, setIsStaffView] = useState(initialStaffMode);
  const [showFilters, setShowFilters] = useState(initialShowFilters);
  const [staffFilter, setStaffFilter] = useState<string[]>(initialStaffFilter);
  const [shift, setShift] = useState<ShiftType>(initialShift);
  const [locationFilter, setLocationFilter] = useState<string>(initialLocation);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [quickBooking, setQuickBooking] = useState<{ isOpen: boolean, date?: Date, time?: string, staffId?: string } | null>(null);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Sync state with URL params
  useEffect(() => {
    const show = searchParams.get('showFilters') === 'true';
    if (show !== showFilters) setShowFilters(show);
    
    const loc = searchParams.get('location') || 'all';
    if (loc !== locationFilter) setLocationFilter(loc);
  }, [searchParams]);
  
  // RBAC: Filter Staff List
  const { data: staffData } = useSWR('/api/staff?limit=100', fetcher);
  let staffList = (staffData?.docs || []).filter((s: any) => s && s.id);

  // Filter by Location
  if (locationFilter !== 'all') {
    staffList = staffList.filter((s: any) => 
      !s.locations || 
      s.locations.length === 0 || 
      s.locations.some((l: any) => (typeof l === 'string' ? l : l.id) === locationFilter)
    );
  }
  
  // If user cannot view all staff, only show themselves
  if (!canViewAllStaff(userRoles) && userEmail) {
    staffList = staffList.filter((s: any) => s.email === userEmail);
  }

  const { data: locationsData } = useSWR('/api/locations?limit=100', fetcher);

  let locationsList: Location[] = (locationsData?.docs || (Array.isArray(locationsData) ? locationsData : []) || [])
    .filter((l: any) => l && (l.id || l._id))
    .map((l: any) => ({ ...l, id: l.id || l._id }));

  // RBAC: Filter Locations
  // If user is branch manager or staff, they might be restricted to their location
  // For now, we assume 'location' field in user object handles this, or we restrict based on role
  if (!canViewAllLocations(userRoles) && session?.user?.location) {
     // Assuming session.user.location is an ID or object with ID
     const userLocationId = typeof session.user.location === 'string' ? session.user.location : (session.user.location?.id || (session.user.location as any)?._id);
     if (userLocationId) {
        const filtered = locationsList.filter(l => l.id === userLocationId);
        if (filtered.length > 0) {
            locationsList = filtered;
        }
     }
  }

  // Update URL when state changes
  useEffect(() => {
    const params = new URLSearchParams(searchParams);
    const newDate = format(currentDate, 'yyyy-MM-dd');
    
    // Only update if something changed
    if (
      params.get('view') !== view ||
      params.get('date') !== newDate ||
      params.get('location') !== locationFilter ||
      params.get('shift') !== shift ||
      (isStaffView && params.get('mode') !== 'staff') ||
      (!isStaffView && params.get('mode') === 'staff') ||
      params.get('staff') !== staffFilter.join(',')
    ) {
      params.set('view', view);
      params.set('date', newDate);
      params.set('location', locationFilter);
      params.set('shift', shift);
      if (isStaffView) params.set('mode', 'staff'); else params.delete('mode');
      if (staffFilter.length > 0) params.set('staff', staffFilter.join(',')); else params.delete('staff');
      
      router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    }
  }, [view, currentDate, locationFilter, shift, isStaffView, staffFilter]); // Removed searchParams, router, pathname to prevent loops

  // Calculate range
  const startDate = view === 'month' 
    ? startOfWeek(startOfMonth(currentDate), { weekStartsOn: 1 })
    : view === 'week' 
      ? startOfWeek(currentDate, { weekStartsOn: 1 }) 
      : startOfDay(currentDate);

  const endDate = view === 'month'
    ? endOfWeek(endOfMonth(currentDate), { weekStartsOn: 1 })
    : view === 'week' 
      ? endOfDay(addDays(startDate, 6)) 
      : endOfDay(currentDate);

  // Fetch bookings
  const { data: rawBookings, isLoading, mutate } = useSWR<Booking[]>(
    `/api/bookings?start=${startDate.toISOString()}&end=${endDate.toISOString()}&location=${locationFilter}`,
    fetcher
  );
  
  const bookings = Array.isArray(rawBookings) 
    ? rawBookings
        .filter(b => b && b.id)
        .filter(b => staffFilter.length === 0 || (b.staff?.id && staffFilter.includes(b.staff.id)))
    : undefined;

  // Upcoming bookings for the right sidebar
  const upcomingBookings = (bookings || [])
    .filter(b => new Date(b.startTime) > new Date())
    .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());

  const handleStatusUpdate = async (status: string) => {
    if (!selectedBooking) return;
    
    try {
      const res = await fetch(`/api/bookings/${selectedBooking.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });

      if (res.ok) {
        mutate(); // Refresh data
        setSelectedBooking(prev => prev ? { ...prev, status } : null);
      }
    } catch (error) {
      console.error('Failed to update status', error);
    }
  };

  const handleStaffUpdate = async (staffId: string) => {
    if (!selectedBooking) return;
    
    try {
      const res = await fetch(`/api/bookings/${selectedBooking.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          staff: staffId,
        }),
      });

      if (res.ok) {
        mutate(); // Refresh calendar
        // Update local state
        const staff = staffList.find((s: any) => s.id === staffId);
        setSelectedBooking(prev => prev ? { ...prev, staff: { id: staffId, name: staff?.name || '' } } : null);
      }
    } catch (error) {
      console.error('Failed to update staff', error);
    }
  };

  const handleCreateBookingSuccess = () => {
    mutate(); // Refresh calendar
    // Do not close modal here, let BookingModal show success screen
    // setIsBookingModalOpen(false); 
    if (quickBooking) {
        // If it was a quick booking, we might want to close the quick booking state
        // But BookingModal handles its own close via onClose prop which we will wire up
    }
  };

  const handleCellClick = (day: Date, hour: number, minute: number, staffId?: string) => {
    const timeString = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
    setQuickBooking({
        isOpen: true,
        date: day,
        time: timeString,
        staffId: staffId
    });
  };

  // Navigation
  const nextPeriod = () => setCurrentDate(prev => {
    if (view === 'month') return addMonths(prev, 1);
    if (view === 'week') return addWeeks(prev, 1);
    return addDays(prev, 1);
  });

  const prevPeriod = () => setCurrentDate(prev => {
    if (view === 'month') return subMonths(prev, 1);
    if (view === 'week') return subWeeks(prev, 1);
    return addDays(prev, -1);
  });

  const today = () => setCurrentDate(new Date());

  // Generate Time Slots based on Shift (15 min intervals)
  const getTimeSlots = () => {
    const slots = [];
    const startHour = shift === 'afternoon' ? 12 : (shift === 'evening' ? 17 : 8);
    const endHour = shift === 'morning' ? 12 : (shift === 'afternoon' ? 17 : 21);
    
    for (let h = startHour; h < endHour; h++) {
      for (let m = 0; m < 60; m += 15) {
        slots.push({ hour: h, minute: m, label: `${h}:${m.toString().padStart(2, '0')}` });
      }
    }
    return slots;
  };
  const timeSlots = getTimeSlots();
  
  // Generate Days
  const days = view === 'month'
    ? eachDayOfInterval({ start: startDate, end: endDate })
    : view === 'week' 
      ? Array.from({ length: 7 }, (_, i) => addDays(startDate, i))
      : [currentDate];

  const getBookingsForCell = (day: Date, hour: number, minute: number) => {
    if (!bookings) return [];
    const cellStart = addMinutes(addHours(startOfDay(day), hour), minute);
    const cellEnd = addMinutes(cellStart, 15);

    return bookings.filter(b => {
        const bookingStart = parseISO(b.startTime);
        // Check if booking starts in this cell OR overlaps significantly
        // For now, just check if it starts in this cell to avoid duplicates
        return isWithinInterval(bookingStart, { start: cellStart, end: new Date(cellEnd.getTime() - 1) });
    });
  };

  const getBookingsForDay = (day: Date) => {
    if (!bookings) return [];
    return bookings.filter(b => isSameDay(parseISO(b.startTime), day));
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return 'bg-[#E6F4EA] text-[#1E4620] border-[#CEEAD6] border-l-4 border-l-[#1E4620]';
      case 'pending': return 'bg-[#FEF7E0] text-[#5C3B00] border-[#FEEFC3] border-l-4 border-l-[#F9A825]';
      case 'checked-in': return 'bg-[#F3E8FD] text-[#4A148C] border-[#E1BEE7] border-l-4 border-l-[#7B1FA2]';
      case 'processing': return 'bg-[#E3F2FD] text-[#0D47A1] border-[#BBDEFB] border-l-4 border-l-[#1565C0]';
      case 'completed': return 'bg-[#F5F5F5] text-[#616161] border-[#E0E0E0] border-l-4 border-l-[#757575]';
      case 'cancelled': return 'bg-[#FFEBEE] text-[#B71C1C] border-[#FFCDD2] border-l-4 border-l-[#C62828] opacity-75';
      case 'no-show': return 'bg-gray-800 text-white border-gray-900 border-l-4 border-l-black opacity-75';
      default: return 'bg-gray-100 text-gray-800 border-gray-200 border-l-4 border-l-gray-400';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'confirmed': return <CheckCircle2 className="w-3 h-3" />;
      case 'pending': return <HelpCircle className="w-3 h-3" />;
      case 'checked-in': return <UserCheck className="w-3 h-3" />;
      case 'processing': return <PlayCircle className="w-3 h-3" />;
      case 'completed': return <CheckCheck className="w-3 h-3" />;
      case 'cancelled': return <XCircle className="w-3 h-3" />;
      case 'no-show': return <Ghost className="w-3 h-3" />;
      default: return <Clock className="w-3 h-3" />;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'confirmed': return 'Confirmed';
      case 'pending': return 'Pending';
      case 'checked-in': return 'Checked In';
      case 'processing': return 'Processing';
      case 'completed': return 'Completed';
      case 'cancelled': return 'Cancelled';
      case 'no-show': return 'No Show';
      default: return status;
    }
  };

    const visibleStaff = staffList.filter((s: any) => staffFilter.length === 0 || staffFilter.includes(s.id));

  return (
    <div className="flex h-full bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 flex flex-col gap-4 bg-white">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
            {/* Left: Title & Nav */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 w-full lg:w-auto">
                <h2 className="text-xl font-bold text-gray-900 font-playfair min-w-[200px]">
                    {format(currentDate, 'MMMM yyyy', { locale: vi })}
                </h2>
                <div className="flex items-center gap-1 bg-gray-50 rounded-lg p-0.5 border border-gray-200 w-full sm:w-auto justify-between sm:justify-start">
                    <button onClick={prevPeriod} className="p-1.5 hover:bg-white hover:shadow-sm rounded-md text-gray-600 transition-all">
                        <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button onClick={today} className="px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-white hover:shadow-sm rounded-md transition-all flex-1 sm:flex-none text-center">
                        Today
                    </button>
                    <button onClick={nextPeriod} className="p-1.5 hover:bg-white hover:shadow-sm rounded-md text-gray-600 transition-all">
                        <ChevronRight className="w-4 h-4" />
                    </button>
                </div>
            </div>

            {/* Right: Actions */}
            <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
                 {/* Location Filter - Moved Outside */}
                <div className="w-full sm:w-[180px]">
                    <Select value={locationFilter} onValueChange={setLocationFilter}>
                        <SelectTrigger className="w-full h-9 bg-white">
                        <MapPin className="w-4 h-4 mr-2 text-gray-400" />
                        <SelectValue placeholder="All Locations" />
                        </SelectTrigger>
                        <SelectContent>
                        <SelectItem value="all">All Locations</SelectItem>
                        {locationsList.map(loc => (
                            <SelectItem key={loc.id} value={loc.id}>{loc.name}</SelectItem>
                        ))}
                        </SelectContent>
                    </Select>
                </div>

                 {/* View Switcher - Removed Month */}
                <div className="flex items-center bg-gray-100 rounded-lg p-1 flex-1 sm:flex-none justify-center">
                    {['day', 'week'].map((v) => (
                        <button 
                        key={v}
                        onClick={() => setView(v as any)}
                        className={cn(
                            "px-3 py-1.5 rounded-md text-sm font-medium transition-all capitalize flex-1 sm:flex-none text-center", 
                            view === v ? "bg-white shadow-sm text-gray-900" : "text-gray-500 hover:text-gray-900"
                        )}
                        >
                        {v === 'day' ? 'Ngày' : 'Tuần'}
                        </button>
                    ))}
                </div>
            </div>
        </div>

        {/* Collapsible Filters */}
        {showFilters && (
            <div className="flex flex-col md:flex-row items-start md:items-center gap-4 p-3 bg-gray-50 rounded-lg border border-gray-200 animate-in slide-in-from-top-2">
                {/* Staff View Toggle */}
                <div className="flex items-center gap-2 border-b md:border-b-0 md:border-r border-gray-200 pb-2 md:pb-0 md:pr-4 w-full md:w-auto">
                    <span className="text-xs font-medium text-gray-500 whitespace-nowrap">View Mode:</span>
                    <button 
                        onClick={() => setIsStaffView(!isStaffView)}
                        className={cn(
                        "px-3 py-1.5 rounded-md text-sm font-medium transition-colors flex items-center gap-2 border w-full md:w-auto justify-center",
                        isStaffView 
                            ? "bg-ivy-primary/10 text-ivy-primary border-ivy-primary/20" 
                            : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
                        )}
                    >
                        <Users className="w-4 h-4" />
                        <span>Staff View</span>
                    </button>
                </div>

                {/* Staff Filter */}
                <div className="w-full md:w-[250px]">
                    <MultiStaffSelect 
                    staff={staffList} 
                    selected={staffFilter} 
                    onChange={setStaffFilter} 
                    placeholder="Filter Staff"
                    />
                </div>

                {/* Shift Filter */}
                <div className="flex items-center bg-white rounded-lg p-1 border border-gray-200 w-full md:w-auto overflow-x-auto">
                    {['all', 'morning', 'afternoon', 'evening'].map((s) => (
                        <button 
                            key={s}
                            onClick={() => setShift(s as any)}
                            className={cn(
                                "px-2 py-1.5 text-xs font-medium rounded-md transition-all flex items-center gap-1 capitalize whitespace-nowrap flex-1 md:flex-none justify-center",
                                shift === s ? "bg-gray-100 text-gray-900 font-bold" : "text-gray-500 hover:text-gray-900"
                            )}
                        >
                            {s === 'all' ? 'All Day' : s}
                        </button>
                    ))}
                </div>
            </div>
        )}
      </div>      {/* Calendar Grid */}
      <div className="flex-1 overflow-hidden flex flex-col relative">
        <div className="flex-1 overflow-auto relative">
        {isStaffView ? (
          // Staff View
          <div className="min-w-[800px] h-full">
            {/* Staff Header */}
            <div className="grid grid-cols-[60px_1fr] border-b border-gray-200 sticky top-0 bg-white z-10">
              <div className="p-4 border-r border-gray-200 bg-gray-50"></div>
              <div className="grid" style={{ gridTemplateColumns: `repeat(${visibleStaff.length}, minmax(150px, 1fr))` }}>
                {visibleStaff.map((staff: any) => (
                  <div 
                    key={staff.id} 
                    className="p-3 text-center border-r border-gray-200 last:border-r-0"
                  >
                    <div className="text-sm font-bold text-gray-900 truncate">{staff.name}</div>
                    <div className="text-xs text-gray-500">{staff.role || 'Staff'}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Time Slots */}
            <div className="grid grid-cols-[60px_1fr]">
              {/* Time Column */}
              <div className="border-r border-gray-200 bg-gray-50">
                {timeSlots.map((slot) => (
                  <div key={`${slot.hour}-${slot.minute}`} className="h-12 border-b border-gray-200 text-xs text-gray-500 text-center pt-1 relative">
                    {slot.minute === 0 && (
                        <span className="-top-2 relative bg-gray-50 px-1 font-medium">
                        {slot.hour}:00
                        </span>
                    )}
                    {slot.minute !== 0 && (
                        <span className="hidden group-hover:inline-block text-[10px] text-gray-400">
                            {slot.minute}
                        </span>
                    )}
                  </div>
                ))}
              </div>

              {/* Staff Grid */}
              <div className="grid" style={{ gridTemplateColumns: `repeat(${visibleStaff.length}, minmax(150px, 1fr))` }}>
                {visibleStaff.length === 0 && (
                    <div className="col-span-full p-8 text-center text-gray-500">
                        No staff members found matching the filter.
                    </div>
                )}
                {visibleStaff.map((staff: any) => (
                  <div key={staff.id} className="border-r border-gray-200 last:border-r-0 relative">
                    {timeSlots.map((slot) => {
                      const cellBookings = getBookingsForCell(currentDate, slot.hour, slot.minute).filter(b => b.staff?.id === staff.id);

                      return (
                        <div 
                            key={`${slot.hour}-${slot.minute}`} 
                            className="h-12 border-b border-gray-200 p-1 relative group hover:bg-gray-50 transition-colors cursor-pointer"
                            onClick={() => handleCellClick(currentDate, slot.hour, slot.minute, staff.id)}
                        >
                          {cellBookings.map(booking => {
                            const duration = booking.duration || 60;
                            const heightPx = (duration / 15) * 48 - 4;
                            return (
                                <div 
                                key={booking.id}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedBooking(booking);
                                }}
                                className={cn(
                                    "absolute left-1 right-1 p-1 rounded-md border text-[10px] shadow-sm cursor-pointer hover:shadow-md transition-all z-10 hover:opacity-90 overflow-hidden",
                                    getStatusColor(booking.status)
                                )}
                                style={{
                                    top: '2px',
                                    height: `${heightPx}px`,
                                    zIndex: 20
                                }}
                                >
                                <div className="flex items-center gap-1 mb-0.5">
                                    {getStatusIcon(booking.status)}
                                    <div className="font-bold truncate leading-tight flex-1">{getLocalizedName(booking.service) || 'Service'}</div>
                                </div>
                                <div className="flex items-center gap-1 opacity-90 truncate">
                                    <span className="truncate">{getLocalizedName(booking.customer) || 'Guest'}</span>
                                </div>
                                </div>
                            );
                          })}
                        </div>
                      );
                    })}
                    
                    {/* Current Time Indicator (if today) */}
                    {isMounted && isSameDay(currentDate, new Date()) && (
                      <div 
                        className="absolute left-0 right-0 border-t-2 border-red-500 z-20 pointer-events-none"
                        style={{
                          top: `${((new Date().getHours() - 8) * 60 + new Date().getMinutes()) / (13 * 60) * 100}%`
                        }}
                      >
                        <div className="absolute -left-1.5 -top-1.5 w-3 h-3 bg-red-500 rounded-full"></div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          // Day/Week View
          <div className="min-w-[800px] h-full">
            {/* Days Header */}
            <div className="grid grid-cols-[60px_1fr] border-b border-gray-200 sticky top-0 bg-white z-10">
              <div className="p-4 border-r border-gray-200 bg-gray-50"></div>
              <div className={cn("grid", view === 'week' ? "grid-cols-7" : "grid-cols-1")}>
                {days.map(day => (
                  <div 
                    key={day.toISOString()} 
                    className={cn(
                      "p-3 text-center border-r border-gray-200 last:border-r-0",
                      isSameDay(day, new Date()) ? "bg-blue-50/50" : ""
                    )}
                  >
                    <div className={cn("text-xs font-medium uppercase mb-1", isSameDay(day, new Date()) ? "text-blue-600" : "text-gray-500")}>
                      {format(day, 'EEE', { locale: vi })}
                    </div>
                    <div className={cn(
                      "text-lg font-bold w-8 h-8 flex items-center justify-center rounded-full mx-auto",
                      isSameDay(day, new Date()) ? "bg-blue-600 text-white" : "text-gray-900"
                    )}>
                      {format(day, 'd')}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Time Slots */}
            <div className="grid grid-cols-[60px_1fr]">
              {/* Time Column */}
              <div className="border-r border-gray-200 bg-gray-50">
                {timeSlots.map((slot) => (
                  <div key={`${slot.hour}-${slot.minute}`} className="h-12 border-b border-gray-200 text-xs text-gray-500 text-center pt-1 relative">
                    {slot.minute === 0 && (
                        <span className="-top-2 relative bg-gray-50 px-1 font-medium">
                        {slot.hour}:00
                        </span>
                    )}
                    {slot.minute !== 0 && (
                        <span className="hidden group-hover:inline-block text-[10px] text-gray-400">
                            {slot.minute}
                        </span>
                    )}
                  </div>
                ))}
              </div>

              {/* Events Grid */}
              <div className={cn("grid", view === 'week' ? "grid-cols-7" : "grid-cols-1")}>
                {days.map(day => (
                  <div key={day.toISOString()} className="border-r border-gray-200 last:border-r-0 relative">
                    {timeSlots.map((slot) => {
                      const cellBookings = getBookingsForCell(day, slot.hour, slot.minute);
                      return (
                        <div 
                            key={`${slot.hour}-${slot.minute}`} 
                            className="h-12 border-b border-gray-200 p-1 relative group hover:bg-gray-50 transition-colors cursor-pointer"
                            onClick={() => handleCellClick(day, slot.hour, slot.minute)}
                        >
                          {cellBookings.map(booking => {
                            const duration = booking.duration || 60;
                            const heightPx = (duration / 15) * 48 - 4;
                            return (
                                <div 
                                key={booking.id}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedBooking(booking);
                                }}
                                className={cn(
                                    "absolute left-1 right-1 p-1 rounded-md border text-[10px] shadow-sm cursor-pointer hover:shadow-md transition-all z-10 hover:opacity-90 overflow-hidden",
                                    getStatusColor(booking.status)
                                )}
                                style={{
                                    top: '2px',
                                    height: `${heightPx}px`,
                                    zIndex: 20
                                }}
                                >
                                <div className="flex items-center gap-1 mb-0.5">
                                    {getStatusIcon(booking.status)}
                                    <div className="font-bold truncate leading-tight flex-1">{getLocalizedName(booking.service) || 'Service'}</div>
                                </div>
                                <div className="flex items-center gap-1 opacity-90 truncate">
                                    <span className="truncate">{getLocalizedName(booking.customer) || 'Guest'}</span>
                                </div>
                                {booking.location && (
                                    <div className="flex items-center gap-1 mt-0.5 opacity-75">
                                        <MapPin className="w-3 h-3" />
                                        <span className="truncate">{typeof booking.location === 'string' ? 'Loc' : booking.location.name}</span>
                                    </div>
                                )}
                                </div>
                            );
                          })}
                        </div>
                      );
                    })}
                    
                    {/* Current Time Indicator (if today) */}
                    {isMounted && isSameDay(day, new Date()) && (
                      <div 
                        className="absolute left-0 right-0 border-t-2 border-red-500 z-20 pointer-events-none"
                        style={{
                          top: (() => {
                            const startHour = shift === 'afternoon' ? 12 : (shift === 'evening' ? 17 : 8);
                            const endHour = shift === 'morning' ? 12 : (shift === 'afternoon' ? 17 : 21);
                            const totalMinutes = (endHour - startHour) * 60;
                            const currentMinutes = (new Date().getHours() - startHour) * 60 + new Date().getMinutes();
                            return `${Math.max(0, Math.min(100, (currentMinutes / totalMinutes) * 100))}%`;
                          })()
                        }}
                      >
                        <div className="absolute -left-1.5 -top-1.5 w-3 h-3 bg-red-500 rounded-full"></div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
      </div>
      </div> {/* End Main Content Area */}

      {/* Right Sidebar - Upcoming Bookings */}
      <div className="w-80 border-l border-gray-200 bg-gray-50 flex flex-col hidden xl:flex">
        <div className="p-4 border-b border-gray-200 bg-white">
          <h3 className="font-playfair font-bold text-lg text-gray-900">Upcoming</h3>
          <p className="text-xs text-gray-500">{format(new Date(), 'EEEE, d MMMM', { locale: vi })}</p>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {upcomingBookings.length === 0 ? (
            <div className="text-center py-8 text-gray-500 text-sm">
              No upcoming bookings.
            </div>
          ) : (
            upcomingBookings.map(booking => (
              <div 
                key={booking.id}
                onClick={() => setSelectedBooking(booking)}
                className="bg-white p-3 rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-all cursor-pointer group"
              >
                <div className="flex justify-between items-start mb-2">
                  <div className="font-bold text-gray-900 text-sm">{format(parseISO(booking.startTime), 'HH:mm')}</div>
                  <Badge variant="outline" className={cn("text-[10px] uppercase", getStatusColor(booking.status))}>
                    {booking.status}
                  </Badge>
                </div>
                <div className="font-medium text-gray-900 text-sm mb-1">{getLocalizedName(booking.service)}</div>
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <User className="w-3 h-3" />
                  <span>{getLocalizedName(booking.customer)}</span>
                </div>
                {booking.staff && (
                  <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
                    <Badge variant="secondary" className="text-[10px] h-5 px-1.5 font-normal">
                      {booking.staff.name}
                    </Badge>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
        
        {/* Color Key Legend */}
        <div className="p-4 border-t border-gray-200 bg-white">
            <h3 className="font-playfair font-bold text-sm text-gray-900 mb-3">Status Key</h3>
            <div className="grid grid-cols-2 gap-2">
                {['pending', 'confirmed', 'checked-in', 'processing', 'completed', 'cancelled', 'no-show'].map(status => (
                    <div key={status} className="flex items-center gap-2">
                        <div className={cn("p-0.5 rounded-full", getStatusColor(status).split(' ')[1])}>
                            {getStatusIcon(status)}
                        </div>
                        <span className="text-xs capitalize text-gray-600">{getStatusLabel(status)}</span>
                    </div>
                ))}
            </div>
        </div>
      </div>

      {/* Details Modal */}
      <Dialog open={!!selectedBooking} onOpenChange={(open) => !open && setSelectedBooking(null)}>
        <DialogContent className="sm:max-w-[600px] bg-white">
          <DialogHeader>
            <DialogTitle className="font-playfair text-xl">Booking Details</DialogTitle>
            <DialogDescription>
              ID: #{selectedBooking?.id.slice(-6).toUpperCase()}
            </DialogDescription>
          </DialogHeader>
          
          <BookingDetailsCard 
            booking={selectedBooking}
            staffList={staffList}
            onStatusChange={handleStatusUpdate}
            onStaffChange={handleStaffUpdate}
            onClose={() => setSelectedBooking(null)}
            onGoToPOS={() => window.open('/pos', '_blank')}
          />
        </DialogContent>
      </Dialog>

      {/* Quick Booking Dialog */}
      {quickBooking && (
        <QuickBookingDialog 
            isOpen={quickBooking.isOpen}
            onClose={() => setQuickBooking(null)}
            onSuccess={handleCreateBookingSuccess}
            initialDate={quickBooking.date}
            initialTime={quickBooking.time}
            initialStaffId={quickBooking.staffId}
            staffList={staffList}
            locations={locationsList}
            initialLocationId={locationFilter !== 'all' ? locationFilter : undefined}
        />
      )}

      {/* Full Booking Modal (Manual Trigger) */}
      <BookingModal 
        isOpen={!!isCreateModalOpen} 
        onClose={() => onCreateModalClose?.()} 
        onSuccess={handleCreateBookingSuccess}
      />
    </div>
  );
}

function subDays(date: Date, amount: number): Date {
    return addDays(date, -amount);
}

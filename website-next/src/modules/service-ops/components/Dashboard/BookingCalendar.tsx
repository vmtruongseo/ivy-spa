'use client';

import React, { useState, useEffect } from 'react';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import useSWR from 'swr';
import { 
  format, startOfWeek, addDays, isSameDay, parseISO, startOfDay, endOfDay, 
  addWeeks, subWeeks, addHours, isWithinInterval,
  startOfMonth, endOfMonth, addMonths, subMonths, eachDayOfInterval, endOfWeek
} from 'date-fns';
import { vi } from 'date-fns/locale';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Clock, User, MapPin, Sun, Sunset, Moon, X, Plus, Phone, Mail, MessageCircle, List, Users } from 'lucide-react';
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
  const initialView = (paramView === 'staff' ? 'day' : (paramView as 'day' | 'week' | 'month')) || 'week';
  const initialLocation = searchParams.get('location') || 'all';
  const initialShift = (searchParams.get('shift') as ShiftType) || 'all';
  const initialStaffMode = searchParams.get('mode') === 'staff' || paramView === 'staff';
  const initialStaffFilter = searchParams.get('staff') ? searchParams.get('staff')!.split(',') : [];

  const [currentDate, setCurrentDate] = useState(initialDate);
  const [view, setView] = useState<'day' | 'week' | 'month'>(initialView);
  const [isStaffView, setIsStaffView] = useState(initialStaffMode);
  const [staffFilter, setStaffFilter] = useState<string[]>(initialStaffFilter);
  const [shift, setShift] = useState<ShiftType>(initialShift);
  const [locationFilter, setLocationFilter] = useState<string>(initialLocation);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);
  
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
  let locationsList: Location[] = (locationsData?.docs || (Array.isArray(locationsData) ? locationsData : []) || []).filter((l: any) => l && l.id);

  // RBAC: Filter Locations
  // If user is branch manager or staff, they might be restricted to their location
  // For now, we assume 'location' field in user object handles this, or we restrict based on role
  if (!canViewAllLocations(userRoles) && session?.user?.location) {
     // Assuming session.user.location is an ID or object with ID
     const userLocationId = typeof session.user.location === 'string' ? session.user.location : session.user.location?.id;
     if (userLocationId) {
        locationsList = locationsList.filter(l => l.id === userLocationId);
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

  // Generate Time Slots based on Shift
  const getHours = () => {
    switch (shift) {
      case 'morning': return [8, 9, 10, 11, 12];
      case 'afternoon': return [12, 13, 14, 15, 16, 17];
      case 'evening': return [17, 18, 19, 20, 21];
      default: return Array.from({ length: 14 }, (_, i) => i + 8); // 8-21
    }
  };
  const hours = getHours();
  
  // Generate Days
  const days = view === 'month'
    ? eachDayOfInterval({ start: startDate, end: endDate })
    : view === 'week' 
      ? Array.from({ length: 7 }, (_, i) => addDays(startDate, i))
      : [currentDate];

  const getBookingsForCell = (day: Date, hour: number) => {
    if (!bookings) return [];
    const cellStart = addHours(startOfDay(day), hour);
    const cellEnd = addHours(cellStart, 1);

    return bookings.filter(b => {
      const bookingStart = parseISO(b.startTime);
      return isWithinInterval(bookingStart, { start: cellStart, end: new Date(cellEnd.getTime() - 1) });
    });
  };

  const getBookingsForDay = (day: Date) => {
    if (!bookings) return [];
    return bookings.filter(b => isSameDay(parseISO(b.startTime), day));
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return 'bg-green-100 text-green-800 border-green-200';
      case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'completed': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'cancelled': return 'bg-red-100 text-red-800 border-red-200';
      case 'no-show': return 'bg-gray-200 text-gray-600 border-gray-300';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

    const visibleStaff = staffList.filter((s: any) => staffFilter.length === 0 || staffFilter.includes(s.id));

  return (
    <div className="flex flex-col h-full bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 flex items-center justify-between bg-white">
        <div className="flex items-center gap-4">
          <h2 className="text-xl font-bold text-gray-900 font-playfair">
            {format(currentDate, 'MMMM yyyy', { locale: vi })}
          </h2>
          <div className="flex items-center bg-gray-100 rounded-lg p-1">
            <button 
              onClick={() => setView('day')}
              className={cn("px-3 py-1 rounded-md text-sm font-medium transition-colors", view === 'day' ? "bg-white shadow-sm text-gray-900" : "text-gray-500 hover:text-gray-900")}
            >
              Ngày
            </button>
            <button 
              onClick={() => setView('week')}
              className={cn("px-3 py-1 rounded-md text-sm font-medium transition-colors", view === 'week' ? "bg-white shadow-sm text-gray-900" : "text-gray-500 hover:text-gray-900")}
            >
              Tuần
            </button>
            <button 
              onClick={() => setView('month')}
              className={cn("px-3 py-1 rounded-md text-sm font-medium transition-colors", view === 'month' ? "bg-white shadow-sm text-gray-900" : "text-gray-500 hover:text-gray-900")}
            >
              Tháng
            </button>
          </div>

          {/* Staff View Toggle */}
          <button 
            onClick={() => setIsStaffView(!isStaffView)}
            className={cn(
              "ml-2 px-3 py-1.5 rounded-md text-sm font-medium transition-colors flex items-center gap-2 border",
              isStaffView 
                ? "bg-ivy-primary/10 text-ivy-primary border-ivy-primary/20" 
                : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
            )}
            title="Chế độ xem theo nhân viên"
          >
            <Users className="w-4 h-4" />
            <span className="hidden sm:inline">Group by Staff</span>
          </button>

          <button
            onClick={() => {
               if (session?.user?.email) {
                   const staff = staffList.find((s: any) => s.email === session.user?.email);
                   
                   if (staff) {
                       const isMyCalendar = staffFilter.length === 1 && staffFilter[0] === staff.id;
                       if (isMyCalendar) {
                           setStaffFilter([]); // Clear filter
                       } else {
                           setStaffFilter([staff.id]);
                           if (view === 'month') setView('week');
                       }
                   } else {
                       alert("Could not find a staff profile linked to your account.");
                   }
               } else {
                   alert("Please log in to view your calendar.");
               }
            }}
            className={cn(
              "ml-2 px-3 py-1.5 rounded-md text-sm font-medium transition-colors flex items-center gap-2 border",
              (session?.user?.email && staffList.find((s: any) => s.email === session.user?.email && staffFilter.length === 1 && staffFilter[0] === s.id))
                ? "bg-blue-50 text-blue-700 border-blue-200"
                : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
            )}
            title="Lịch cá nhân"
          >
            <User className="w-4 h-4" />
            <span className="hidden sm:inline">My Calendar</span>
          </button>
        </div>
        
        <div className="flex items-center gap-2">
          {/* Staff Filter */}
          <div className="w-[250px] mr-2">
            <MultiStaffSelect 
              staff={staffList} 
              selected={staffFilter} 
              onChange={setStaffFilter} 
              placeholder="Filter Staff"
            />
          </div>

          {/* Location Filter */}
          <Select value={locationFilter} onValueChange={setLocationFilter}>
            <SelectTrigger className="w-[150px] h-9 mr-2">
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

          {/* Shift Filter */}
          <div className="flex items-center bg-gray-100 rounded-lg p-1 mr-2">
            <button 
              onClick={() => setShift('all')}
              className={cn(
                "px-2 py-1.5 text-xs font-medium rounded-md transition-all flex items-center gap-1",
                shift === 'all' ? "bg-white shadow-sm text-gray-900" : "text-gray-500 hover:text-gray-900"
              )}
              title="Cả ngày"
            >
              All
            </button>
            <button 
              onClick={() => setShift('morning')}
              className={cn(
                "px-2 py-1.5 text-xs font-medium rounded-md transition-all flex items-center gap-1",
                shift === 'morning' ? "bg-orange-50 text-orange-700 shadow-sm ring-1 ring-orange-200" : "text-gray-500 hover:text-gray-900"
              )}
              title="Sáng (8:00 - 12:00)"
            >
              <Sun className="w-3 h-3" />
              Sáng
            </button>
            <button 
              onClick={() => setShift('afternoon')}
              className={cn(
                "px-2 py-1.5 text-xs font-medium rounded-md transition-all flex items-center gap-1",
                shift === 'afternoon' ? "bg-yellow-50 text-yellow-700 shadow-sm ring-1 ring-yellow-200" : "text-gray-500 hover:text-gray-900"
              )}
              title="Chiều (12:00 - 17:00)"
            >
              <Sunset className="w-3 h-3" />
              Chiều
            </button>
            <button 
              onClick={() => setShift('evening')}
              className={cn(
                "px-2 py-1.5 text-xs font-medium rounded-md transition-all flex items-center gap-1",
                shift === 'evening' ? "bg-indigo-50 text-indigo-700 shadow-sm ring-1 ring-indigo-200" : "text-gray-500 hover:text-gray-900"
              )}
              title="Tối (17:00 - 21:00)"
            >
              <Moon className="w-3 h-3" />
              Tối
            </button>
          </div>

          <button onClick={today} className="px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg border border-gray-200">
            Hôm nay
          </button>
          <div className="flex items-center gap-1">
            <button onClick={prevPeriod} className="p-2 hover:bg-gray-100 rounded-lg text-gray-600">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button onClick={nextPeriod} className="p-2 hover:bg-gray-100 rounded-lg text-gray-600">
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="flex-1 overflow-auto">
        {isStaffView ? (
          // Staff View
          <div className="min-w-[800px]">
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
                {hours.map(hour => (
                  <div key={hour} className="h-24 border-b border-gray-200 text-xs text-gray-500 text-center pt-2 relative">
                    <span className="-top-2 relative bg-gray-50 px-1">
                      {hour}:00
                    </span>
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
                    {hours.map(hour => {
                      // Filter bookings for this staff and hour
                      const cellBookings = (bookings || []).filter(b => {
                        const bookingStart = parseISO(b.startTime);
                        const cellStart = addHours(startOfDay(currentDate), hour);
                        const cellEnd = addHours(cellStart, 1);
                        const isTimeMatch = isWithinInterval(bookingStart, { start: cellStart, end: new Date(cellEnd.getTime() - 1) });
                        const isStaffMatch = b.staff?.id === staff.id;
                        return isTimeMatch && isStaffMatch;
                      });

                      return (
                        <div key={hour} className="h-24 border-b border-gray-200 p-1 relative group hover:bg-gray-50 transition-colors">
                          {cellBookings.map(booking => (
                            <div 
                              key={booking.id}
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedBooking(booking);
                              }}
                              className={cn(
                                "absolute left-1 right-1 p-2 rounded-md border text-xs shadow-sm cursor-pointer hover:shadow-md transition-all z-10 hover:opacity-90",
                                getStatusColor(booking.status)
                              )}
                              style={{
                                top: '4px',
                                height: 'calc(100% - 8px)'
                              }}
                            >
                              <div className="font-bold truncate">{getLocalizedName(booking.service) || 'Service'}</div>
                              <div className="flex items-center gap-1 mt-1 opacity-90">
                                <User className="w-3 h-3" />
                                <span className="truncate">{getLocalizedName(booking.customer) || 'Guest'}</span>
                              </div>
                              <div className="flex items-center gap-1 mt-0.5 opacity-75">
                                <Clock className="w-3 h-3" />
                                <span>{format(parseISO(booking.startTime), 'HH:mm')}</span>
                              </div>
                            </div>
                          ))}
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
        ) : view === 'month' ? (
          // Month View
          <div className="h-full flex flex-col">
            {/* Days Header */}
            <div className="grid grid-cols-7 border-b border-gray-200 bg-gray-50">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
                <div key={day} className="p-2 text-center text-xs font-medium text-gray-500 uppercase">
                  {day}
                </div>
              ))}
            </div>
            
            {/* Month Grid */}
            <div className="flex-1 grid grid-cols-7 grid-rows-5">
              {days.map(day => {
                const dayBookings = getBookingsForDay(day);
                const isCurrentMonth = day.getMonth() === currentDate.getMonth();
                
                return (
                  <div 
                    key={day.toISOString()} 
                    className={cn(
                      "border-r border-b border-gray-200 p-2 min-h-[100px] relative group hover:bg-gray-50 transition-colors",
                      !isCurrentMonth && "bg-gray-50/50 text-gray-400",
                      isSameDay(day, new Date()) && "bg-blue-50/30"
                    )}
                  >
                    <div className="flex justify-between items-start mb-1">
                      <span className={cn(
                        "text-sm font-medium w-6 h-6 flex items-center justify-center rounded-full",
                        isSameDay(day, new Date()) ? "bg-blue-600 text-white" : "text-gray-700"
                      )}>
                        {format(day, 'd')}
                      </span>
                      {dayBookings.length > 0 && (
                        <span className="text-xs font-medium text-gray-500">
                          {dayBookings.length}
                        </span>
                      )}
                    </div>
                    
                    <div className="space-y-1 overflow-y-auto max-h-[80px]">
                      {dayBookings.map(booking => (
                        <div 
                          key={booking.id}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedBooking(booking);
                          }}
                          className={cn(
                            "text-[10px] p-1 rounded border truncate cursor-pointer hover:opacity-80",
                            getStatusColor(booking.status)
                          )}
                        >
                          <span className="font-bold mr-1">{format(parseISO(booking.startTime), 'HH:mm')}</span>
                          {getLocalizedName(booking.customer) || 'Guest'}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          // Day/Week View
          <div className="min-w-[800px]">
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
                {hours.map(hour => (
                  <div key={hour} className="h-24 border-b border-gray-200 text-xs text-gray-500 text-center pt-2 relative">
                    <span className="-top-2 relative bg-gray-50 px-1">
                      {hour}:00
                    </span>
                  </div>
                ))}
              </div>

              {/* Events Grid */}
              <div className={cn("grid", view === 'week' ? "grid-cols-7" : "grid-cols-1")}>
                {days.map(day => (
                  <div key={day.toISOString()} className="border-r border-gray-200 last:border-r-0 relative">
                    {hours.map(hour => {
                      const cellBookings = getBookingsForCell(day, hour);
                      return (
                        <div key={hour} className="h-24 border-b border-gray-200 p-1 relative group hover:bg-gray-50 transition-colors">
                          {cellBookings.map(booking => (
                            <div 
                              key={booking.id}
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedBooking(booking);
                              }}
                              className={cn(
                                "absolute left-1 right-1 p-2 rounded-md border text-xs shadow-sm cursor-pointer hover:shadow-md transition-all z-10 hover:opacity-90",
                                getStatusColor(booking.status)
                              )}
                              style={{
                                top: '4px',
                                height: 'calc(100% - 8px)' // Simplified height for now
                              }}
                            >
                              <div className="font-bold truncate">{getLocalizedName(booking.service) || 'Service'}</div>
                              <div className="flex items-center gap-1 mt-1 opacity-90">
                                <User className="w-3 h-3" />
                                <span className="truncate">{getLocalizedName(booking.customer) || 'Guest'}</span>
                              </div>
                              <div className="flex items-center gap-1 mt-0.5 opacity-75">
                                <Clock className="w-3 h-3" />
                                <span>{format(parseISO(booking.startTime), 'HH:mm')}</span>
                              </div>
                              {booking.location && (
                                <div className="flex items-center gap-1 mt-0.5 opacity-75">
                                    <MapPin className="w-3 h-3" />
                                    <span className="truncate">{typeof booking.location === 'string' ? 'Loc' : booking.location.name}</span>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      );
                    })}
                    
                    {/* Current Time Indicator (if today) */}
                    {isMounted && isSameDay(day, new Date()) && (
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
        )}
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

      {/* Booking Modal */}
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

'use client';

import React, { useState } from 'react';
import useSWR from 'swr';
import { 
  format, startOfWeek, addDays, isSameDay, parseISO, startOfDay, endOfDay, 
  addWeeks, subWeeks, addHours, isWithinInterval,
  startOfMonth, endOfMonth, addMonths, subMonths, eachDayOfInterval, endOfWeek
} from 'date-fns';
import { vi } from 'date-fns/locale';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Clock, User, MapPin, Sun, Sunset, Moon, X, Plus, Phone, Mail, MessageCircle, List } from 'lucide-react';
import { cn } from '@/lib/utils';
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
import BookingStatusSelector from "@/modules/sales/components/POS/BookingStatusSelector";
import { BookingModal } from '@/components/features/booking/BookingModal';

// Fetcher
const fetcher = (url: string) => fetch(url).then((res) => res.json());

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
}

type ShiftType = 'all' | 'morning' | 'afternoon' | 'evening';

export default function BookingCalendar() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const { data: staffData } = useSWR('/api/staff?limit=100', fetcher);
  const staffList = staffData?.docs || [];
  const [view, setView] = useState<'day' | 'week' | 'month'>('week');
  const [shift, setShift] = useState<ShiftType>('all');
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);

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
  const { data: bookings, isLoading, mutate } = useSWR<Booking[]>(
    `/api/bookings?start=${startDate.toISOString()}&end=${endDate.toISOString()}`,
    fetcher
  );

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

  const handleStatusUpdate = async (status: string) => {
    if (!selectedBooking) return;
    // Implementation handled by BookingStatusSelector, but kept for buttons
    // ...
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
    setIsBookingModalOpen(false);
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

  const getLocalizedName = (obj: any): string | null => {
    if (!obj) return null;
    if (Array.isArray(obj)) {
        return obj.map(item => getLocalizedName(item)).filter(Boolean).join(', ');
    }
    if (typeof obj.name === 'string') return obj.name;
    if (typeof obj.name === 'object' && obj.name?.vi) return obj.name.vi;
    if (typeof obj.name === 'object' && obj.name?.en) return obj.name.en;
    return null;
  };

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
        </div>
        
        <div className="flex items-center gap-2">
          <Button 
            onClick={() => setIsBookingModalOpen(true)} 
            className="bg-ivy-primary hover:bg-ivy-primary/90 text-white gap-2 mr-2"
          >
            <Plus className="w-4 h-4" />
            New Booking
          </Button>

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
        {view === 'month' ? (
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
                            </div>
                          ))}
                        </div>
                      );
                    })}
                    
                    {/* Current Time Indicator (if today) */}
                    {isSameDay(day, new Date()) && (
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

      <Dialog open={!!selectedBooking} onOpenChange={(open) => !open && setSelectedBooking(null)}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>Booking Details</span>
              {selectedBooking && (
                <div className="mr-8">
                    <BookingStatusSelector 
                        bookingId={selectedBooking.id}
                        currentStatus={selectedBooking.status as any}
                        onStatusChange={(newStatus) => {
                            mutate();
                            setSelectedBooking(prev => prev ? { ...prev, status: newStatus } : null);
                        }}
                    />
                </div>
              )}
            </DialogTitle>
            <DialogDescription>
              Booking ID: #{selectedBooking?.id.slice(-6).toUpperCase()}
            </DialogDescription>
          </DialogHeader>
          
          {selectedBooking && (
            <div className="grid gap-6 py-4">
              {/* Customer Info Section */}
              <div className="bg-gray-50 p-4 rounded-lg space-y-3">
                <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                  <User className="w-4 h-4" /> Customer Information
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-gray-500">Name</p>
                    <p className="font-medium">{getLocalizedName(selectedBooking.customer) || 'Guest'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Phone</p>
                    <p className="font-medium">{selectedBooking.customer?.phone}</p>
                  </div>
                  {selectedBooking.customer?.email && (
                    <div className="col-span-2">
                      <p className="text-xs text-gray-500">Email</p>
                      <p className="font-medium">{selectedBooking.customer.email}</p>
                    </div>
                  )}
                </div>
                
                {/* Contact Actions */}
                <div className="flex gap-2 mt-2 pt-2 border-t border-gray-200">
                  <Button variant="outline" size="sm" className="flex-1 gap-2" onClick={() => window.open(`tel:${selectedBooking.customer?.phone}`)}>
                    <Phone className="w-3 h-3" /> Call
                  </Button>
                  <Button variant="outline" size="sm" className="flex-1 gap-2" onClick={() => window.open(`sms:${selectedBooking.customer?.phone}`)}>
                    <MessageCircle className="w-3 h-3" /> SMS
                  </Button>
                  {selectedBooking.customer?.email && (
                    <Button variant="outline" size="sm" className="flex-1 gap-2" onClick={() => window.open(`mailto:${selectedBooking.customer.email}`)}>
                      <Mail className="w-3 h-3" /> Email
                    </Button>
                  )}
                </div>
              </div>

              {/* Service Info Section */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                  <CalendarIcon className="w-4 h-4" /> Appointment Details
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <p className="text-xs text-gray-500">Service</p>
                    <p className="font-medium text-lg text-ivy-primary">{getLocalizedName(selectedBooking.service) || 'Service'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Date</p>
                    <p className="font-medium">
                      {format(parseISO(selectedBooking.startTime), 'EEEE, d MMMM yyyy', { locale: vi })}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Time</p>
                    <p className="font-medium">
                      {format(parseISO(selectedBooking.startTime), 'HH:mm')} - {format(parseISO(selectedBooking.endTime), 'HH:mm')}
                      <span className="text-gray-400 text-xs ml-1">({selectedBooking.service?.duration} min)</span>
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Assigned Staff</p>
                    <select 
                        className="w-full mt-1 p-1 border border-gray-300 rounded text-sm focus:ring-ivy-primary focus:border-ivy-primary"
                        value={selectedBooking.staff?.id || ''}
                        onChange={(e) => handleStaffUpdate(e.target.value)}
                    >
                        <option value="">-- Select Staff --</option>
                        {staffList.map((staff: any) => (
                            <option key={staff.id} value={staff.id}>
                                {staff.name} ({staff.role})
                            </option>
                        ))}
                    </select>
                  </div>
                  {selectedBooking.notes && (
                    <div className="col-span-2">
                      <p className="text-xs text-gray-500">Notes</p>
                      <p className="text-sm bg-yellow-50 p-2 rounded border border-yellow-100 text-gray-700">
                        {selectedBooking.notes}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          <DialogFooter className="flex-col sm:flex-row gap-2">
            <div className="flex gap-2 w-full sm:w-auto flex-1">
              {selectedBooking?.status === 'pending' && (
                <>
                  <Button 
                    variant="outline" 
                    onClick={() => handleStatusUpdate('cancelled')}
                    className="flex-1 text-red-600 border-red-200 hover:bg-red-50 hover:border-red-300 hover:text-red-700"
                  >
                    Cancel
                  </Button>
                  <Button 
                    className="bg-ivy-primary hover:bg-ivy-primary/90 text-white flex-1"
                    onClick={() => handleStatusUpdate('confirmed')}
                  >
                    Confirm
                  </Button>
                </>
              )}
              {selectedBooking?.status === 'confirmed' && (
                <>
                 <Button 
                    variant="outline" 
                    onClick={() => handleStatusUpdate('cancelled')}
                    className="flex-1 text-red-600 border-red-200 hover:bg-red-50 hover:border-red-300 hover:text-red-700"
                  >
                    Cancel
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={() => handleStatusUpdate('no-show')}
                    className="flex-1 text-gray-600 border-gray-200 hover:bg-gray-50 hover:border-gray-300 hover:text-gray-700"
                  >
                    No Show
                  </Button>
                </>
              )}
            </div>
            <div className="flex gap-2 w-full sm:w-auto">
              <Button variant="ghost" onClick={() => setSelectedBooking(null)}>
                Close
              </Button>
              <Button onClick={() => window.open(`/pos`, '_blank')}>
                Go to POS
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Booking Modal */}
      <BookingModal 
        isOpen={isBookingModalOpen} 
        onClose={() => setIsBookingModalOpen(false)} 
        onSuccess={handleCreateBookingSuccess}
      />
    </div>
  );
}

function subDays(date: Date, amount: number): Date {
    return addDays(date, -amount);
}

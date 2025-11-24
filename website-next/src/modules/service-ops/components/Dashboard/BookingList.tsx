'use client';

import React, { useState, useMemo } from 'react';
import useSWR from 'swr';
import { format, parseISO, startOfDay, endOfDay, subDays, addDays } from 'date-fns';
import { vi } from 'date-fns/locale';
import { Search, Filter, ChevronLeft, ChevronRight, Calendar as CalendarIcon, Clock, User, MapPin, Phone, Mail, MessageCircle, MoreHorizontal } from 'lucide-react';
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
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import BookingStatusSelector from "@/modules/sales/components/POS/BookingStatusSelector";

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
}

export default function BookingList() {
  const [dateRange, setDateRange] = useState({
    start: subDays(new Date(), 7),
    end: addDays(new Date(), 7)
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);

  // Fetch bookings
  const { data: bookings, isLoading, mutate } = useSWR<Booking[]>(
    `/api/bookings?start=${startOfDay(dateRange.start).toISOString()}&end=${endOfDay(dateRange.end).toISOString()}`,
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

  const filteredBookings = useMemo(() => {
    if (!bookings) return [];
    return bookings.filter(booking => {
      const matchesSearch = 
        booking.customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        booking.customer.phone.includes(searchQuery) ||
        booking.id.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesStatus = statusFilter === 'all' || booking.status === statusFilter;

      return matchesSearch && matchesStatus;
    }).sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime());
  }, [bookings, searchQuery, statusFilter]);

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
      {/* Header & Filters */}
      <div className="p-4 border-b border-gray-200 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900 font-playfair">Booking Management</h2>
          <div className="flex items-center gap-2">
             {/* Date Range Picker (Simplified) */}
             <div className="flex items-center bg-gray-50 rounded-lg border border-gray-200 p-1">
                <Button variant="ghost" size="sm" onClick={() => setDateRange(prev => ({ start: subDays(prev.start, 7), end: subDays(prev.end, 7) }))}>
                    <ChevronLeft className="w-4 h-4" />
                </Button>
                <span className="text-sm font-medium px-2">
                    {format(dateRange.start, 'dd/MM')} - {format(dateRange.end, 'dd/MM')}
                </span>
                <Button variant="ghost" size="sm" onClick={() => setDateRange(prev => ({ start: addDays(prev.start, 7), end: addDays(prev.end, 7) }))}>
                    <ChevronRight className="w-4 h-4" />
                </Button>
             </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input 
              placeholder="Search by customer, phone, or ID..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="confirmed">Confirmed</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
              <SelectItem value="no-show">No Show</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50 text-gray-500 font-medium border-b border-gray-200 sticky top-0 z-10">
            <tr>
              <th className="p-4">Booking ID</th>
              <th className="p-4">Date & Time</th>
              <th className="p-4">Customer</th>
              <th className="p-4">Service</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {isLoading ? (
               <tr><td colSpan={6} className="p-8 text-center">Loading bookings...</td></tr>
            ) : filteredBookings.length === 0 ? (
               <tr><td colSpan={6} className="p-8 text-center text-gray-500">No bookings found.</td></tr>
            ) : (
              filteredBookings.map(booking => (
                <tr key={booking.id} className="hover:bg-gray-50 transition-colors cursor-pointer" onClick={() => setSelectedBooking(booking)}>
                  <td className="p-4 font-mono text-xs text-gray-500">
                    #{booking.id.slice(-6).toUpperCase()}
                  </td>
                  <td className="p-4">
                    <div className="font-medium">{format(parseISO(booking.startTime), 'HH:mm')}</div>
                    <div className="text-xs text-gray-500">{format(parseISO(booking.startTime), 'dd/MM/yyyy')}</div>
                  </td>
                  <td className="p-4">
                    <div className="font-medium">{getLocalizedName(booking.customer) || 'Guest'}</div>
                    <div className="text-xs text-gray-500">{booking.customer?.phone}</div>
                  </td>
                  <td className="p-4">
                    <div className="font-medium">{getLocalizedName(booking.service) || 'Service'}</div>
                    <div className="text-xs text-gray-500">{booking.service?.duration} min</div>
                  </td>
                  <td className="p-4">
                    <div onClick={(e) => e.stopPropagation()}>
                        <BookingStatusSelector 
                            bookingId={booking.id}
                            currentStatus={booking.status as any}
                            onStatusChange={() => mutate()}
                        />
                    </div>
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); setSelectedBooking(booking); }}>
                          Details
                        </Button>
                        <Button variant="outline" size="sm" onClick={(e) => { e.stopPropagation(); window.open(`/pos`, '_blank'); }}>
                          Check-in
                        </Button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Details Modal (Reused from Calendar) */}
      <Dialog open={!!selectedBooking} onOpenChange={(open) => !open && setSelectedBooking(null)}>
        <DialogContent className="sm:max-w-[600px] p-0 overflow-hidden bg-white gap-0">
          <DialogHeader className="p-6 pb-4 border-b border-gray-100">
            <div className="flex items-center justify-between">
                <DialogTitle className="text-xl font-playfair font-bold text-gray-900">
                  Booking Details
                </DialogTitle>
                {selectedBooking && (
                    <BookingStatusSelector 
                        bookingId={selectedBooking.id}
                        currentStatus={selectedBooking.status as any}
                        onStatusChange={(newStatus) => {
                            mutate();
                            setSelectedBooking(prev => prev ? { ...prev, status: newStatus } : null);
                        }}
                    />
                )}
            </div>
            <DialogDescription className="text-sm text-gray-500 mt-1">
              Booking ID: #{selectedBooking?.id.slice(-6).toUpperCase()}
            </DialogDescription>
          </DialogHeader>
          
          {selectedBooking && (
            <div className="p-6 space-y-6 overflow-y-auto max-h-[60vh]">
              {/* Customer Info Section */}
              <div className="bg-gray-50 p-5 rounded-xl border border-gray-100">
                <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2 mb-4">
                  <User className="w-4 h-4 text-ivy-primary" /> Customer Information
                </h3>
                <div className="grid grid-cols-2 gap-y-4 gap-x-8">
                  <div>
                    <p className="text-xs text-gray-500 mb-1 uppercase tracking-wider">Name</p>
                    <p className="font-medium text-gray-900 text-base">{getLocalizedName(selectedBooking.customer) || 'Guest'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-1 uppercase tracking-wider">Phone</p>
                    <p className="font-medium text-gray-900 text-base">{selectedBooking.customer?.phone}</p>
                  </div>
                  {selectedBooking.customer?.email && (
                    <div className="col-span-2">
                      <p className="text-xs text-gray-500 mb-1 uppercase tracking-wider">Email</p>
                      <p className="font-medium text-gray-900">{selectedBooking.customer.email}</p>
                    </div>
                  )}
                </div>
                
                {/* Contact Actions */}
                <div className="flex gap-3 mt-5 pt-4 border-t border-gray-200/60">
                  <Button variant="outline" size="sm" className="flex-1 gap-2 h-9 bg-white hover:bg-gray-50 hover:text-ivy-primary border-gray-200" onClick={() => window.open(`tel:${selectedBooking.customer?.phone}`)}>
                    <Phone className="w-3 h-3" /> Call
                  </Button>
                  <Button variant="outline" size="sm" className="flex-1 gap-2 h-9 bg-white hover:bg-gray-50 hover:text-ivy-primary border-gray-200" onClick={() => window.open(`sms:${selectedBooking.customer?.phone}`)}>
                    <MessageCircle className="w-3 h-3" /> SMS
                  </Button>
                  {selectedBooking.customer?.email && (
                    <Button variant="outline" size="sm" className="flex-1 gap-2 h-9 bg-white hover:bg-gray-50 hover:text-ivy-primary border-gray-200" onClick={() => window.open(`mailto:${selectedBooking.customer.email}`)}>
                      <Mail className="w-3 h-3" /> Email
                    </Button>
                  )}
                </div>
              </div>

              {/* Service Info Section */}
              <div>
                <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2 mb-4">
                  <CalendarIcon className="w-4 h-4 text-ivy-primary" /> Appointment Details
                </h3>
                <div className="grid grid-cols-2 gap-y-4 gap-x-8">
                  <div className="col-span-2">
                    <p className="text-xs text-gray-500 mb-1 uppercase tracking-wider">Service</p>
                    <p className="font-medium text-lg text-ivy-primary font-playfair">
                        {getLocalizedName(selectedBooking.service) || 'Service'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-1 uppercase tracking-wider">Date</p>
                    <p className="font-medium text-gray-900">
                      {format(parseISO(selectedBooking.startTime), 'EEEE, d MMMM yyyy', { locale: vi })}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-1 uppercase tracking-wider">Time</p>
                    <p className="font-medium text-gray-900">
                      {format(parseISO(selectedBooking.startTime), 'HH:mm')} - {format(parseISO(selectedBooking.endTime), 'HH:mm')}
                      <span className="text-gray-400 text-xs ml-1 font-normal">({selectedBooking.service?.duration} min)</span>
                    </p>
                  </div>
                  {selectedBooking.notes && (
                    <div className="col-span-2 mt-2">
                      <p className="text-xs text-gray-500 mb-1 uppercase tracking-wider">Notes</p>
                      <div className="text-sm bg-yellow-50 p-3 rounded-lg border border-yellow-100 text-gray-700 italic">
                        "{selectedBooking.notes}"
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          <DialogFooter className="p-4 bg-gray-50 border-t border-gray-100 flex flex-col sm:flex-row gap-3 justify-between items-center">
            <div className="flex gap-2 w-full sm:w-auto">
              {selectedBooking?.status === 'pending' && (
                <>
                  <Button 
                    variant="outline" 
                    onClick={() => handleStatusUpdate('cancelled')}
                    className="text-red-600 border-red-200 hover:bg-red-50 hover:border-red-300 hover:text-red-700"
                  >
                    Cancel
                  </Button>
                  <Button 
                    className="bg-ivy-primary hover:bg-ivy-primary/90 text-white"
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
                    className="text-red-600 border-red-200 hover:bg-red-50 hover:border-red-300 hover:text-red-700"
                  >
                    Cancel
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={() => handleStatusUpdate('no-show')}
                    className="text-gray-600 border-gray-200 hover:bg-gray-50 hover:border-gray-300 hover:text-gray-700"
                  >
                    No Show
                  </Button>
                </>
              )}
            </div>
            
            <div className="flex gap-2 w-full sm:w-auto justify-end">
                <Button variant="ghost" onClick={() => setSelectedBooking(null)}>
                    Close
                </Button>
                <Button onClick={() => window.open(`/pos`, '_blank')} className="bg-gray-900 text-white hover:bg-gray-800 shadow-sm">
                    Go to POS
                </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

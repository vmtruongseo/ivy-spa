'use client';

import React, { useState, useMemo } from 'react';
import useSWR, { useSWRConfig } from 'swr';
import { format, parseISO, startOfDay, endOfDay, subDays, addDays } from 'date-fns';
import { vi } from 'date-fns/locale';
import { Search, Filter, ChevronLeft, ChevronRight, Calendar as CalendarIcon, Clock, User, MapPin, Phone, Mail, MessageCircle, MoreHorizontal, Send } from 'lucide-react';
import { toast } from 'sonner';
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
import BookingDetailsCard from '@/modules/service-ops/components/Shared/BookingDetailsCard';
import CheckInModal from './CheckInModal';
import ConsentStatusButton from '@/modules/sales/components/POS/ConsentStatusButton';

// Fetcher
const fetcher = (url: string) => fetch(url).then((res) => res.json());

interface Booking {
  id: string;
  startTime: string;
  endTime: string;
  service: {
    id: string;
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

export default function BookingList() {
  const { mutate: globalMutate } = useSWRConfig();
  const [dateRange, setDateRange] = useState({
    start: subDays(new Date(), 7),
    end: addDays(new Date(), 7)
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [locationFilter, setLocationFilter] = useState<string>('all');
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  
  const [checkInModalOpen, setCheckInModalOpen] = useState(false);
  const [checkInBooking, setCheckInBooking] = useState<Booking | null>(null);
  const [selectedBookings, setSelectedBookings] = useState<string[]>([]);

  const toggleSelectAll = () => {
    if (selectedBookings.length === filteredBookings.length) {
      setSelectedBookings([]);
    } else {
      setSelectedBookings(filteredBookings.map(b => b.id));
    }
  };

  const toggleSelectOne = (id: string) => {
    if (selectedBookings.includes(id)) {
      setSelectedBookings(prev => prev.filter(item => item !== id));
    } else {
      setSelectedBookings(prev => [...prev, id]);
    }
  };

  const handleBulkAction = async (action: 'cancel' | 'confirm') => {
    if (!confirm(`Are you sure you want to ${action} ${selectedBookings.length} bookings?`)) return;
    
    const status = action === 'cancel' ? 'cancelled' : 'confirmed';
    
    try {
      toast.loading('Processing bulk action...');
      await Promise.all(selectedBookings.map(id => 
        fetch(`/api/bookings/${id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status }),
        })
      ));
      mutate();
      setSelectedBookings([]);
      toast.dismiss();
      toast.success(`Bulk ${action} completed`);
    } catch (e) {
      toast.dismiss();
      toast.error('Bulk action failed');
    }
  };

  // Fetch staff
  const { data: staffData } = useSWR('/api/staff?limit=100', fetcher);
  const staffList = (staffData?.docs || []).filter((s: any) => s && s.id);

  // Fetch services (for lookup)
  const { data: servicesData } = useSWR('/api/services?limit=100', fetcher);
  const servicesList = servicesData?.docs || [];

  // Fetch locations
  const { data: locationsData } = useSWR('/api/locations?limit=100', fetcher);
  const locationsList: Location[] = (locationsData?.docs || (Array.isArray(locationsData) ? locationsData : []) || []).filter((l: any) => l && l.id);

  // Fetch bookings
  const { data: bookingsData, isLoading, mutate, error } = useSWR<Booking[]>(
    `/api/bookings?start=${startOfDay(dateRange.start).toISOString()}&end=${endOfDay(dateRange.end).toISOString()}&location=${locationFilter}`,
    fetcher
  );
  
  const bookings = Array.isArray(bookingsData) ? bookingsData : [];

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

  const handleCheckInClick = (booking: any) => {
      setCheckInBooking(booking);
      setCheckInModalOpen(true);
  };

  const handleConfirmCheckIn = async (staffData: any) => {
      if (!checkInBooking) return;
      try {
            const body: any = { status: 'checked-in' };
            
            if (typeof staffData === 'string') {
                body.staff = staffData;
            } else if (typeof staffData === 'object') {
                const staffIds = Object.values(staffData);
                if (staffIds.length > 0) {
                    body.staff = staffIds[0];
                }
                body.serviceStaff = staffData;
            }

            const res = await fetch(`/api/bookings/${checkInBooking.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body),
            });

            if (!res.ok) throw new Error('Failed to update booking status');
            mutate();
            toast.success('Checked in successfully');
            setCheckInModalOpen(false);
      } catch (err) {
          toast.error('Failed to check in');
      }
  };

  const handleSendInstructions = async (booking: any, type: 'pre-treatment' | 'after-care' = 'pre-treatment') => {
    try {
      toast.loading(`Sending ${type} instructions...`);
      const res = await fetch(`/api/bookings/${booking.id}/send-instructions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type })
      });
      
      const data = await res.json();
      toast.dismiss();
      
      if (!res.ok) throw new Error(data.error || 'Failed to send');
      
      if (data.sent) {
        toast.success(`Sent ${data.count} instruction(s) to customer`);
      } else {
        toast.info('No specific instructions found for this service');
      }
    } catch (error) {
      toast.dismiss();
      toast.error('Failed to send instructions');
      console.error(error);
    }
  };

  const filteredBookings = useMemo(() => {
    if (!bookings) return [];
    return bookings.filter(booking => {
      if (!booking || !booking.id || typeof booking.id !== 'string') return false;
      
      const customerName = getLocalizedName(booking.customer) || '';
      const customerPhone = booking.customer?.phone || '';
      
      const matchesSearch = 
        customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        customerPhone.includes(searchQuery) ||
        booking.id.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesStatus = statusFilter === 'all' || booking.status === statusFilter;

      return matchesSearch && matchesStatus;
    }).sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime());
  }, [bookings, searchQuery, statusFilter]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return 'bg-[#E6F4EA] text-[#1E4620] border-[#CEEAD6] border-l-4 border-l-[#1E4620]';
      case 'pending': return 'bg-[#FCE4EC] text-[#880E4F] border-[#F8BBD0] border-l-4 border-l-[#EC407A]'; // Pink
      case 'checked-in': return 'bg-[#FFFDE7] text-[#F57F17] border-[#FFF9C4] border-l-4 border-l-[#FBC02D]'; // Yellow
      case 'in-service':
      case 'processing': return 'bg-[#E3F2FD] text-[#0D47A1] border-[#BBDEFB] border-l-4 border-l-[#1565C0]';
      case 'completed': return 'bg-[#E0F7FA] text-[#006064] border-[#B2EBF2] border-l-4 border-l-[#0ABAB5]'; // Tiffany
      case 'cancelled': return 'bg-[#FFEBEE] text-[#B71C1C] border-[#FFCDD2] border-l-4 border-l-[#C62828] opacity-75';
      case 'no-show': return 'bg-gray-800 text-white border-gray-900 border-l-4 border-l-black opacity-75';
      default: return 'bg-gray-100 text-gray-800 border-gray-200 border-l-4 border-l-gray-400';
    }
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
          <Select value={locationFilter} onValueChange={setLocationFilter}>
            <SelectTrigger className="w-[180px]">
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

      {/* Bulk Actions */}
      {selectedBookings.length > 0 && (
        <div className="bg-blue-50 border-b border-blue-200 p-2 flex items-center justify-between animate-in slide-in-from-top-2">
          <span className="text-sm text-blue-700 font-medium px-2">
            {selectedBookings.length} selected
          </span>
          <div className="flex gap-2">
            <Button size="sm" variant="destructive" onClick={() => handleBulkAction('cancel')} className="h-8">
              Cancel Selected
            </Button>
            <Button size="sm" onClick={() => handleBulkAction('confirm')} className="bg-blue-600 hover:bg-blue-700 h-8">
              Confirm Selected
            </Button>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="flex-1 overflow-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50 text-gray-500 font-medium border-b border-gray-200 sticky top-0 z-10">
            <tr>
              <th className="p-4 w-10">
                <input 
                  type="checkbox" 
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  checked={filteredBookings.length > 0 && selectedBookings.length === filteredBookings.length}
                  onChange={toggleSelectAll}
                />
              </th>
              <th className="p-4">Booking ID</th>
              <th className="p-4">Date & Time</th>
              <th className="p-4">Customer</th>
              <th className="p-4">Service</th>
              <th className="p-4">Location</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {isLoading ? (
               <tr><td colSpan={8} className="p-8 text-center">Loading bookings...</td></tr>
            ) : error ? (
               <tr><td colSpan={8} className="p-8 text-center text-red-500">Failed to load bookings. Please try again.</td></tr>
            ) : filteredBookings.length === 0 ? (
               <tr><td colSpan={8} className="p-8 text-center text-gray-500">No bookings found.</td></tr>
            ) : (
              filteredBookings.map(booking => (
                <tr key={booking.id} className={`hover:bg-gray-50 transition-colors cursor-pointer ${selectedBookings.includes(booking.id) ? 'bg-blue-50/50' : ''}`} onClick={() => setSelectedBooking(booking)}>
                  <td className="p-4 w-10" onClick={(e) => e.stopPropagation()}>
                    <input 
                      type="checkbox" 
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      checked={selectedBookings.includes(booking.id)}
                      onChange={() => toggleSelectOne(booking.id)}
                    />
                  </td>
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
                    {booking.location ? (
                        <div className="flex items-center gap-1 text-gray-600 text-sm">
                            <MapPin className="w-3 h-3" />
                            <span>{typeof booking.location === 'string' ? 'Location' : booking.location.name}</span>
                        </div>
                    ) : (
                        <span className="text-gray-400 text-xs">-</span>
                    )}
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
                        {booking.status === 'confirmed' && (
                          <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={(e) => { 
                              e.stopPropagation(); 
                              handleSendInstructions(booking, 'pre-treatment'); 
                            }}
                            title="Send Pre-Treatment Instructions"
                            className="text-blue-600 border-blue-200 hover:bg-blue-50"
                          >
                            <Send className="w-4 h-4 mr-1" /> Pre-T
                          </Button>
                        )}
                        {booking.status === 'completed' && (
                          <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={(e) => { 
                              e.stopPropagation(); 
                              handleSendInstructions(booking, 'after-care'); 
                            }}
                            title="Send Aftercare Instructions"
                            className="text-purple-600 border-purple-200 hover:bg-purple-50"
                          >
                            <Send className="w-4 h-4 mr-1" /> Post-T
                          </Button>
                        )}
                        <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); setSelectedBooking(booking); }}>
                          Details
                        </Button>
                        <ConsentStatusButton
                            bookingId={booking.id}
                            serviceId={(() => {
                                const s = booking.service;
                                if (!s) return [];
                                if (Array.isArray(s)) {
                                    return s
                                        .map((item: any) => (item && typeof item === 'string') ? item : (item?.id || ''))
                                        .filter((id: string) => id && id.length > 0);
                                }
                                const singleId = typeof s === 'string' ? s : (s?.id || '');
                                return singleId ? [singleId] : [];
                            })()}
                            onClick={(e) => {
                                e.stopPropagation();
                                handleCheckInClick(booking);
                            }}
                        />
                        <Button variant="outline" size="sm" onClick={(e) => { e.stopPropagation(); window.open(`/webapp/pos?bookingId=${booking.id}`, '_blank'); }}>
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
            servicesList={servicesList}
            onStatusChange={handleStatusUpdate}
            onStaffChange={handleStaffUpdate}
            onSendInstructions={(type) => selectedBooking && handleSendInstructions(selectedBooking, type)}
            onClose={() => setSelectedBooking(null)}
            onGoToPOS={() => {
              if (selectedBooking?.id) {
                window.open(`/webapp/pos?bookingId=${selectedBooking.id}`, '_blank');
              }
            }}
          />
        </DialogContent>
      </Dialog>

      <CheckInModal 
        isOpen={checkInModalOpen} 
        onClose={() => {
            setCheckInModalOpen(false);
            if (checkInBooking?.id) {
                // Revalidate signed consents for this booking
                globalMutate(`/api/signed-consents?bookingId=${checkInBooking.id}`);
            }
        }} 
        bookingId={checkInBooking?.id || ''}
        onCheckIn={handleConfirmCheckIn}
      />
    </div>
  );
}

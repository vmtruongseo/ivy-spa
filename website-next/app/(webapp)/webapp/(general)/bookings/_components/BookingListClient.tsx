'use client';

import React, { useState } from 'react';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { format, parseISO, startOfDay, endOfDay, subDays, addDays, isValid } from 'date-fns';
import { 
  Search, Filter, ChevronLeft, ChevronRight, MapPin, 
  LayoutGrid, List as ListIcon, Send, MoreHorizontal, Plus, Kanban as KanbanIcon, Users, Video, Trash
} from 'lucide-react';
import { toast } from 'sonner';
import { cn, getLocalizedName } from '@/lib/utils';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

import BookingStatusSelector from "@/modules/sales/components/POS/BookingStatusSelector";
import BookingDetailsCard from '@/modules/service-ops/components/Shared/BookingDetailsCard';
import CheckInModal from '@/modules/service-ops/components/Dashboard/CheckInModal';
import { ConsentFlow } from "@/modules/service-ops/components/Consent/ConsentFlow";
import ConsentStatusButton from '@/modules/sales/components/POS/ConsentStatusButton';
import Pagination from '@/components/admin/Pagination';
import SearchInput from '@/components/admin/SearchInput';
import BookingKanban from './BookingKanban';
import BookingStaffView from './BookingStaffView';
import { bulkDeleteBookings } from '../actions';

interface Booking {
  id: string;
  startTime: string;
  endTime: string;
  service: {
    id: string;
    name: string;
    duration: number;
    price?: number;
  } | any;
  customer: {
    name: string;
    phone: string;
    email?: string;
  } | any;
  status: string;
  notes?: string;
  staff?: {
    id: string;
    name: string;
  } | any;
  location?: {
    id: string;
    name: string;
  } | any;
}

interface BookingListClientProps {
  data: Booking[];
  totalPages: number;
  currentPage: number;
  staffList: any[];
  locationsList: any[];
  startDate: string;
  endDate: string;
}

export default function BookingListClient({
  data,
  totalPages,
  currentPage,
  staffList,
  locationsList,
  startDate,
  endDate,
  servicesList = [] // Add this prop
}: BookingListClientProps & { servicesList?: any[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  
  const [viewMode, setViewMode] = useState<'table' | 'grid' | 'kanban' | 'staff'>('table');
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [checkInModalOpen, setCheckInModalOpen] = useState(false);
  const [checkInBooking, setCheckInBooking] = useState<Booking | null>(null);
  const [quickSignBooking, setQuickSignBooking] = useState<Booking | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const toggleSelectAll = () => {
    if (selectedIds.length === data.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(data.map(b => b.id));
    }
  };

  const toggleSelectOne = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(prev => prev.filter(item => item !== id));
    } else {
      setSelectedIds(prev => [...prev, id]);
    }
  };

  const handleBulkDelete = async () => {
    if (!confirm(`Are you sure you want to delete ${selectedIds.length} bookings?`)) return;
    
    try {
      const result = await bulkDeleteBookings(selectedIds);
      if (result.success) {
        toast.success(`Deleted ${selectedIds.length} bookings`);
        setSelectedIds([]);
        router.refresh();
      } else {
        toast.error("Failed to delete bookings");
      }
    } catch (error) {
      toast.error("An error occurred");
    }
  };

  // URL State Helpers
  const createQueryString = (name: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set(name, value);
    return params.toString();
  };

  const handleSearch = (term: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (term) {
      params.set('query', term);
    } else {
      params.delete('query');
    }
    params.set('page', '1');
    router.push(`${pathname}?${params.toString()}`);
  };

  const handleDateChange = (start: Date, end: Date) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('startDate', start.toISOString());
    params.set('endDate', end.toISOString());
    params.set('page', '1');
    router.push(`${pathname}?${params.toString()}`);
  };

  const handleFilterChange = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value && value !== 'all') {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    params.set('page', '1');
    router.push(`${pathname}?${params.toString()}`);
  };

  const handleViewModeChange = (mode: 'table' | 'grid' | 'kanban' | 'staff') => {
    setViewMode(mode);
    const params = new URLSearchParams(searchParams.toString());
    if (mode === 'kanban' || mode === 'staff') {
        params.set('limit', '200'); // Load more items for board views to avoid fragmented columns
        params.set('page', '1');
    } else {
        params.delete('limit'); // Reset to default pagination
        params.set('page', '1');
    }
    router.push(`${pathname}?${params.toString()}`);
  };

  // Actions
  const handleStatusUpdate = async (status: string) => {
    if (!selectedBooking) return;
    try {
      const res = await fetch(`/api/bookings/${selectedBooking.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        router.refresh();
        setSelectedBooking(prev => prev ? { ...prev, status } : null);
        toast.success('Status updated');
      }
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const handleStaffUpdate = async (staffId: string) => {
    if (!selectedBooking) return;
    try {
      const res = await fetch(`/api/bookings/${selectedBooking.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ staff: staffId }),
      });
      if (res.ok) {
        router.refresh();
        const staff = staffList.find((s: any) => s.id === staffId);
        setSelectedBooking(prev => prev ? { ...prev, staff: { id: staffId, name: staff?.name || '' } } : null);
        toast.success('Staff updated');
      }
    } catch (error) {
      toast.error('Failed to update staff');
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
        toast.success(`Sent ${data.count} instruction(s)`);
      } else {
        toast.info('No specific instructions found');
      }
    } catch (error) {
      toast.dismiss();
      toast.error('Failed to send instructions');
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
            if (staffIds.length > 0) body.staff = staffIds[0];
            body.serviceStaff = staffData;
        }
        const res = await fetch(`/api/bookings/${checkInBooking.id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
        });
        if (!res.ok) throw new Error('Failed to update booking status');
        router.refresh();
        toast.success('Checked in successfully');
        setCheckInModalOpen(false);
    } catch (err) {
        toast.error('Failed to check in');
    }
  };

  // Date parsing
  const start = isValid(parseISO(startDate)) ? parseISO(startDate) : new Date();
  const end = isValid(parseISO(endDate)) ? parseISO(endDate) : new Date();

  return (
    <div className="space-y-6">
      {/* Bulk Actions Bar */}
      {selectedIds.length > 0 && (
        <div className="bg-ivy-primary/10 border border-ivy-primary/20 p-4 rounded-lg flex items-center justify-between animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center gap-3">
            <Badge variant="default" className="bg-ivy-primary text-white hover:bg-ivy-primary">
              {selectedIds.length} Selected
            </Badge>
            <span className="text-sm text-gray-600">
              Apply actions to selected bookings
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Button 
              variant="destructive" 
              size="sm"
              onClick={handleBulkDelete}
              className="gap-2"
            >
              <Trash className="w-4 h-4" />
              Delete Selected
            </Button>
          </div>
        </div>
      )}

      {/* Control Bar */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center bg-white p-4 rounded-lg border shadow-sm">
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="w-full sm:w-64">
            <SearchInput placeholder="Search bookings..." />
          </div>
          
          {/* Date Navigation */}
          <div className="flex items-center bg-gray-50 rounded-lg border border-gray-200 p-1">
            <Button variant="ghost" size="sm" onClick={() => handleDateChange(subDays(start, 7), subDays(end, 7))}>
                <ChevronLeft className="w-4 h-4" />
            </Button>
            <span className="text-sm font-medium px-2 whitespace-nowrap">
                {format(start, 'dd/MM')} - {format(end, 'dd/MM')}
            </span>
            <Button variant="ghost" size="sm" onClick={() => handleDateChange(addDays(start, 7), addDays(end, 7))}>
                <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto">
          <Select 
            value={searchParams.get('location') || 'all'} 
            onValueChange={(val) => handleFilterChange('location', val)}
          >
            <SelectTrigger className="w-[150px]">
              <MapPin className="w-4 h-4 mr-2 text-gray-400" />
              <SelectValue placeholder="Location" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Locations</SelectItem>
              {locationsList.map(loc => (
                  <SelectItem key={loc.id} value={loc.id}>{loc.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select 
            value={searchParams.get('status') || 'all'} 
            onValueChange={(val) => handleFilterChange('status', val)}
          >
            <SelectTrigger className="w-[150px]">
              <Filter className="w-4 h-4 mr-2 text-gray-400" />
              <SelectValue placeholder="Status" />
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

          <div className="flex items-center border rounded-md bg-gray-50">
            <Button
              variant="ghost"
              size="icon"
              className={cn("h-9 w-9", viewMode === 'table' && "bg-white shadow-sm")}
              onClick={() => handleViewModeChange('table')}
            >
              <ListIcon className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className={cn("h-9 w-9", viewMode === 'grid' && "bg-white shadow-sm")}
              onClick={() => handleViewModeChange('grid')}
            >
              <LayoutGrid className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className={cn("h-9 w-9", viewMode === 'kanban' && "bg-white shadow-sm")}
              onClick={() => handleViewModeChange('kanban')}
              title="Kanban View"
            >
              <KanbanIcon className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className={cn("h-9 w-9", viewMode === 'staff' && "bg-white shadow-sm")}
              onClick={() => handleViewModeChange('staff')}
              title="Staff View"
            >
              <Users className="h-4 w-4" />
            </Button>
          </div>
          
          <Button 
            className="bg-ivy-primary hover:bg-ivy-primary/90 text-white"
            onClick={() => router.push('/admin/collections/bookings/create')}
          >
            <Plus className="w-4 h-4 mr-2" />
            Create Booking
          </Button>
        </div>
      </div>

      {/* Content */}
      {viewMode === 'staff' ? (
        <BookingStaffView 
            bookings={data}
            staffList={staffList}
            onSelectBooking={setSelectedBooking}
        />
      ) : viewMode === 'kanban' ? (
        <BookingKanban 
            bookings={data} 
            onStatusChange={(id, status) => {
                setSelectedBooking(data.find(b => b.id === id) || null);
                handleStatusUpdate(status);
            }}
            onSelectBooking={setSelectedBooking}
        />
      ) : viewMode === 'table' ? (
        <div className="bg-white rounded-lg border shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 text-gray-500 font-medium border-b">
                <tr>
                  <th className="p-4 w-[40px]">
                    <Checkbox 
                      checked={selectedIds.length === data.length && data.length > 0}
                      onCheckedChange={toggleSelectAll}
                    />
                  </th>
                  <th className="p-4">ID</th>
                  <th className="p-4">Date & Time</th>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Service</th>
                  <th className="p-4">Location</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {data.length === 0 ? (
                   <tr><td colSpan={8} className="p-8 text-center text-gray-500">No bookings found.</td></tr>
                ) : (
                  data.map(booking => (
                    <tr key={booking.id} className="hover:bg-gray-50 transition-colors cursor-pointer" onClick={() => setSelectedBooking(booking)}>
                      <td className="p-4" onClick={(e) => e.stopPropagation()}>
                        <Checkbox 
                          checked={selectedIds.includes(booking.id)}
                          onCheckedChange={() => toggleSelectOne(booking.id)}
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
                        <div className="font-medium">
                            {Array.isArray(booking.service) ? (
                                <ul className="list-disc list-inside text-xs">
                                    {booking.service.map((s: any, i: number) => (
                                        <li key={i}>{getLocalizedName(s)}</li>
                                    ))}
                                </ul>
                            ) : (
                                getLocalizedName(booking.service) || 'Service'
                            )}
                        </div>
                        <div className="text-xs text-gray-500">
                            {Array.isArray(booking.service) 
                                ? booking.service.reduce((acc: number, s: any) => acc + (s.duration || 0), 0) 
                                : booking.service?.duration} min
                        </div>
                      </td>
                      <td className="p-4">
                        {booking.location ? (
                            <div className="flex items-center gap-1 text-gray-600 text-sm">
                                {booking.location.type === 'virtual' ? <Video className="w-3 h-3 text-blue-500" /> : <MapPin className="w-3 h-3" />}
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
                                onStatusChange={() => router.refresh()}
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
                                className="text-blue-600 border-blue-200 hover:bg-blue-50 h-8 w-8 p-0"
                              >
                                <Send className="w-4 h-4" />
                              </Button>
                            )}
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
                                    setQuickSignBooking(booking);
                                }}
                            />
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8">
                                  <MoreHorizontal className="w-4 h-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={(e) => { e.stopPropagation(); setSelectedBooking(booking); }}>
                                  Quick Edit
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={(e) => { e.stopPropagation(); window.open(`/admin/collections/bookings/${booking.id}`, '_blank'); }}>
                                  Full Edit (CMS)
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={(e) => { e.stopPropagation(); window.open(`/webapp/pos?bookingId=${booking.id}`, '_blank'); }}>
                                  Go to POS
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {data.map(booking => (
            <div 
              key={booking.id} 
              className="bg-white p-4 rounded-lg border shadow-sm hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => setSelectedBooking(booking)}
            >
              <div className="flex justify-between items-start mb-3">
                <div className="flex flex-col">
                  <span className="font-mono text-xs text-gray-500">#{booking.id.slice(-6).toUpperCase()}</span>
                  <span className="font-bold text-lg">{format(parseISO(booking.startTime), 'HH:mm')}</span>
                  <span className="text-xs text-gray-500">{format(parseISO(booking.startTime), 'dd/MM/yyyy')}</span>
                </div>
                <BookingStatusSelector 
                    bookingId={booking.id}
                    currentStatus={booking.status as any}
                    onStatusChange={() => router.refresh()}
                />
              </div>
              
              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
                    <span className="font-bold text-xs text-gray-600">
                      {getLocalizedName(booking.customer)?.charAt(0) || 'G'}
                    </span>
                  </div>
                  <div>
                    <div className="font-medium text-sm">{getLocalizedName(booking.customer) || 'Guest'}</div>
                    <div className="text-xs text-gray-500">{booking.customer?.phone}</div>
                  </div>
                </div>
                
                <div className="p-2 bg-gray-50 rounded text-sm">
                  <div className="font-medium">
                      {Array.isArray(booking.service) ? (
                          <span className="text-xs">
                              {booking.service.map((s: any) => getLocalizedName(s)).join(', ')}
                          </span>
                      ) : (
                          getLocalizedName(booking.service) || 'Service'
                      )}
                  </div>
                  <div className="text-xs text-gray-500">
                      {Array.isArray(booking.service) 
                          ? booking.service.reduce((acc: number, s: any) => acc + (s.duration || 0), 0) 
                          : booking.service?.duration} min
                  </div>
                </div>
              </div>

              <div className="flex justify-between items-center pt-2 border-t">
                 <div className="text-xs text-gray-500 flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {booking.location?.name || 'Location'}
                 </div>
                 <Button variant="ghost" size="sm" className="text-xs">Details</Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {(viewMode === 'table' || viewMode === 'grid') && (
        <Pagination totalPages={totalPages} currentPage={currentPage} />
      )}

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

      {/* Quick Sign Modal */}
      <Dialog open={!!quickSignBooking} onOpenChange={(open) => !open && setQuickSignBooking(null)}>
        <DialogContent className="sm:max-w-[800px] bg-white h-[80vh] flex flex-col">
          <DialogHeader>
            <DialogTitle className="font-playfair text-xl">Consent Forms</DialogTitle>
            <DialogDescription>
              {quickSignBooking?.customer?.name || 'Guest'} - #{quickSignBooking?.id.slice(-6).toUpperCase()}
            </DialogDescription>
          </DialogHeader>
          
          <div className="flex-1 overflow-y-auto p-4">
             {quickSignBooking && (
                <ConsentFlow 
                    bookingId={quickSignBooking.id} 
                    customer={quickSignBooking.customer} 
                />
             )}
          </div>

          <div className="flex justify-end pt-4 border-t mt-2">
            <Button variant="outline" onClick={() => setQuickSignBooking(null)}>Close</Button>
          </div>
        </DialogContent>
      </Dialog>

      <CheckInModal 
        isOpen={checkInModalOpen} 
        onClose={() => setCheckInModalOpen(false)} 
        bookingId={checkInBooking?.id || ''}
        onCheckIn={handleConfirmCheckIn}
      />
    </div>
  );
}

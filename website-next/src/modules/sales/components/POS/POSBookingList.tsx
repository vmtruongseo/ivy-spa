'use client';

import React from 'react';
import useSWR, { useSWRConfig } from 'swr';
import { format, startOfDay, endOfDay } from 'date-fns';
import { Calendar, Clock, User, CheckCircle, ArrowRight, LayoutGrid, List, Filter, MapPin, FileText, RefreshCw, Kanban, MoreHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import BookingStatusSelector from './BookingStatusSelector';
import CheckInModal from '@/modules/service-ops/components/Dashboard/CheckInModal';
import BookingJourneyTracker from './BookingJourneyTracker';
import DateRangeFilter from './DateRangeFilter';
import ConsentStatusButton from './ConsentStatusButton';
import BookingKanban from '@/app/(webapp)/webapp/(general)/bookings/_components/BookingKanban';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

interface Staff {
    id: string;
    name: string;
    role?: string;
}

interface Location {
    id: string;
    name: string;
}

interface Booking {
    id: string;
    bookingId: string;
    customer: {
        name: string;
        phone: string;
        email?: string;
        user?: any;
    };
    startTime: string;
    endTime: string;
    status: 'pending' | 'confirmed' | 'checked-in' | 'in-service' | 'completed' | 'cancelled' | 'no-show';
    notes?: string;
    service: {
        id: string;
        name: string;
        price: number;
        duration: number;
    } | {
        id: string;
        name: string;
        price: number;
        duration: number;
    }[];
    location?: Location | string;
    staff?: Staff | string;
    statusHistory?: {
        status: string;
        timestamp: string;
        updatedBy?: any;
        notes?: string;
    }[];
    preTreatmentSent?: boolean;
    aftercareSent?: boolean;
    reviewSent?: boolean;
}

interface POSBookingListProps {
    onCheckIn: (booking: Booking) => void;
    searchQuery?: string;
}

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export default function POSBookingList({ onCheckIn, searchQuery }: POSBookingListProps) {
    const { mutate: globalMutate } = useSWRConfig();
    // State for date filter
    const [dateRange, setDateRange] = React.useState<{ start: Date; end: Date }>({
        start: startOfDay(new Date()),
        end: endOfDay(new Date())
    });
    const [statusFilter, setStatusFilter] = React.useState<string>('all');
    const [viewMode, setViewMode] = React.useState<'list' | 'calendar' | 'kanban'>('list');
    const [shiftFilter, setShiftFilter] = React.useState<'all' | 'morning' | 'afternoon' | 'evening'>('all');
    const [staffFilter, setStaffFilter] = React.useState<string>('all');
    const [locationFilter, setLocationFilter] = React.useState<string>('all');
    
    const [checkInModalOpen, setCheckInModalOpen] = React.useState(false);
    const [selectedBooking, setSelectedBooking] = React.useState<Booking | null>(null);
    const [showJourneyTracker, setShowJourneyTracker] = React.useState(true);

    React.useEffect(() => {
        const fetchConfig = async () => {
            try {
                const res = await fetch('/api/globals/module-config');
                const data = await res.json();
                if (data && typeof data.enableJourneyTracker !== 'undefined') {
                    setShowJourneyTracker(data.enableJourneyTracker);
                }
            } catch (error) {
                console.error("Failed to fetch module config", error);
            }
        };
        fetchConfig();
    }, []);

    const handleSendInstructions = async (booking: Booking, type: 'pre-treatment' | 'after-care' | 'review') => {
        try {
            toast.loading(`Sending ${type}...`);
            const res = await fetch(`/api/bookings/${booking.id}/send-instructions`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ type })
            });
            
            const data = await res.json();
            toast.dismiss();
            
            if (!res.ok) throw new Error(data.error || 'Failed to send');
            
            if (data.queued) {
                toast.success(`Queued ${type} for customer`);
                mutate(); // Refresh to update button state
            } else {
                toast.info('Request processed');
            }
        } catch (error) {
            toast.dismiss();
            toast.error('Failed to send');
            console.error(error);
        }
    };

    const handleStatusUpdate = async (id: string, status: string) => {
        try {
            const res = await fetch(`/api/bookings/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status }),
            });
            if (res.ok) {
                mutate();
                toast.success('Status updated');
            } else {
                throw new Error('Failed to update status');
            }
        } catch (error) {
            toast.error('Failed to update status');
        }
    };

    const { data: bookingsData, error, isLoading, mutate } = useSWR<Booking[]>(
        `/api/bookings?start=${dateRange.start.toISOString()}&end=${dateRange.end.toISOString()}`,
        fetcher,
        {
            refreshInterval: 30000, // Auto-refresh every 30 seconds
            revalidateOnFocus: false, // Disable revalidate on focus to reduce API calls
        }
    );

    const { data: staffData } = useSWR<any>('/api/staff?limit=100', fetcher);
    const staffList: Staff[] = (staffData?.docs || (Array.isArray(staffData) ? staffData : []) || []).filter((s: any) => s && s.id);

    const { data: locationsData } = useSWR<any>('/api/locations?limit=100', fetcher);
    const locationsList: Location[] = (locationsData?.docs || (Array.isArray(locationsData) ? locationsData : []) || []).filter((l: any) => l && l.id);

    const bookings = Array.isArray(bookingsData) ? bookingsData : [];

    // Calculate status counts
    const statusCounts = React.useMemo(() => {
        const counts: Record<string, number> = {
            all: bookings.length,
            pending: 0,
            confirmed: 0,
            'checked-in': 0,
            'in-service': 0,
            completed: 0,
            cancelled: 0,
            'no-show': 0
        };
        
        bookings.forEach(b => {
            if (counts[b.status] !== undefined) {
                counts[b.status]++;
            }
        });
        
        return counts;
    }, [bookings]);

    // Filter Logic
    const filteredBookings = React.useMemo(() => {
        let result = bookings.filter(b => b && b.id && typeof b.id === 'string');

        // Filter by Search Query
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            result = result.filter(b => 
                (b.customer?.name?.toLowerCase() || '').includes(query) ||
                (b.customer?.phone || '').includes(query) ||
                (b.bookingId?.toLowerCase() || '').includes(query)
            );
        }

        // Filter by Status
        if (statusFilter !== 'all') {
            result = result.filter(b => b.status === statusFilter);
        }

        // Filter by Staff
        if (staffFilter !== 'all') {
            result = result.filter(b => {
                const sId = typeof b.staff === 'string' ? b.staff : b.staff?.id;
                return sId === staffFilter;
            });
        }

        // Filter by Location
        if (locationFilter !== 'all') {
            result = result.filter(b => {
                const lId = typeof b.location === 'string' ? b.location : b.location?.id;
                return lId === locationFilter;
            });
        }

        // Filter by Shift
        if (shiftFilter !== 'all') {
            result = result.filter(b => {
                const hour = new Date(b.startTime).getHours();
                if (shiftFilter === 'morning') return hour >= 8 && hour < 12;
                if (shiftFilter === 'afternoon') return hour >= 12 && hour < 17;
                if (shiftFilter === 'evening') return hour >= 17;
                return true;
            });
        }
        
        return result;
    }, [bookings, statusFilter, staffFilter, locationFilter, shiftFilter]);

    const handleDateFilterChange = (start: Date, end: Date) => {
        setDateRange({ start, end });
    };

    const getServiceName = (service: Booking['service']) => {
        if (Array.isArray(service)) {
            return service.map(s => s.name).join(', ');
        }
        return service?.name || 'Unknown Service';
    };

    const handleCheckInClick = (booking: Booking) => {
        setSelectedBooking(booking);
        setCheckInModalOpen(true);
    };

    const handleConfirmCheckIn = async (staffData: any) => {
        if (!selectedBooking) return;
        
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

            const res = await fetch(`/api/bookings/${selectedBooking.id}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(body),
            });

            if (!res.ok) throw new Error('Failed to update booking status');

            // 2. Trigger parent handler to load into POS
            onCheckIn(selectedBooking);
            
            // 3. Refresh list
            mutate();
            
            toast.success(`Checked in ${selectedBooking.customer.name}`);
        } catch (err) {
            console.error(err);
            toast.error('Failed to check in');
        }
    };

    const handleConfirmClick = async (booking: Booking) => {
        try {
            const res = await fetch(`/api/bookings/${booking.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: 'confirmed' }),
            });
            if (!res.ok) throw new Error('Failed to confirm');
            mutate();
            toast.success(`Confirmed ${booking.customer.name}`);
        } catch (err) {
            toast.error('Failed to confirm');
        }
    };

    // Sort bookings: Confirmed (0) -> Pending (1) -> Checked-in (2) -> Others
    const sortedBookings = [...filteredBookings].sort((a, b) => {
        const statusPriority: Record<string, number> = {
            'confirmed': 0,
            'pending': 1,
            'checked-in': 2,
            'in-service': 3,
            'completed': 4,
            'cancelled': 5,
            'no-show': 5
        };
        return (statusPriority[a.status] || 99) - (statusPriority[b.status] || 99);
    });

    const renderBookingCard = (booking: Booking) => {
        // Calculate Overtime Status
        let isOvertime = false;
        let overtimeMinutes = 0;

        if (booking.status === 'in-service' && booking.statusHistory) {
            const startEntry = booking.statusHistory.find(h => h.status === 'in-service');
            if (startEntry) {
                const startTime = new Date(startEntry.timestamp);
                const duration = Array.isArray(booking.service) 
                    ? booking.service.reduce((acc, s) => acc + s.duration, 0) 
                    : booking.service.duration;
                
                const endTime = new Date(startTime.getTime() + duration * 60000);
                const now = new Date();
                const diff = Math.ceil((now.getTime() - endTime.getTime()) / 60000);
                
                if (diff > 0) {
                    isOvertime = true;
                    overtimeMinutes = diff;
                }
            }
        }

        return (
        <div 
            key={booking.id}
            className={cn(
                "bg-white rounded-xl border p-4 transition-all hover:shadow-md cursor-pointer group relative overflow-hidden",
                booking.status === 'checked-in' ? "border-green-200 bg-green-50/30" : "border-gray-100",
                isOvertime && "border-red-500 bg-red-50/30"
            )}
        >
            {isOvertime && (
                <div className="absolute top-0 right-0 bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-bl-lg z-10 animate-pulse">
                    OVERTIME: +{overtimeMinutes}m
                </div>
            )}

            <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-500">
                        <User className="w-5 h-5" />
                    </div>
                    <div>
                        <h4 className="font-medium text-gray-900 truncate max-w-[150px]">{booking.customer.name}</h4>
                        <p className="text-xs text-gray-500">{booking.customer.phone}</p>
                    </div>
                </div>
                <BookingStatusSelector 
                    bookingId={booking.id}
                    currentStatus={booking.status}
                    onStatusChange={() => mutate()}
                />
                <div className="ml-2 flex items-center gap-1">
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
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0 rounded-full" onClick={(e) => e.stopPropagation()}>
                                <span className="sr-only">Open menu</span>
                                <MoreHorizontal className="h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuItem onClick={(e) => { e.stopPropagation(); window.open(`/admin/collections/bookings/${booking.id}`, '_blank'); }} className="cursor-pointer">
                                <FileText className="mr-2 h-4 w-4" />
                                Full Edit (CMS)
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>

            <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Clock className="w-4 h-4 text-[#0ABAB5]" />
                    <span>{format(new Date(booking.startTime), 'MMM d, HH:mm')}</span>
                    <span className="text-gray-300">|</span>
                    <span className="truncate max-w-[180px]">{getServiceName(booking.service)}</span>
                </div>
                {booking.location && (
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                        <MapPin className="w-3 h-3" />
                        <span>{typeof booking.location === 'string' ? 'Location' : booking.location.name}</span>
                    </div>
                )}
                {booking.staff && (
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                        <User className="w-3 h-3" />
                        <span>Assigned: {typeof booking.staff === 'string' ? 'Staff' : booking.staff.name}</span>
                    </div>
                )}
            </div>

            {showJourneyTracker && (
                <BookingJourneyTracker status={booking.status} statusHistory={booking.statusHistory} className="mb-4" />
            )}

            <div className="flex gap-2">
                {booking.status === 'pending' && (
                    <Button 
                        size="sm" 
                        className="flex-1 bg-[#0ABAB5] hover:bg-[#099995] text-white"
                        onClick={(e) => {
                            e.stopPropagation();
                            handleConfirmClick(booking);
                        }}
                    >
                        Confirm
                    </Button>
                )}
                {booking.status === 'confirmed' && (
                    <>
                        <Button 
                            size="sm" 
                            variant="outline"
                            className={cn(
                                "flex-1 border-blue-200 text-blue-600 hover:bg-blue-50",
                                booking.preTreatmentSent && "opacity-50 cursor-not-allowed bg-blue-50"
                            )}
                            onClick={(e) => {
                                e.stopPropagation();
                                if (!booking.preTreatmentSent) handleSendInstructions(booking, 'pre-treatment');
                            }}
                            disabled={booking.preTreatmentSent}
                            title="Send Pre-Treatment Instructions"
                        >
                            {booking.preTreatmentSent ? 'Auto Sent' : 'Pre-T'}
                        </Button>
                        <Button 
                            size="sm" 
                            className="flex-1 bg-[#0ABAB5] hover:bg-[#099995] text-white"
                            onClick={(e) => {
                                e.stopPropagation();
                                handleCheckInClick(booking);
                            }}
                        >
                            Check-in
                        </Button>
                    </>
                )}
                {booking.status === 'completed' && (
                    <>
                        <Button 
                            size="sm" 
                            variant="outline"
                            className={cn(
                                "flex-1 border-purple-200 text-purple-600 hover:bg-purple-50",
                                booking.aftercareSent && "opacity-50 cursor-not-allowed bg-purple-50"
                            )}
                            onClick={(e) => {
                                e.stopPropagation();
                                if (!booking.aftercareSent) handleSendInstructions(booking, 'after-care');
                            }}
                            disabled={booking.aftercareSent}
                        >
                            {booking.aftercareSent ? 'Auto Sent' : 'Aftercare'}
                        </Button>
                        <Button 
                            size="sm" 
                            variant="outline"
                            className={cn(
                                "flex-1 border-yellow-200 text-yellow-600 hover:bg-yellow-50",
                                booking.reviewSent && "opacity-50 cursor-not-allowed bg-yellow-50"
                            )}
                            onClick={(e) => {
                                e.stopPropagation();
                                if (!booking.reviewSent) handleSendInstructions(booking, 'review');
                            }}
                            disabled={booking.reviewSent}
                        >
                            {booking.reviewSent ? 'Review Sent' : 'Req Review'}
                        </Button>
                    </>
                )}
                {booking.status === 'checked-in' && (
                    <Button 
                        size="sm" 
                        variant="outline"
                        className="flex-1 border-[#0ABAB5] text-[#0ABAB5] hover:bg-[#0ABAB5] hover:text-white"
                        onClick={() => onCheckIn(booking)}
                    >
                        View Order
                    </Button>
                )}
            </div>
        </div>
    );

    };

    // Service Duration Monitoring
    React.useEffect(() => {
        if (!bookingsData) return;

        const checkServiceDuration = () => {
            const now = new Date();
            const inServiceBookings = bookingsData.filter(b => b.status === 'in-service');

            inServiceBookings.forEach(booking => {
                // Find "in-service" timestamp from history
                const startEntry = booking.statusHistory?.find(h => h.status === 'in-service');
                if (!startEntry) return;

                const startTime = new Date(startEntry.timestamp);
                const duration = Array.isArray(booking.service) 
                    ? booking.service.reduce((acc, s) => acc + s.duration, 0) 
                    : booking.service.duration;
                
                const endTime = new Date(startTime.getTime() + duration * 60000);
                const remainingMinutes = Math.ceil((endTime.getTime() - now.getTime()) / 60000);

                // Warning Alert (5 mins left)
                if (remainingMinutes === 5) {
                    toast.warning(`Service for ${booking.customer.name} ends in 5 minutes!`, {
                        id: `warning-${booking.id}`, // Prevent duplicates
                        duration: 10000,
                    });
                }

                // Overtime Alert
                if (remainingMinutes < 0) {
                    toast.error(`Service for ${booking.customer.name} is OVERTIME by ${Math.abs(remainingMinutes)} mins!`, {
                        id: `overtime-${booking.id}`,
                        duration: 5000,
                    });
                }
            });
        };

        const interval = setInterval(checkServiceDuration, 60000); // Check every minute
        return () => clearInterval(interval);
    }, [bookingsData]);

    return (
        <div className="h-full flex flex-col bg-gray-50/50">
            <CheckInModal 
                isOpen={checkInModalOpen}
                onClose={() => {
                    setCheckInModalOpen(false);
                    if (selectedBooking?.id) {
                        // Revalidate signed consents for this booking
                        globalMutate(`/api/signed-consents?bookingId=${selectedBooking.id}`);
                    }
                }}
                bookingId={selectedBooking?.id || ''}
                onCheckIn={handleConfirmCheckIn}
            />

            <div className="p-4 border-b border-gray-100 flex flex-col gap-3 bg-white sticky top-0 z-10">
                <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold flex items-center gap-2">
                        <Calendar className="w-5 h-5 text-[#0ABAB5]" />
                        Bookings
                    </h2>
                    <div className="flex items-center gap-2">
                        <div className="flex bg-gray-100 p-1 rounded-lg">
                            <button
                                onClick={() => setViewMode('list')}
                                className={cn(
                                    "p-1.5 rounded-md transition-all",
                                    viewMode === 'list' ? "bg-white shadow-sm text-[#0ABAB5]" : "text-gray-500 hover:text-gray-700"
                                )}
                                title="List View"
                            >
                                <List className="w-4 h-4" />
                            </button>
                            <button
                                onClick={() => setViewMode('calendar')}
                                className={cn(
                                    "p-1.5 rounded-md transition-all",
                                    viewMode === 'calendar' ? "bg-white shadow-sm text-[#0ABAB5]" : "text-gray-500 hover:text-gray-700"
                                )}
                                title="Staff View"
                            >
                                <LayoutGrid className="w-4 h-4" />
                            </button>
                            <button
                                onClick={() => setViewMode('kanban')}
                                className={cn(
                                    "p-1.5 rounded-md transition-all",
                                    viewMode === 'kanban' ? "bg-white shadow-sm text-[#0ABAB5]" : "text-gray-500 hover:text-gray-700"
                                )}
                                title="Kanban View"
                            >
                                <Kanban className="w-4 h-4" />
                            </button>
                        </div>
                        <div className="relative flex-1 md:w-64">
                            <DateRangeFilter onFilterChange={handleDateFilterChange} />
                        </div>
                        <Button 
                            variant="outline" 
                            size="icon" 
                            onClick={() => mutate()} 
                            disabled={isLoading}
                            className={cn("shrink-0", isLoading && "animate-spin")}
                            title="Refresh Bookings"
                        >
                            <RefreshCw className="w-4 h-4" />
                        </Button>
                    </div>
                </div>

                {/* Filters Row */}
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                    <Select value={locationFilter} onValueChange={setLocationFilter}>
                        <SelectTrigger className="w-[150px] h-8 text-xs bg-gray-50 border-gray-200">
                            <MapPin className="w-3 h-3 mr-2 text-gray-500" />
                            <SelectValue placeholder="All Locations" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Locations</SelectItem>
                            {locationsList.map(loc => (
                                <SelectItem key={loc.id} value={loc.id}>{loc.name}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    <Select value={shiftFilter} onValueChange={(val: any) => setShiftFilter(val)}>
                        <SelectTrigger className="w-[120px] h-8 text-xs bg-gray-50 border-gray-200">
                            <Clock className="w-3 h-3 mr-2 text-gray-500" />
                            <SelectValue placeholder="Shift" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Shifts</SelectItem>
                            <SelectItem value="morning">Morning (8-12)</SelectItem>
                            <SelectItem value="afternoon">Afternoon (12-17)</SelectItem>
                            <SelectItem value="evening">Evening (17-22)</SelectItem>
                        </SelectContent>
                    </Select>

                    <Select value={staffFilter} onValueChange={setStaffFilter}>
                        <SelectTrigger className="w-[150px] h-8 text-xs bg-gray-50 border-gray-200">
                            <User className="w-3 h-3 mr-2 text-gray-500" />
                            <SelectValue placeholder="All Staff" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Staff</SelectItem>
                            {staffList.map(staff => (
                                <SelectItem key={staff.id} value={staff.id}>{staff.name}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    <div className="h-6 w-px bg-gray-200 mx-1" />

                    {/* Status Filter Tabs */}
                    <div className="flex p-1 bg-gray-100 rounded-lg overflow-x-auto flex-1">
                        {['all', 'pending', 'confirmed', 'checked-in', 'completed', 'cancelled'].map((status) => (
                            <button
                                key={status}
                                className={cn(
                                    "flex-1 py-1 px-2 text-xs font-medium rounded-md transition-all capitalize whitespace-nowrap flex items-center justify-center gap-1.5",
                                    statusFilter === status ? "bg-white shadow-sm text-gray-900" : "text-gray-500 hover:text-gray-700"
                                )}
                                onClick={() => setStatusFilter(status)}
                            >
                                <span>{status.replace('-', ' ')}</span>
                                <span className={cn(
                                    "text-[10px] px-1.5 py-0.5 rounded-full min-w-[20px] text-center",
                                    statusFilter === status ? "bg-gray-100 text-gray-600" : "bg-gray-200/50 text-gray-500"
                                )}>
                                    {statusCounts[status] || 0}
                                </span>
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 bg-gray-50/50">
                {isLoading ? (
                    <div className="p-8 text-center text-gray-500">Loading bookings...</div>
                ) : filteredBookings.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-64 text-gray-500">
                        <Calendar className="w-12 h-12 mb-4 opacity-20" />
                        <p>No bookings found for this period.</p>
                    </div>
                ) : viewMode === 'kanban' ? (
                    <BookingKanban 
                        bookings={filteredBookings} 
                        onStatusChange={handleStatusUpdate}
                        onSelectBooking={(booking) => {
                            // For POS, we might want to show check-in modal if status is pending/confirmed
                            if (booking.status === 'confirmed' || booking.status === 'pending') {
                                handleCheckInClick(booking as any);
                            } else {
                                // Or just log for now, or show details if we had a details modal
                                console.log('Selected booking:', booking);
                            }
                        }}
                    />
                ) : viewMode === 'list' ? (
                    <div className="space-y-3">
                        {sortedBookings.map(renderBookingCard)}
                    </div>
                ) : (
                    <div className="flex gap-4 overflow-x-auto pb-4 h-full">
                        {/* Unassigned Column */}
                        {filteredBookings.filter(b => !b.staff).length > 0 && (
                            <div className="w-[85vw] md:w-[45vw] lg:w-[32vw] flex-shrink-0 bg-gray-100/50 rounded-xl p-3 flex flex-col h-full">
                                <div className="flex items-center gap-2 mb-3 pb-2 border-b border-gray-200">
                                    <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
                                        <User className="w-4 h-4 text-gray-500" />
                                    </div>
                                    <span className="font-medium text-gray-700">Unassigned</span>
                                    <Badge variant="secondary" className="ml-auto">{filteredBookings.filter(b => !b.staff).length}</Badge>
                                </div>
                                <div className="space-y-3 overflow-y-auto flex-1 pr-1">
                                    {filteredBookings.filter(b => !b.staff).map(renderBookingCard)}
                                </div>
                            </div>
                        )}

                        {/* Staff Columns */}
                        {staffList.filter(s => staffFilter === 'all' || s.id === staffFilter).map(staff => {
                            const staffBookings = filteredBookings.filter(b => {
                                const sId = typeof b.staff === 'string' ? b.staff : b.staff?.id;
                                return sId === staff.id;
                            });
                            
                            if (staffBookings.length === 0 && staffFilter === 'all') return null;

                            return (
                                <div key={staff.id} className="w-[85vw] md:w-[45vw] lg:w-[32vw] flex-shrink-0 bg-white rounded-xl border border-gray-200 p-3 flex flex-col h-full shadow-sm">
                                    <div className="flex items-center gap-2 mb-3 pb-2 border-b border-gray-100">
                                        <div className="w-8 h-8 rounded-full bg-[#0ABAB5]/10 flex items-center justify-center">
                                            <User className="w-4 h-4 text-[#0ABAB5]" />
                                        </div>
                                        <span className="font-medium text-gray-900">{staff.name}</span>
                                        <Badge variant="outline" className="ml-auto border-[#0ABAB5] text-[#0ABAB5]">{staffBookings.length}</Badge>
                                    </div>
                                    <div className="space-y-3 overflow-y-auto flex-1 pr-1">
                                        {staffBookings.map(renderBookingCard)}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}

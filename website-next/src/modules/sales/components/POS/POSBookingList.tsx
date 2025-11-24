'use client';

import React from 'react';
import useSWR from 'swr';
import { format } from 'date-fns';
import { Calendar, Clock, User, CheckCircle, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import BookingStatusSelector from './BookingStatusSelector';
import CheckInModal from './CheckInModal';
import BookingJourneyTracker from './BookingJourneyTracker';

interface Booking {
    id: string;
    bookingId: string;
    customer: {
        name: string;
        phone: string;
        email?: string;
    };
    startTime: string;
    status: 'pending' | 'confirmed' | 'checked-in' | 'in-service' | 'completed' | 'cancelled' | 'no-show';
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
    location?: string;
}

interface POSBookingListProps {
    onCheckIn: (booking: Booking) => void;
}

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export default function POSBookingList({ onCheckIn }: POSBookingListProps) {
    // State for date filter
    const [selectedDate, setSelectedDate] = React.useState<Date>(new Date());
    const [checkInModalOpen, setCheckInModalOpen] = React.useState(false);
    const [selectedBooking, setSelectedBooking] = React.useState<Booking | null>(null);

    // Calculate start/end for selected date
    const start = new Date(selectedDate);
    start.setHours(0, 0, 0, 0);
    const end = new Date(selectedDate);
    end.setHours(23, 59, 59, 999);

    const { data: bookingsData, error, isLoading, mutate } = useSWR<Booking[]>(
        `/api/bookings?start=${start.toISOString()}&end=${end.toISOString()}`,
        fetcher
    );

    const bookings = bookingsData || [];

    const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.value) {
            setSelectedDate(new Date(e.target.value));
        }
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

    const handleConfirmCheckIn = async (bookingId: string, staffId?: string) => {
        if (!selectedBooking) return;
        
        try {
            // 1. Call API to update status to 'checked-in'
            const body: any = { status: 'checked-in' };
            if (staffId) {
                body.staff = staffId;
            }

            const res = await fetch(`/api/bookings/${bookingId}`, {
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
    const sortedBookings = [...bookings].sort((a, b) => {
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

    return (
        <div className="h-full flex flex-col">
            <CheckInModal 
                isOpen={checkInModalOpen}
                onClose={() => setCheckInModalOpen(false)}
                booking={selectedBooking}
                onConfirmCheckIn={handleConfirmCheckIn}
            />
            <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-white sticky top-0 z-10">
                <h2 className="text-lg font-semibold flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-[#0ABAB5]" />
                    Bookings
                </h2>
                <div className="flex items-center gap-2">
                    <input 
                        type="date" 
                        className="border border-gray-200 rounded-md px-2 py-1 text-sm focus:outline-none focus:border-[#0ABAB5]"
                        value={format(selectedDate, 'yyyy-MM-dd')}
                        onChange={handleDateChange}
                    />
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {isLoading ? (
                    <div className="p-8 text-center text-gray-500">Loading bookings...</div>
                ) : bookings.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-64 text-gray-500">
                        <Calendar className="w-12 h-12 mb-4 opacity-20" />
                        <p>No bookings found for this date.</p>
                    </div>
                ) : (
                    sortedBookings.map((booking) => (
                        <div 
                            key={booking.id}
                            className={cn(
                                "bg-white rounded-xl border p-4 transition-all hover:shadow-md cursor-pointer group",
                                booking.status === 'checked-in' ? "border-green-200 bg-green-50/30" : "border-gray-100"
                            )}
                        >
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
                            </div>

                            <div className="space-y-2 mb-4">
                                <div className="flex items-center gap-2 text-sm text-gray-600">
                                    <Clock className="w-4 h-4 text-[#0ABAB5]" />
                                    <span>{format(new Date(booking.startTime), 'HH:mm')}</span>
                                    <span className="text-gray-300">|</span>
                                    <span className="truncate max-w-[180px]">{getServiceName(booking.service)}</span>
                                </div>
                            </div>

                            <BookingJourneyTracker status={booking.status} className="mb-4" />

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
                    ))
                )}
            </div>
        </div>
    );
}

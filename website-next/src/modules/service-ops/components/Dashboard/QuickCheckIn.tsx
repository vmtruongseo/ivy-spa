'use client';

import React, { useState } from 'react';
import { Search, QrCode, User, Phone, Mail, ArrowRight, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';

interface Customer {
    id: string;
    name: string;
    phone: string;
    email?: string;
    bookings?: any[];
}

export default function QuickCheckIn() {
    const [query, setQuery] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [result, setResult] = useState<Customer | null>(null);
    const router = useRouter();

    const handleSearch = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        if (!query.trim()) return;

        setIsLoading(true);
        setResult(null);

        try {
            // Search for customer or booking
            // This is a mock implementation. In real app, call API.
            // We'll simulate finding a customer or booking.
            
            // For now, let's try to find a booking by ID if it looks like one, or search customer
            const res = await fetch(`/api/bookings?search=${query}`);
            const data = await res.json();
            
            if (data && data.length > 0) {
                // Found bookings, let's take the first one's customer
                const booking = data[0];
                setResult({
                    id: booking.customer.id || 'cust_123',
                    name: booking.customer.name,
                    phone: booking.customer.phone,
                    email: booking.customer.email,
                    bookings: data
                });
            } else {
                toast.error('No customer or booking found');
            }
        } catch (error) {
            console.error(error);
            toast.error('Search failed');
        } finally {
            setIsLoading(false);
        }
    };

    const handleCheckIn = async (bookingId: string) => {
        try {
            const res = await fetch(`/api/bookings/${bookingId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: 'checked-in' }),
            });

            if (!res.ok) throw new Error('Failed');

            toast.success('Checked in successfully');
            // Redirect to POS with this booking?
            // For now, just refresh or show success
            router.refresh();
            
            // Update local state to reflect change
            if (result && result.bookings) {
                setResult({
                    ...result,
                    bookings: result.bookings.map(b => b.id === bookingId ? { ...b, status: 'checked-in' } : b)
                });
            }
        } catch (error) {
            toast.error('Check-in failed');
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'confirmed': return 'text-[#1E4620] bg-[#E6F4EA] border-[#CEEAD6]';
            case 'pending': return 'text-[#880E4F] bg-[#FCE4EC] border-[#F8BBD0]'; // Pink
            case 'checked-in': return 'text-[#F57F17] bg-[#FFFDE7] border-[#FFF9C4]'; // Yellow
            case 'in-service':
            case 'processing': return 'text-[#0D47A1] bg-[#E3F2FD] border-[#BBDEFB]';
            case 'completed': return 'text-[#006064] bg-[#E0F7FA] border-[#B2EBF2]'; // Tiffany
            case 'cancelled': return 'text-[#B71C1C] bg-[#FFEBEE] border-[#FFCDD2]';
            case 'no-show': return 'text-white bg-gray-800 border-gray-900';
            default: return 'text-gray-800 bg-gray-100 border-gray-200';
        }
    };

    return (
        <div className="max-w-2xl mx-auto p-6 space-y-8">
            <div className="text-center space-y-2">
                <h1 className="text-3xl font-playfair font-bold text-[#2B2C28]">Quick Check-in</h1>
                <p className="text-gray-500">Search by Phone, Email, or Booking Reference</p>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <form onSubmit={handleSearch} className="flex gap-3">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <Input 
                            placeholder="Enter phone number, email or booking ID..." 
                            className="pl-10 h-12 text-lg"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            autoFocus
                        />
                    </div>
                    <Button type="submit" size="lg" className="h-12 px-8 bg-[#0ABAB5] hover:bg-[#099995]" disabled={isLoading}>
                        {isLoading ? 'Searching...' : 'Search'}
                    </Button>
                    <Button type="button" variant="outline" size="lg" className="h-12 w-12 p-0" title="Scan QR Code">
                        <QrCode className="w-6 h-6 text-gray-600" />
                    </Button>
                </form>
            </div>

            {result && (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden animate-in fade-in slide-in-from-bottom-4">
                    <div className="p-6 border-b border-gray-100 bg-gray-50/50 flex items-center gap-4">
                        <div className="w-16 h-16 rounded-full bg-[#0ABAB5]/10 flex items-center justify-center text-[#0ABAB5]">
                            <User className="w-8 h-8" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-gray-900">{result.name}</h2>
                            <div className="flex items-center gap-4 text-sm text-gray-500 mt-1">
                                <span className="flex items-center gap-1"><Phone className="w-4 h-4" /> {result.phone}</span>
                                {result.email && <span className="flex items-center gap-1"><Mail className="w-4 h-4" /> {result.email}</span>}
                            </div>
                        </div>
                    </div>

                    <div className="p-6">
                        <h3 className="font-medium text-gray-900 mb-4">Today's Bookings</h3>
                        <div className="space-y-3">
                            {result.bookings && result.bookings.length > 0 ? (
                                result.bookings.map((booking: any) => (
                                    <div key={booking.id} className="flex items-center justify-between p-4 rounded-xl border border-gray-100 hover:border-[#0ABAB5]/30 transition-colors">
                                        <div className="flex items-center gap-4">
                                            <div className="p-2 bg-gray-100 rounded-lg text-gray-500">
                                                {format(new Date(booking.startTime), 'HH:mm')}
                                            </div>
                                            <div>
                                                <p className="font-medium text-gray-900">{booking.service?.name || 'Service'}</p>
                                                <span className={`text-xs px-2 py-0.5 rounded-full border ${getStatusColor(booking.status)}`}>
                                                    {booking.status}
                                                </span>
                                            </div>
                                        </div>
                                        
                                        {booking.status === 'checked-in' ? (
                                            <Button variant="secondary" disabled className="gap-2">
                                                <CheckCircle className="w-4 h-4" /> Checked In
                                            </Button>
                                        ) : (
                                            <Button 
                                                onClick={() => handleCheckIn(booking.id)}
                                                className="bg-[#0ABAB5] hover:bg-[#099995] text-white gap-2"
                                            >
                                                Check In <ArrowRight className="w-4 h-4" />
                                            </Button>
                                        )}
                                    </div>
                                ))
                            ) : (
                                <p className="text-gray-500 italic">No bookings found for today.</p>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

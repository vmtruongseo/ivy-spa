'use client';

import React, { useEffect } from 'react';
import { format } from 'date-fns';
import { Clock, Play, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { useConsentForms } from '@/hooks/useConsentForms';

interface Booking {
    id: string;
    customer: {
        name: string;
        phone: string;
    };
    service: any;
    startTime: string;
    status: 'checked-in' | 'in-service' | 'completed';
    actualStartTime?: string;
}

interface StaffBookingCardProps {
    booking: Booking;
    onStart: (booking: Booking) => void;
}

export default function StaffBookingCard({ booking, onStart }: StaffBookingCardProps) {
    const { isAllSigned, isLoading, fetchFormsForServices } = useConsentForms(booking.id);

    useEffect(() => {
        if (booking.service) {
            const serviceIds = Array.isArray(booking.service) 
                ? booking.service.map((s: any) => (typeof s === 'string' ? s : s.id)) 
                : [typeof booking.service === 'string' ? booking.service : booking.service.id];
            
            // Filter out undefined/null
            const validIds = serviceIds.filter(Boolean);
            if (validIds.length > 0) {
                fetchFormsForServices(validIds);
            }
        }
    }, [booking.service, fetchFormsForServices]);

    const handleStart = () => {
        if (!isAllSigned) {
            toast.error('Cannot start service: Required consent forms are not signed.', {
                description: 'Please ask the customer to sign the required forms.',
                duration: 5000,
            });
            return;
        }
        onStart(booking);
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'confirmed': return 'text-[#1E4620] bg-[#E6F4EA] border-[#CEEAD6]';
            case 'pending': return 'text-[#880E4F] bg-[#FCE4EC] border-[#F8BBD0]';
            case 'checked-in': return 'text-[#F57F17] bg-[#FFFDE7] border-[#FFF9C4]';
            case 'in-service':
            case 'processing': return 'text-[#0D47A1] bg-[#E3F2FD] border-[#BBDEFB]';
            case 'completed': return 'text-[#006064] bg-[#E0F7FA] border-[#B2EBF2]';
            default: return 'text-gray-800 bg-gray-100 border-gray-200';
        }
    };

    return (
        <div className="bg-white p-4 rounded-lg border shadow-sm flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex-1">
                <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
                    <span className={`px-2 py-0.5 rounded text-xs font-medium border ${getStatusColor(booking.status)}`}>
                        {booking.status.replace('-', ' ')}
                    </span>
                    <span className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {format(new Date(booking.startTime), 'HH:mm')}
                    </span>
                    {!isAllSigned && !isLoading && (
                        <span className="flex items-center gap-1 text-amber-600 bg-amber-50 px-2 py-0.5 rounded text-xs font-medium">
                            <AlertCircle className="w-3 h-3" />
                            Consents Missing
                        </span>
                    )}
                </div>
                <h3 className="text-lg font-bold text-gray-900">{booking.customer.name}</h3>
                <p className="text-gray-600">
                    {typeof booking.service === 'object' ? (booking.service.name?.vi || booking.service.name) : 'Service'}
                </p>
            </div>
            <Button 
                className="bg-ivy-primary hover:bg-ivy-primary/90 text-white gap-2 w-full md:w-auto"
                onClick={handleStart}
                disabled={isLoading}
            >
                <Play className="w-4 h-4" /> Start Service
            </Button>
        </div>
    );
}

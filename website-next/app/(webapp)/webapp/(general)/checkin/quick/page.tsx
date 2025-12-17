'use client';

import React from 'react';
import QuickCheckIn from '@/modules/sales/components/POS/QuickCheckIn';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import useSWR from 'swr';

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export default function QuickCheckInPage() {
    const router = useRouter();
    const { data: moduleConfig } = useSWR('/api/globals/module-config', fetcher);

    const handleCheckIn = (identifier: string, type: 'phone' | 'qr' | 'nfc') => {
        console.log('Check-in:', identifier, type);
        // The QuickCheckIn component handles the API call internally in its handleSubmit?
        // Wait, looking at QuickCheckIn.tsx, it calls onCheckIn when a booking is selected?
        // No, let's re-read QuickCheckIn.tsx logic.
    };

    const handleCheckout = (booking: any) => {
        toast.success(`Proceeding to checkout for ${booking.customer.name}`);
        router.push(`/webapp/pos?bookingId=${booking.id}`);
    };

    const handleCreateWalkIn = (phoneNumber: string) => {
        toast.success(`Creating walk-in for ${phoneNumber}`);
        router.push(`/webapp/pos?phone=${phoneNumber}&mode=walkin`);
    };

    return (
        <div className="h-full">
            <QuickCheckIn 
                onCheckIn={handleCheckIn}
                onCheckout={handleCheckout}
                onCreateWalkIn={handleCreateWalkIn}
                enableNFC={moduleConfig?.enableNFC}
            />
        </div>
    );
}

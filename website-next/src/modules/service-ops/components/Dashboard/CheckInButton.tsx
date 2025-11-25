'use client';

import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useRouter } from 'next/navigation';
import CheckInModal from './CheckInModal';

interface CheckInButtonProps {
    bookingId: string;
    currentStatus: string;
}

export default function CheckInButton({ bookingId, currentStatus }: CheckInButtonProps) {
    const [isLoading, setIsLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const router = useRouter();

    const handleCheckInClick = () => {
        if (currentStatus === 'checked-in') {
            toast.info('Booking is already checked in');
            return;
        }
        setIsModalOpen(true);
    };

    const handleConfirmCheckIn = async (staffData: any) => {
        setIsLoading(true);
        try {
            // Determine payload based on whether staffData is a string (legacy) or object (multi-staff)
            const payload: any = {
                status: 'checked-in',
            };

            if (typeof staffData === 'string') {
                payload.staff = staffData;
            } else if (typeof staffData === 'object') {
                // If it's a map of serviceId -> staffId
                // We'll send the first staff as primary 'staff' for backward compatibility
                const staffIds = Object.values(staffData);
                if (staffIds.length > 0) {
                    payload.staff = staffIds[0];
                }
                // And send the full map as 'serviceStaff'
                payload.serviceStaff = staffData;
            }

            const response = await fetch(`/api/bookings/${bookingId}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload),
            });

            if (!response.ok) {
                throw new Error('Failed to check in');
            }

            toast.success('Checked in successfully');
            router.refresh(); // Refresh server components to update list
        } catch (error) {
            console.error('Check-in error:', error);
            toast.error('Failed to check in');
            throw error; // Re-throw to let modal know
        } finally {
            setIsLoading(false);
        }
    };

    if (currentStatus === 'checked-in') {
        return (
            <Button size="sm" variant="secondary" disabled>
                Checked In
            </Button>
        );
    }

    return (
        <>
            <Button 
                size="sm" 
                variant="outline" 
                onClick={handleCheckInClick} 
                disabled={isLoading}
                className="text-[#0ABAB5] border-[#0ABAB5] hover:bg-[#0ABAB5] hover:text-white"
            >
                Check-in
            </Button>

            <CheckInModal 
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                bookingId={bookingId}
                onCheckIn={handleConfirmCheckIn}
            />
        </>
    );
}

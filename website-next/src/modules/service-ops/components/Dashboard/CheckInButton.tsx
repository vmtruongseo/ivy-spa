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

    const handleConfirmCheckIn = async (staffId: string) => {
        setIsLoading(true);
        try {
            const response = await fetch(`/api/bookings/${bookingId}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ 
                    status: 'checked-in',
                    staff: staffId 
                }),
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

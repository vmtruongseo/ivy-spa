import React, { useState } from 'react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { CheckCircle, Clock, XCircle, AlertCircle, PlayCircle, UserCheck } from 'lucide-react';

type BookingStatus = 'pending' | 'confirmed' | 'checked-in' | 'in-service' | 'completed' | 'cancelled' | 'no-show';

interface BookingStatusSelectorProps {
    bookingId: string;
    currentStatus: BookingStatus;
    onStatusChange?: (newStatus: BookingStatus) => void;
    className?: string;
}

const STATUS_CONFIG: Record<BookingStatus, { label: string; color: string; icon: any }> = {
    'pending': { label: 'Pending', color: 'bg-yellow-100 text-yellow-800 border-yellow-200', icon: Clock },
    'confirmed': { label: 'Confirmed', color: 'bg-blue-100 text-blue-800 border-blue-200', icon: CheckCircle },
    'checked-in': { label: 'Checked In', color: 'bg-green-100 text-green-800 border-green-200', icon: UserCheck },
    'in-service': { label: 'In Service', color: 'bg-purple-100 text-purple-800 border-purple-200', icon: PlayCircle },
    'completed': { label: 'Completed', color: 'bg-gray-100 text-gray-800 border-gray-200', icon: CheckCircle },
    'cancelled': { label: 'Cancelled', color: 'bg-red-100 text-red-800 border-red-200', icon: XCircle },
    'no-show': { label: 'No Show', color: 'bg-orange-100 text-orange-800 border-orange-200', icon: AlertCircle },
};

export default function BookingStatusSelector({ bookingId, currentStatus, onStatusChange, className }: BookingStatusSelectorProps) {
    const [isLoading, setIsLoading] = useState(false);
    const [status, setStatus] = useState<BookingStatus>(currentStatus);

    const handleStatusChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
        const newStatus = e.target.value as BookingStatus;
        if (newStatus === status) return;

        setIsLoading(true);
        try {
            const res = await fetch(`/api/bookings/${bookingId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: newStatus }),
            });

            if (!res.ok) throw new Error('Failed to update status');

            setStatus(newStatus);
            if (onStatusChange) onStatusChange(newStatus);
            toast.success(`Status updated to ${STATUS_CONFIG[newStatus].label}`);
        } catch (error) {
            console.error(error);
            toast.error('Failed to update status');
            // Revert on error
            setStatus(currentStatus);
        } finally {
            setIsLoading(false);
        }
    };

    const CurrentIcon = STATUS_CONFIG[status]?.icon || Clock;

    return (
        <div className={cn("relative inline-block", className)}>
            <div className={cn(
                "flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium transition-colors cursor-pointer hover:opacity-80",
                STATUS_CONFIG[status]?.color || 'bg-gray-100 text-gray-800'
            )}>
                <CurrentIcon className="w-3.5 h-3.5" />
                <select
                    value={status}
                    onChange={handleStatusChange}
                    disabled={isLoading}
                    className="bg-transparent border-none outline-none appearance-none cursor-pointer w-full h-full absolute inset-0 opacity-0"
                >
                    {Object.entries(STATUS_CONFIG).map(([key, config]) => (
                        <option key={key} value={key}>
                            {config.label}
                        </option>
                    ))}
                </select>
                <span>{STATUS_CONFIG[status]?.label}</span>
                {isLoading && <span className="animate-spin ml-1">⟳</span>}
            </div>
        </div>
    );
}

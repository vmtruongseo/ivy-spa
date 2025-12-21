import React, { useState } from 'react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { CheckCircle, Clock, XCircle, AlertCircle, PlayCircle, UserCheck, ArrowRight, ChevronRight, ChevronLeft } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';

type BookingStatus = 'pending' | 'confirmed' | 'checked-in' | 'in-service' | 'completed' | 'cancelled' | 'no-show';

interface BookingStatusSelectorProps {
    bookingId: string;
    currentStatus: BookingStatus;
    onStatusChange?: (newStatus: BookingStatus) => void;
    className?: string;
    disabled?: boolean;
}

const STATUS_CONFIG: Record<BookingStatus, { label: string; color: string; icon: any }> = {
    'pending': { label: 'Pending', color: 'bg-[#FCE4EC] text-[#880E4F] border-[#F8BBD0]', icon: Clock },
    'confirmed': { label: 'Confirmed', color: 'bg-blue-100 text-blue-800 border-blue-200', icon: CheckCircle },
    'checked-in': { label: 'Checked In', color: 'bg-[#FFFDE7] text-[#F57F17] border-[#FFF9C4]', icon: UserCheck },
    'in-service': { label: 'In Service', color: 'bg-purple-100 text-purple-800 border-purple-200', icon: PlayCircle },
    'completed': { label: 'Completed', color: 'bg-[#E0F7FA] text-[#006064] border-[#B2EBF2]', icon: CheckCircle },
    'cancelled': { label: 'Cancelled', color: 'bg-red-100 text-red-800 border-red-200', icon: XCircle },
    'no-show': { label: 'No Show', color: 'bg-orange-100 text-orange-800 border-orange-200', icon: AlertCircle },
};

const NEXT_STATUS_MAP: Record<BookingStatus, BookingStatus | null> = {
    'pending': 'confirmed',
    'confirmed': 'checked-in',
    'checked-in': 'in-service',
    'in-service': 'completed',
    'completed': null,
    'cancelled': null,
    'no-show': null
};

const PREV_STATUS_MAP: Record<BookingStatus, BookingStatus | null> = {
    'pending': null,
    'confirmed': 'pending',
    'checked-in': 'confirmed',
    'in-service': 'checked-in',
    'completed': 'in-service',
    'cancelled': 'pending', // Default back to pending if cancelled
    'no-show': 'pending'    // Default back to pending if no-show
};

export default function BookingStatusSelector({ bookingId, currentStatus, onStatusChange, className, disabled }: BookingStatusSelectorProps) {
    const [isLoading, setIsLoading] = useState(false);
    const [status, setStatus] = useState<BookingStatus>(currentStatus);

    const updateStatus = async (newStatus: BookingStatus) => {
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

    const config = STATUS_CONFIG[status] || STATUS_CONFIG['pending'];
    const CurrentIcon = config.icon;
    const nextStatus = NEXT_STATUS_MAP[status];
    const prevStatus = PREV_STATUS_MAP[status];

    return (
        <div className={cn("flex items-center gap-1", className)}>
            <Button
                size="icon"
                variant="ghost"
                className={cn(
                    "h-8 w-8 rounded-full hover:bg-gray-100 text-gray-400 hover:text-[#0ABAB5]",
                    !prevStatus && "invisible pointer-events-none"
                )}
                onClick={(e) => {
                    e.stopPropagation();
                    if (prevStatus) updateStatus(prevStatus);
                }}
                title={prevStatus && STATUS_CONFIG[prevStatus] ? `Previous: ${STATUS_CONFIG[prevStatus].label}` : ''}
                disabled={isLoading || !prevStatus}
            >
                <ChevronLeft className="w-5 h-5" />
            </Button>

            <Select
                value={status}
                onValueChange={(val) => updateStatus(val as BookingStatus)}
                disabled={isLoading}
            >
                <SelectTrigger
                    className={cn(
                        "h-8 px-3 text-xs font-medium rounded-full border transition-colors min-w-[130px]",
                        config.color
                    )}
                >
                    <div className="flex items-center gap-2">
                        {isLoading ? (
                            <span className="animate-spin w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full" />
                        ) : (
                            <CurrentIcon className="w-3.5 h-3.5" />
                        )}
                        <span>{config.label}</span>
                    </div>
                </SelectTrigger>
                <SelectContent className="bg-white">
                    {Object.entries(STATUS_CONFIG).map(([key, config]) => (
                        <SelectItem key={key} value={key} className="cursor-pointer my-1 focus:bg-gray-50">
                            <div className={cn(
                                "flex items-center gap-2 px-2 py-1 rounded-md w-full",
                                config.color
                            )}>
                                <config.icon className="w-4 h-4 opacity-70" />
                                <span className="font-medium">{config.label}</span>
                            </div>
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>

            <Button
                size="icon"
                variant="ghost"
                className={cn(
                    "h-8 w-8 rounded-full hover:bg-gray-100 text-gray-400 hover:text-[#0ABAB5]",
                    (!nextStatus || disabled) && "invisible pointer-events-none"
                )}
                onClick={(e) => {
                    e.stopPropagation();
                    if (nextStatus && !disabled) updateStatus(nextStatus);
                }}
                title={nextStatus && STATUS_CONFIG[nextStatus] ? `Next: ${STATUS_CONFIG[nextStatus].label}` : ''}
                disabled={isLoading || !nextStatus || disabled}
            >
                <ChevronRight className="w-5 h-5" />
            </Button>
        </div>
    );
}

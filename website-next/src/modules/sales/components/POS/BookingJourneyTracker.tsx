import React from 'react';
import { CheckCircle, Circle, Clock, PlayCircle, DollarSign } from 'lucide-react';
import { cn } from '@/lib/utils';

interface BookingJourneyTrackerProps {
    status: 'pending' | 'confirmed' | 'checked-in' | 'in-service' | 'completed' | 'cancelled' | 'no-show';
    className?: string;
}

export default function BookingJourneyTracker({ status, className }: BookingJourneyTrackerProps) {
    const steps = [
        { id: 'confirmed', label: 'Booking', icon: Clock },
        { id: 'checked-in', label: 'Check-in', icon: CheckCircle },
        { id: 'in-service', label: 'Service', icon: PlayCircle },
        { id: 'completed', label: 'Payment', icon: DollarSign },
    ];

    const getCurrentStepIndex = () => {
        switch (status) {
            case 'pending': return -1;
            case 'confirmed': return 0;
            case 'checked-in': return 1;
            case 'in-service': return 2;
            case 'completed': return 3;
            default: return -1;
        }
    };

    const currentStepIndex = getCurrentStepIndex();

    return (
        <div className={cn("w-full py-2", className)}>
            <div className="relative flex items-center justify-between">
                {/* Connecting Line */}
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-0.5 bg-gray-200 -z-10" />
                
                {steps.map((step, index) => {
                    const isCompleted = index <= currentStepIndex;
                    const isCurrent = index === currentStepIndex;
                    const Icon = step.icon;

                    return (
                        <div key={step.id} className="flex flex-col items-center bg-white px-2">
                            <div className={cn(
                                "w-8 h-8 rounded-full flex items-center justify-center border-2 transition-colors",
                                isCompleted ? "bg-ivy-primary border-ivy-primary text-white" : "bg-white border-gray-300 text-gray-300",
                                isCurrent && "ring-2 ring-offset-2 ring-ivy-primary"
                            )}>
                                <Icon className="w-4 h-4" />
                            </div>
                            <span className={cn(
                                "text-xs mt-1 font-medium",
                                isCompleted ? "text-ivy-primary" : "text-gray-400"
                            )}>
                                {step.label}
                            </span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

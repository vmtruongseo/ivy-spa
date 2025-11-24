import React from 'react';
import { CheckCircle, Circle, Clock, PlayCircle, DollarSign } from 'lucide-react';
import { cn } from '@/lib/utils';

interface BookingJourneyTrackerProps {
    status: 'pending' | 'confirmed' | 'checked-in' | 'in-service' | 'completed' | 'cancelled' | 'no-show';
    className?: string;
}

export default function BookingJourneyTracker({ status, className }: BookingJourneyTrackerProps) {
    const steps = [
        { id: 'confirmed', label: 'Booking', icon: Clock, isPoint: false },
        { id: 'pre-treatment', label: 'Pre-T', icon: Circle, isPoint: true },
        { id: 'checked-in', label: 'Check-in', icon: CheckCircle, isPoint: false },
        { id: 'consent', label: 'Consent', icon: Circle, isPoint: true },
        { id: 'in-service', label: 'Service', icon: PlayCircle, isPoint: false },
        { id: 'payment', label: 'Payment', icon: DollarSign, isPoint: false },
        { id: 'completed', label: 'Finished', icon: CheckCircle, isPoint: false },
        { id: 'post-care', label: 'Post-Care', icon: Circle, isPoint: true },
    ];

    const getCurrentStepIndex = () => {
        switch (status) {
            case 'pending': return -1;
            case 'confirmed': return 1; // Passed Booking + Pre-T (assuming sent)
            case 'checked-in': return 3; // Passed Check-in + Consent
            case 'in-service': return 4;
            case 'completed': return 7; // Passed Payment + Finished + Post-Care
            default: return -1;
        }
    };

    const currentStepIndex = getCurrentStepIndex();

    return (
        <div className={cn("w-full py-2", className)}>
            <div className="relative flex items-center justify-between">
                {/* Connecting Line */}
                <div className="absolute left-0 top-[15px] w-full h-0.5 bg-gray-200 -z-0" />
                
                {steps.map((step, index) => {
                    const isCompleted = index <= currentStepIndex;
                    const isCurrent = index === currentStepIndex;
                    const Icon = step.icon;

                    return (
                        <div key={step.id} className="flex flex-col items-center bg-white px-1 z-10 min-w-[40px]">
                            <div className={cn(
                                "flex items-center justify-center transition-colors bg-white",
                                step.isPoint ? "w-4 h-4 mt-2" : "w-8 h-8 rounded-full border-2",
                                !step.isPoint && isCompleted ? "bg-ivy-primary border-ivy-primary text-white" : "bg-white border-gray-300 text-gray-300",
                                !step.isPoint && isCurrent && "ring-2 ring-offset-2 ring-ivy-primary",
                                step.isPoint && isCompleted ? "text-ivy-primary" : "text-gray-300"
                            )}>
                                <Icon className={cn(step.isPoint ? "w-2 h-2 fill-current" : "w-4 h-4")} />
                            </div>
                            <span className={cn(
                                "text-xs mt-1 font-medium text-center leading-tight",
                                isCompleted ? "text-ivy-primary" : "text-gray-400",
                                step.isPoint && "text-[10px] text-gray-500"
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

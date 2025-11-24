import React from 'react';
import { CheckCircle, Circle, Clock, PlayCircle, DollarSign } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatusHistoryEntry {
    status: string;
    timestamp: string;
    updatedBy?: any;
    notes?: string;
}

interface BookingJourneyTrackerProps {
    status: 'pending' | 'confirmed' | 'checked-in' | 'in-service' | 'completed' | 'cancelled' | 'no-show';
    statusHistory?: StatusHistoryEntry[];
    className?: string;
}

export default function BookingJourneyTracker({ status, statusHistory = [], className }: BookingJourneyTrackerProps) {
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

    const getTimeForStatus = (statusId: string) => {
        // Find the LATEST entry for this status
        const entries = statusHistory.filter(h => h.status === statusId);
        if (entries.length === 0) return null;
        // Sort by timestamp desc
        entries.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
        return new Date(entries[0].timestamp);
    };

    const formatDuration = (start: Date, end: Date) => {
        const diff = Math.floor((end.getTime() - start.getTime()) / 60000); // minutes
        if (diff < 0) return '';
        if (diff < 60) return `${diff}m`;
        const hours = Math.floor(diff / 60);
        const mins = diff % 60;
        return `${hours}h ${mins}m`;
    };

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
                    
                    const time = getTimeForStatus(step.id);
                    let duration = '';
                    
                    // Calculate duration from previous MAJOR step (skipping points if they don't have times)
                    // For simplicity, we look for the previous step that has a time
                    if (time) {
                        for (let i = index - 1; i >= 0; i--) {
                            const prevTime = getTimeForStatus(steps[i].id);
                            if (prevTime) {
                                duration = formatDuration(prevTime, time);
                                break;
                            }
                        }
                    }

                    return (
                        <div key={step.id} className="flex flex-col items-center px-1 z-10 min-w-[40px] relative group">
                            {/* Duration Tooltip/Label */}
                            {duration && (
                                <div className="absolute -top-4 left-1/2 -translate-x-1/2 text-[9px] font-bold text-ivy-primary bg-white border border-ivy-primary/20 px-1.5 rounded-full whitespace-nowrap shadow-sm z-20">
                                    {duration}
                                </div>
                            )}

                            <div className={cn(
                                "flex items-center justify-center transition-colors bg-white relative z-10",
                                step.isPoint ? "w-4 h-4 mt-2" : "w-8 h-8 rounded-full border-2",
                                !step.isPoint && isCompleted ? "bg-ivy-primary border-ivy-primary text-white" : "bg-white border-gray-300 text-gray-300",
                                !step.isPoint && isCurrent && "ring-2 ring-offset-2 ring-ivy-primary",
                                step.isPoint && isCompleted ? "text-ivy-primary" : "text-gray-300"
                            )}>
                                <Icon className={cn(step.isPoint ? "w-2 h-2 fill-current" : "w-4 h-4")} />
                            </div>
                            <span className={cn(
                                "text-xs mt-1 font-medium text-center leading-tight bg-white/80 px-1 rounded",
                                isCompleted ? "text-ivy-primary" : "text-gray-400",
                                step.isPoint && "text-[10px] text-gray-500"
                            )}>
                                {step.label}
                            </span>
                            
                            {/* Time Display */}
                            {time && (
                                <span className="text-[9px] text-gray-500 mt-0.5 font-mono bg-white/80 px-1 rounded">
                                    {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

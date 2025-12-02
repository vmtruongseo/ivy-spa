'use client';

import React, { useState } from 'react';
import useSWR from 'swr';
import { format } from 'date-fns';
import { Clock, User, Play, CheckSquare, FileText, AlertCircle, Timer, Video } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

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
    serviceNotes?: any;
    location?: {
        type: 'physical' | 'virtual';
        name: string;
    };
    meetingLink?: string;
    meetingPlatform?: string;
}

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export default function StaffServiceDashboard() {
    const [activeTab, setActiveTab] = useState<'waiting' | 'active'>('waiting');
    const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
    const [notes, setNotes] = useState('');
    const [isNoteModalOpen, setIsNoteModalOpen] = useState(false);

    // Fetch bookings that are relevant to staff (checked-in or in-service)
    // In a real app, we might filter by the logged-in staff ID
    const { data: bookings, mutate } = useSWR<Booking[]>(
        '/api/bookings?status=checked-in,in-service', 
        fetcher
    );

    const waitingList = bookings?.filter(b => b.status === 'checked-in') || [];
    const activeList = bookings?.filter(b => b.status === 'in-service') || [];

    const handleStartService = async (booking: Booking) => {
        try {
            const res = await fetch(`/api/bookings/${booking.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    status: 'in-service',
                    actualStartTime: new Date().toISOString(),
                }),
            });

            if (!res.ok) throw new Error('Failed to start service');
            
            toast.success(`Started service for ${booking.customer.name}`);
            mutate();
        } catch (error) {
            toast.error('Error starting service');
        }
    };

    const handleCompleteService = async (booking: Booking) => {
        // Open modal to add notes before completing
        setSelectedBooking(booking);
        setNotes('');
        setIsNoteModalOpen(true);
    };

    const confirmCompletion = async () => {
        if (!selectedBooking) return;

        try {
            const res = await fetch(`/api/bookings/${selectedBooking.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    status: 'completed',
                    actualEndTime: new Date().toISOString(),
                    serviceNotes: notes, // Note: Payload RichText might need specific format, sending string for now or need adapter
                }),
            });

            if (!res.ok) throw new Error('Failed to complete service');
            
            toast.success(`Completed service for ${selectedBooking.customer.name}`);
            setIsNoteModalOpen(false);
            mutate();
        } catch (error) {
            toast.error('Error completing service');
        }
    };

    const getServiceName = (service: any) => {
        if (Array.isArray(service)) return service.map(s => s.name).join(', ');
        return service?.name || 'Unknown Service';
    };

    return (
        <div className="max-w-4xl mx-auto p-4 space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-playfair font-bold text-gray-900">Service Dashboard</h1>
                    <p className="text-gray-500">Manage your active treatments</p>
                </div>
                <div className="flex gap-2 bg-gray-100 p-1 rounded-lg">
                    <button
                        className={cn(
                            "px-4 py-2 rounded-md text-sm font-medium transition-all",
                            activeTab === 'waiting' ? "bg-white shadow text-ivy-primary" : "text-gray-500 hover:text-gray-700"
                        )}
                        onClick={() => setActiveTab('waiting')}
                    >
                        Waiting ({waitingList.length})
                    </button>
                    <button
                        className={cn(
                            "px-4 py-2 rounded-md text-sm font-medium transition-all",
                            activeTab === 'active' ? "bg-white shadow text-ivy-primary" : "text-gray-500 hover:text-gray-700"
                        )}
                        onClick={() => setActiveTab('active')}
                    >
                        In Progress ({activeList.length})
                    </button>
                </div>
            </div>

            <div className="grid gap-4">
                {activeTab === 'waiting' ? (
                    waitingList.length === 0 ? (
                        <div className="text-center py-12 bg-white rounded-xl border border-dashed">
                            <User className="w-12 h-12 mx-auto text-gray-300 mb-3" />
                            <p className="text-gray-500">No customers waiting</p>
                        </div>
                    ) : (
                        waitingList.map(booking => (
                            <div key={booking.id} className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
                                <div className="space-y-2">
                                    <div className="flex items-center gap-3">
                                        <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100">Checked In</Badge>
                                        <span className="text-sm text-gray-500 flex items-center gap-1">
                                            <Clock className="w-4 h-4" />
                                            {format(new Date(booking.startTime), 'HH:mm')}
                                        </span>
                                    </div>
                                    <h3 className="text-lg font-bold text-gray-900">{booking.customer.name}</h3>
                                    <p className="text-gray-600">{getServiceName(booking.service)}</p>
                                </div>
                                <Button 
                                    className="bg-ivy-primary hover:bg-ivy-primary/90 text-white gap-2 w-full md:w-auto"
                                    onClick={() => handleStartService(booking)}
                                >
                                    <Play className="w-4 h-4" /> Start Service
                                </Button>
                            </div>
                        ))
                    )
                ) : (
                    activeList.length === 0 ? (
                        <div className="text-center py-12 bg-white rounded-xl border border-dashed">
                            <Timer className="w-12 h-12 mx-auto text-gray-300 mb-3" />
                            <p className="text-gray-500">No active treatments</p>
                        </div>
                    ) : (
                        activeList.map(booking => (
                            <div key={booking.id} className="bg-white p-6 rounded-xl border border-l-4 border-l-ivy-primary border-gray-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
                                <div className="space-y-2">
                                    <div className="flex items-center gap-3">
                                        <Badge className="bg-purple-100 text-purple-700 hover:bg-purple-100 animate-pulse">In Progress</Badge>
                                        <span className="text-sm text-gray-500">
                                            Started at {booking.actualStartTime ? format(new Date(booking.actualStartTime), 'HH:mm') : '--:--'}
                                        </span>
                                    </div>
                                    <h3 className="text-lg font-bold text-gray-900">{booking.customer.name}</h3>
                                    <p className="text-gray-600">{getServiceName(booking.service)}</p>
                                </div>
                                <div className="flex flex-col md:flex-row gap-2 w-full md:w-auto">
                                    {booking.location?.type === 'virtual' && (
                                        <Button
                                            variant="outline"
                                            className="border-blue-600 text-blue-600 hover:bg-blue-50 gap-2 w-full md:w-auto"
                                            onClick={() => {
                                                const url = booking.meetingLink || (booking.meetingPlatform === 'internal' ? `/webapp/call/${booking.id}` : 'https://meet.google.com/');
                                                window.open(url, '_blank');
                                            }}
                                        >
                                            <Video className="w-4 h-4" /> Join Call
                                        </Button>
                                    )}
                                    <Button 
                                        variant="outline"
                                        className="border-green-600 text-green-600 hover:bg-green-50 gap-2 w-full md:w-auto"
                                        onClick={() => handleCompleteService(booking)}
                                    >
                                        <CheckSquare className="w-4 h-4" /> Complete
                                    </Button>
                                </div>
                            </div>
                        ))
                    )
                )}
            </div>

            <Dialog open={isNoteModalOpen} onOpenChange={setIsNoteModalOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Complete Treatment</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700">Treatment Notes</label>
                            <Textarea 
                                placeholder="Record any observations, products used, or recommendations..."
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                className="min-h-[150px]"
                            />
                        </div>
                        <div className="bg-yellow-50 p-3 rounded-md flex gap-2 text-sm text-yellow-800">
                            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                            <p>Completing this service will notify reception to prepare the final invoice.</p>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsNoteModalOpen(false)}>Cancel</Button>
                        <Button onClick={confirmCompletion} className="bg-green-600 hover:bg-green-700 text-white">
                            Confirm Completion
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}

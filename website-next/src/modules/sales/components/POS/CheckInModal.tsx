'use client';

import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { CheckCircle, FileText, PenTool, AlertCircle, User } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import ConsentSigningModal from './ConsentSigningModal';
import { StaffSelect } from '@/components/ui/staff-select';
import { useCheckIn } from '@/hooks/useCheckIn';
import { useConsentForms } from '@/hooks/useConsentForms';

interface Booking {
    id: string;
    customer: {
        name: string;
        phone: string;
        email?: string;
        user?: any;
    };
    service: any; // Can be object or array
}

interface ConsentForm {
    id: string;
    title: string;
    description?: any; // RichText
    content?: any; // RichText
    requiredSignatures: 'client' | 'both';
    intakeFields?: any[];
}

interface Staff {
    id: string;
    name: string;
}

interface CheckInModalProps {
    isOpen: boolean;
    onClose: () => void;
    booking: Booking | null;
    onConfirmCheckIn: (bookingId: string, staffId?: string, serviceDetails?: any[]) => void;
}

export default function CheckInModal({ isOpen, onClose, booking, onConfirmCheckIn }: CheckInModalProps) {
    const [selectedStaffId, setSelectedStaffId] = useState<string>('');
    const [signingForm, setSigningForm] = useState<ConsentForm | null>(null);

    const { 
        staffList, 
        staffAssignments, 
        assignStaffToService, 
        assignStaffToAll 
    } = useCheckIn({ initialBooking: booking });

    const {
        forms,
        signedForms,
        isLoading: isFormsLoading,
        fetchFormsForServices,
        submitSignature,
        isAllSigned
    } = useConsentForms(booking?.id);

    // Helper to get service IDs
    const getServiceIds = () => {
        if (!booking) return [];
        if (Array.isArray(booking.service)) {
            return booking.service.map((s: any) => s.id);
        }
        return [booking.service.id];
    };

    const getServices = () => {
        if (!booking) return [];
        if (Array.isArray(booking.service)) {
            return booking.service;
        }
        return [booking.service];
    };

    useEffect(() => {
        if (isOpen && booking) {
            setSelectedStaffId('');
            const serviceIds = getServiceIds();
            fetchFormsForServices(serviceIds);
        }
    }, [isOpen, booking, fetchFormsForServices]);

    const handleSign = (formId: string) => {
        const form = forms.find(f => f.id === formId);
        if (form) {
            setSigningForm(form);
        }
    };

    const handleSignatureComplete = async (formId: string, signatureData: string, answers?: any) => {
        // Get customer ID from booking (prefer linked user, fallback to booking ID if guest - but schema requires user)
        // Assuming booking.customer.user is the User ID or object
        const customerId = typeof booking?.customer.user === 'object' 
            ? booking?.customer.user.id 
            : booking?.customer.user;

        const success = await submitSignature(formId, signatureData, answers, customerId);
        if (success) {
            setSigningForm(null);
        }
    };

    const handleConfirm = () => {
        if (booking) {
            // Construct serviceDetails array for split staff assignment
            const serviceDetails = getServices().map((service: any) => ({
                service: service.id,
                staff: staffAssignments[service.id] || selectedStaffId // Fallback to main staff if not specific
            }));

            onConfirmCheckIn(booking.id, selectedStaffId, serviceDetails);
            onClose();
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[600px] bg-white">
                <DialogHeader>
                    <DialogTitle className="font-playfair text-2xl">Check-in: {booking?.customer.name}</DialogTitle>
                    <DialogDescription>
                        Complete the following steps to check in the customer.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-6 py-4">
                    {/* Customer Verification */}
                    <div className="bg-blue-50 p-4 rounded-lg border border-blue-100 space-y-3">
                        <h3 className="font-medium text-ivy-primary flex items-center gap-2">
                            <User className="w-4 h-4" />
                            Customer Verification
                        </h3>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                                <span className="text-gray-500 block text-xs uppercase tracking-wider">Full Name</span>
                                <span className="font-medium text-gray-900">{booking?.customer.name}</span>
                            </div>
                            <div>
                                <span className="text-gray-500 block text-xs uppercase tracking-wider">Phone</span>
                                <span className="font-medium text-gray-900">{booking?.customer.phone}</span>
                            </div>
                            {booking?.customer.email && (
                                <div className="col-span-2 pt-2 border-t border-blue-100">
                                    <span className="text-gray-500 block text-xs uppercase tracking-wider">Email</span>
                                    <span className="font-medium text-gray-900">{booking?.customer.email}</span>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Step 1: Assign Staff */}
                    <div className="space-y-2">
                        <div className="flex items-center gap-2 font-medium text-ivy-primary">
                            <User className="w-5 h-5" />
                            <h3>1. Assign Staff</h3>
                        </div>
                        <div className="pl-7 space-y-3">
                            {getServices().map((service: any) => (
                                <div key={service.id} className="flex items-center justify-between gap-4">
                                    <span className="text-sm font-medium flex-1 truncate">{service.name}</span>
                                    <StaffSelect 
                                        value={staffAssignments[service.id] || ''} 
                                        onSelect={(val) => assignStaffToService(service.id, val)}
                                        staff={staffList}
                                        className="w-[240px]"
                                    />
                                </div>
                            ))}
                            
                            {/* Fallback for single staff assignment (legacy) */}
                            {getServices().length > 1 && (
                                <div className="pt-2 border-t mt-2">
                                    <Label className="text-xs text-gray-500 mb-1 block">Or assign main staff for all:</Label>
                                    <StaffSelect 
                                        value={selectedStaffId} 
                                        onSelect={(val) => {
                                            setSelectedStaffId(val);
                                            assignStaffToAll(val);
                                        }}
                                        staff={staffList}
                                        className="w-[240px]"
                                    />
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Step 2: Consent Forms */}
                    <div className="space-y-2">
                        <div className="flex items-center gap-2 font-medium text-ivy-primary">
                            <FileText className="w-5 h-5" />
                            <h3>2. Consent Forms</h3>
                        </div>
                        
                        {isFormsLoading ? (
                            <div className="pl-7 text-sm text-gray-500">Loading forms...</div>
                        ) : forms.length === 0 ? (
                            <div className="pl-7 flex items-center gap-2 text-green-600 text-sm">
                                <CheckCircle className="w-4 h-4" />
                                No forms required for this service.
                            </div>
                        ) : (
                            <div className="pl-7 space-y-3">
                                {forms.map(form => (
                                    <div key={form.id} className="flex items-center justify-between p-3 border rounded-lg bg-gray-50">
                                        <div className="flex items-center gap-3">
                                            {signedForms.includes(form.id) ? (
                                                <CheckCircle className="w-5 h-5 text-green-500" />
                                            ) : (
                                                <AlertCircle className="w-5 h-5 text-amber-500" />
                                            )}
                                            <span className="text-sm font-medium">{form.title}</span>
                                        </div>
                                        {!signedForms.includes(form.id) && (
                                            <Button 
                                                size="sm" 
                                                variant="outline" 
                                                className="gap-2"
                                                onClick={() => handleSign(form.id)}
                                            >
                                                <PenTool className="w-3 h-3" />
                                                Read & Sign
                                            </Button>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={onClose}>Cancel</Button>
                    <Button 
                        onClick={handleConfirm} 
                        disabled={!isAllSigned}
                        className="bg-ivy-primary hover:bg-ivy-primary-hover text-white"
                    >
                        Confirm Check In
                    </Button>
                </DialogFooter>
            </DialogContent>

            <ConsentSigningModal 
                isOpen={!!signingForm}
                onClose={() => setSigningForm(null)}
                form={signingForm}
                onSign={handleSignatureComplete}
                customer={booking?.customer}
            />
        </Dialog>
    );
}

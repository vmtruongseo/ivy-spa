'use client';

import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { CheckCircle, FileText, PenTool, AlertCircle, User } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import ConsentSigningModal from './ConsentSigningModal';

interface Booking {
    id: string;
    customer: {
        name: string;
        phone: string;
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
    const [forms, setForms] = useState<ConsentForm[]>([]);
    const [signedForms, setSignedForms] = useState<string[]>([]);
    const [staffList, setStaffList] = useState<Staff[]>([]);
    const [selectedStaffId, setSelectedStaffId] = useState<string>('');
    const [serviceStaffMap, setServiceStaffMap] = useState<Record<string, string>>({});
    const [loading, setLoading] = useState(false);
    const [signingForm, setSigningForm] = useState<ConsentForm | null>(null);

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
            fetchForms();
            fetchStaff();
            setSignedForms([]);
            setSelectedStaffId('');
            setServiceStaffMap({});
        }
    }, [isOpen, booking]);

    const fetchStaff = async () => {
        try {
            const res = await fetch('/api/staff');
            if (res.ok) {
                const data = await res.json();
                setStaffList(data.docs || []);
            }
        } catch (error) {
            console.error('Error fetching staff:', error);
        }
    };

    const fetchForms = async () => {
        setLoading(true);
        try {
            const serviceIds = getServiceIds();
            const allForms: ConsentForm[] = [];

            // Fetch forms for each service
            for (const serviceId of serviceIds) {
                const res = await fetch(`/api/consent-forms?serviceId=${serviceId}`);
                if (res.ok) {
                    const data = await res.json();
                    // Avoid duplicates
                    data.forEach((form: any) => {
                        if (!allForms.find(f => f.id === form.id)) {
                            allForms.push({
                                id: form.id,
                                title: typeof form.title === 'object' ? (form.title.vi || form.title.en) : form.title,
                                description: form.description,
                                content: form.content,
                                intakeFields: form.intakeFields,
                                requiredSignatures: form.requiredSignatures
                            });
                        }
                    });
                }
            }
            setForms(allForms);
        } catch (error) {
            console.error('Error fetching consent forms:', error);
            toast.error('Failed to load consent forms');
        } finally {
            setLoading(false);
        }
    };

    const handleSign = (formId: string) => {
        const form = forms.find(f => f.id === formId);
        if (form) {
            setSigningForm(form);
        }
    };

    const handleSignatureComplete = async (formId: string, signatureData: string, answers?: any) => {
        try {
            // Get customer ID from booking (prefer linked user, fallback to booking ID if guest - but schema requires user)
            // Assuming booking.customer.user is the User ID or object
            const customerId = typeof booking?.customer.user === 'object' 
                ? booking?.customer.user.id 
                : booking?.customer.user;

            // Allow signing even if no customerId (Guest)
            
            const res = await fetch('/api/signed-consents', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    bookingId: booking?.id,
                    formId,
                    signatureData,
                    answers,
                    customerId, // Can be undefined
                }),
            });

            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.error || 'Failed to save signature');
            }

            toast.success('Form signed and saved successfully');
            setSignedForms(prev => [...prev, formId]);
            setSigningForm(null);
        } catch (error: any) {
            console.error('Signature save error:', error);
            toast.error(error.message || 'Failed to save signature');
        }
    };

    const handleConfirm = () => {
        if (booking) {
            // Construct serviceDetails array for split staff assignment
            const serviceDetails = getServices().map((service: any) => ({
                service: service.id,
                staff: serviceStaffMap[service.id] || selectedStaffId // Fallback to main staff if not specific
            }));

            onConfirmCheckIn(booking.id, selectedStaffId, serviceDetails);
            onClose();
        }
    };

    const allSigned = forms.length === 0 || forms.every(f => signedForms.includes(f.id));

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
                                    <Select 
                                        value={serviceStaffMap[service.id] || ''} 
                                        onValueChange={(val) => setServiceStaffMap(prev => ({ ...prev, [service.id]: val }))}
                                    >
                                        <SelectTrigger className="w-[200px]">
                                            <SelectValue placeholder="Select Staff" />
                                        </SelectTrigger>
                                        <SelectContent className="bg-white">
                                            {staffList.map((staff) => (
                                                <SelectItem key={staff.id} value={staff.id}>
                                                    {staff.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            ))}
                            
                            {/* Fallback for single staff assignment (legacy) */}
                            {getServices().length > 1 && (
                                <div className="pt-2 border-t mt-2">
                                    <Label className="text-xs text-gray-500 mb-1 block">Or assign main staff for all:</Label>
                                    <Select value={selectedStaffId} onValueChange={(val) => {
                                        setSelectedStaffId(val);
                                        // Auto-fill all services
                                        const newMap: Record<string, string> = {};
                                        getServices().forEach((s: any) => newMap[s.id] = val);
                                        setServiceStaffMap(newMap);
                                    }}>
                                        <SelectTrigger className="w-full">
                                            <SelectValue placeholder="Select Main Staff..." />
                                        </SelectTrigger>
                                        <SelectContent className="bg-white">
                                            {staffList.map((staff) => (
                                                <SelectItem key={staff.id} value={staff.id}>
                                                    {staff.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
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
                        
                        {loading ? (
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
                        disabled={!allSigned}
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
            />
        </Dialog>
    );
}

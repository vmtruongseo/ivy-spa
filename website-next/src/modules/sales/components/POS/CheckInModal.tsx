'use client';

import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { CheckCircle, FileText, PenTool, AlertCircle, User } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface Booking {
    id: string;
    customer: {
        name: string;
        phone: string;
    };
    service: any; // Can be object or array
}

interface ConsentForm {
    id: string;
    title: string;
    description?: any; // RichText
    requiredSignatures: 'client' | 'both';
}

interface Staff {
    id: string;
    name: string;
}

interface CheckInModalProps {
    isOpen: boolean;
    onClose: () => void;
    booking: Booking | null;
    onConfirmCheckIn: (bookingId: string, staffId?: string) => void;
}

export default function CheckInModal({ isOpen, onClose, booking, onConfirmCheckIn }: CheckInModalProps) {
    const [forms, setForms] = useState<ConsentForm[]>([]);
    const [signedForms, setSignedForms] = useState<string[]>([]);
    const [staffList, setStaffList] = useState<Staff[]>([]);
    const [selectedStaffId, setSelectedStaffId] = useState<string>('');
    const [loading, setLoading] = useState(false);

    // Helper to get service IDs
    const getServiceIds = () => {
        if (!booking) return [];
        if (Array.isArray(booking.service)) {
            return booking.service.map((s: any) => s.id);
        }
        return [booking.service.id];
    };

    useEffect(() => {
        if (isOpen && booking) {
            fetchForms();
            fetchStaff();
            setSignedForms([]);
            setSelectedStaffId('');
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
        // Simulate signing process
        toast.success('Form signed successfully');
        setSignedForms(prev => [...prev, formId]);
    };

    const handleConfirm = () => {
        if (booking) {
            onConfirmCheckIn(booking.id, selectedStaffId);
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
                            <h3>1. Assign Staff (Optional)</h3>
                        </div>
                        <div className="pl-7">
                            <Label htmlFor="staff-select" className="mb-2 block">Select Therapist</Label>
                            <Select value={selectedStaffId} onValueChange={setSelectedStaffId}>
                                <SelectTrigger id="staff-select" className="w-full">
                                    <SelectValue placeholder="Select a staff member..." />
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
                                                Sign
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
        </Dialog>
    );
}

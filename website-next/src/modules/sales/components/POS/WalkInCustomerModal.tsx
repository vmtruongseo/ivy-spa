'use client';

import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { Loader2, UserPlus, Calendar } from 'lucide-react';

interface WalkInCustomerModalProps {
    isOpen: boolean;
    onClose: () => void;
    initialPhone: string;
    onSuccess: (customer: any) => void;
}

export default function WalkInCustomerModal({ isOpen, onClose, initialPhone, onSuccess }: WalkInCustomerModalProps) {
    const [name, setName] = useState('');
    const [dob, setDob] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!name || name.length < 2) {
            toast.error('Please enter a valid name');
            return;
        }

        if (!dob) {
            toast.error('Please enter date of birth');
            return;
        }

        try {
            setLoading(true);

            // Create Customer logic
            // Assuming endpoint is /api/customers
            const res = await fetch('/api/customers', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name,
                    phone: initialPhone,
                    dob, // Format: YYYY-MM-DD
                    type: 'walk-in'
                })
            });

            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.error || 'Failed to create customer');
            }

            const data = await res.json();
            const customer = data.doc || data.customer || data; // Adapt to payload response

            toast.success('Customer profile created');
            onSuccess(customer);
            onClose();
        } catch (error: any) {
            console.error(error);
            toast.error(error.message || 'Failed to create customer');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !loading && onClose()}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <div className="mx-auto w-12 h-12 bg-ivy-primary/10 rounded-full flex items-center justify-center mb-4">
                        <UserPlus className="w-6 h-6 text-ivy-primary" />
                    </div>
                    <DialogTitle className="text-center font-playfair text-xl">New Walk-in Customer</DialogTitle>
                    <DialogDescription className="text-center">
                        Create a profile for the new customer.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4 py-4">
                    <div className="space-y-2">
                        <Label>Phone Number</Label>
                        <Input value={initialPhone} disabled className="bg-slate-50 font-mono" />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="name">Full Name <span className="text-red-500">*</span></Label>
                        <Input
                            id="name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Enter full name"
                            autoFocus
                            required
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="dob">Date of Birth <span className="text-red-500">*</span></Label>
                        <div className="relative">
                            <Input
                                id="dob"
                                type="date"
                                value={dob}
                                onChange={(e) => setDob(e.target.value)}
                                required
                                className="pl-10 block w-full"
                            />
                            <Calendar className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        </div>
                        <p className="text-xs text-slate-500">Required for verification</p>
                    </div>

                    <DialogFooter className="pt-4">
                        <Button type="button" variant="ghost" onClick={onClose} disabled={loading}>
                            Cancel
                        </Button>
                        <Button type="submit" className="bg-ivy-primary hover:bg-ivy-primary/90" disabled={loading}>
                            {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                            Create Profile
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

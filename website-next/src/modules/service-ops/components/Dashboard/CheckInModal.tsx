'use client';

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { ConsentFlow } from "@/modules/service-ops/components/Consent/ConsentFlow";
import { toast } from "sonner";

interface CheckInModalProps {
    isOpen: boolean;
    onClose: () => void;
    bookingId: string;
    onCheckIn: (staffId: string) => Promise<void>;
}

export default function CheckInModal({ isOpen, onClose, bookingId, onCheckIn }: CheckInModalProps) {
    const [step, setStep] = useState(1);
    const [staffList, setStaffList] = useState<any[]>([]);
    const [selectedStaff, setSelectedStaff] = useState<string>("");
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (isOpen) {
            fetchStaff();
            setStep(1);
        }
    }, [isOpen]);

    const fetchStaff = async () => {
        try {
            const res = await fetch('/api/staff?limit=100');
            if (res.ok) {
                const data = await res.json();
                setStaffList(data.docs || []);
            }
        } catch (error) {
            console.error("Failed to fetch staff", error);
            toast.error("Failed to load staff list");
        }
    };

    const handleNext = () => {
        if (step === 1 && !selectedStaff) {
            toast.error("Please select a staff member");
            return;
        }
        setStep(step + 1);
    };

    const handleConfirm = async () => {
        setIsLoading(true);
        try {
            await onCheckIn(selectedStaff);
            onClose();
        } catch (error) {
            // Error handled in parent
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-3xl h-[80vh] overflow-y-auto flex flex-col bg-white">
                <DialogHeader>
                    <DialogTitle>Check-in Process - Step {step}/3</DialogTitle>
                </DialogHeader>

                <div className="flex-1 py-4">
                    {step === 1 && (
                        <div className="space-y-4">
                            <h3 className="text-lg font-medium">Assign Staff</h3>
                            <div className="space-y-2">
                                <Label>Select Staff Member</Label>
                                <Select value={selectedStaff} onValueChange={setSelectedStaff}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select staff..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {staffList.map((staff) => (
                                            <SelectItem key={staff.id} value={staff.id}>
                                                {staff.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    )}

                    {step === 2 && (
                        <div className="space-y-4 h-full flex flex-col">
                            <h3 className="text-lg font-medium">Consent Forms</h3>
                            <div className="flex-1 overflow-y-auto border rounded-md p-4">
                                <ConsentFlow bookingId={bookingId} />
                            </div>
                        </div>
                    )}

                    {step === 3 && (
                        <div className="space-y-4">
                            <h3 className="text-lg font-medium">Confirm Check-in</h3>
                            <div className="bg-gray-50 p-4 rounded-lg">
                                <p className="mb-2">Ready to check in customer.</p>
                                <p><strong>Assigned Staff:</strong> {staffList.find(s => s.id === selectedStaff)?.name}</p>
                            </div>
                        </div>
                    )}
                </div>

                <DialogFooter>
                    {step > 1 && (
                        <Button variant="outline" onClick={() => setStep(step - 1)} disabled={isLoading}>
                            Back
                        </Button>
                    )}
                    {step < 3 ? (
                        <Button onClick={handleNext}>Next</Button>
                    ) : (
                        <Button onClick={handleConfirm} disabled={isLoading}>
                            {isLoading ? 'Processing...' : 'Confirm Check-in'}
                        </Button>
                    )}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

'use client';

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { ConsentFlow } from "@/modules/service-ops/components/Consent/ConsentFlow";
import { toast } from "sonner";
import { StaffSelect } from "@/components/ui/staff-select";
import { useCheckIn } from "@/hooks/useCheckIn";
import { User } from "lucide-react";

interface CheckInModalProps {
    isOpen: boolean;
    onClose: () => void;
    bookingId: string;
    onCheckIn: (staffId: string) => Promise<void>;
}

export default function CheckInModal({ isOpen, onClose, bookingId, onCheckIn }: CheckInModalProps) {
    const [step, setStep] = useState(1);
    const [assignAllStaff, setAssignAllStaff] = useState<string>("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const { 
        booking: bookingData, 
        staffList, 
        staffAssignments, 
        assignStaffToService, 
        assignStaffToAll 
    } = useCheckIn({ bookingId: isOpen ? bookingId : undefined });

    useEffect(() => {
        if (isOpen) {
            setStep(1);
            setAssignAllStaff("");
        }
    }, [isOpen]);

    const handleAssignAll = (staffId: string) => {
        setAssignAllStaff(staffId);
        assignStaffToAll(staffId);
    };

    const handleServiceStaffChange = (serviceId: string, staffId: string) => {
        assignStaffToService(serviceId, staffId);
    };

    const handleNext = () => {
        if (step === 1) {
            if (!bookingData?.service) {
                // If no service, we can't assign staff, but maybe we should allow proceeding?
                // Assuming every booking must have a service.
                toast.error("Invalid booking data: No service found");
                return;
            }
            const services = Array.isArray(bookingData.service) ? bookingData.service : [bookingData.service];
            // Filter out any potentially undefined services to avoid crashes
            const validServices = services.filter((s: any) => s && s.id);
            
            const missingStaff = validServices.some((s: any) => !staffAssignments[s.id]);
            
            if (missingStaff) {
                toast.error("Please assign a staff member for all services");
                return;
            }
        }
        setStep(step + 1);
    };

    const handleConfirm = async () => {
        setIsSubmitting(true);
        try {
            // Pass the assignments map. The parent component will handle how to send this to the API.
            // We cast to any here to avoid breaking the interface immediately, 
            // but the parent needs to be updated to handle the object.
            await onCheckIn(staffAssignments as any);
            onClose();
        } catch (error) {
            // Error handled in parent
        } finally {
            setIsSubmitting(false);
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
                        <div className="space-y-6">
                            {/* Customer Verification */}
                            <div className="bg-blue-50 p-4 rounded-lg border border-blue-100 space-y-3">
                                <h3 className="font-medium text-blue-800 flex items-center gap-2">
                                    <User className="w-4 h-4" />
                                    Customer Verification
                                </h3>
                                <div className="grid grid-cols-2 gap-4 text-sm">
                                    <div>
                                        <span className="text-gray-500 block text-xs uppercase tracking-wider">Full Name</span>
                                        <span className="font-medium text-gray-900">{bookingData?.customer?.name}</span>
                                    </div>
                                    <div>
                                        <span className="text-gray-500 block text-xs uppercase tracking-wider">Phone</span>
                                        <span className="font-medium text-gray-900">{bookingData?.customer?.phone}</span>
                                    </div>
                                    {bookingData?.customer?.email && (
                                        <div className="col-span-2 pt-2 border-t border-blue-100">
                                            <span className="text-gray-500 block text-xs uppercase tracking-wider">Email</span>
                                            <span className="font-medium text-gray-900">{bookingData?.customer?.email}</span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <h3 className="text-lg font-medium">Assign Staff</h3>
                            
                            {/* Assign All */}
                            <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                                <Label className="mb-2 block text-blue-900">Assign for all services</Label>
                                <Select value={assignAllStaff} onValueChange={handleAssignAll}>
                                    <SelectTrigger className="bg-white">
                                        <SelectValue placeholder="Select staff for all..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {staffList.map((staff) => (
                                            <SelectItem key={staff.id} value={staff.id}>
                                                {staff.name} ({staff.title?.vi || staff.title?.en || staff.title || staff.role || 'Staff'})
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            {/* Service List with Individual Selects */}
                            {bookingData?.service && (
                                <div className="space-y-4">
                                    <h4 className="text-sm font-medium text-gray-500 uppercase">Services to Perform</h4>
                                    <div className="space-y-3">
                                        {(Array.isArray(bookingData.service) ? bookingData.service : [bookingData.service]).map((svc: any) => (
                                            <div key={svc.id} className="bg-white border p-4 rounded-lg shadow-sm">
                                                <div className="flex items-center justify-between mb-3">
                                                    <span className="font-medium text-base">{typeof svc.name === 'string' ? svc.name : svc.name?.vi}</span>
                                                    <span className="text-xs bg-gray-100 px-2 py-1 rounded text-gray-600">{svc.duration} min</span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <Label className="w-24 text-xs text-gray-500">Assign Staff:</Label>
                                                    <Select 
                                                        value={staffAssignments[svc.id] || ""} 
                                                        onValueChange={(val) => handleServiceStaffChange(svc.id, val)}
                                                    >
                                                        <SelectTrigger className="h-9">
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
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {step === 2 && (
                        <div className="space-y-4 h-full flex flex-col">
                            <h3 className="text-lg font-medium">Consent Forms</h3>
                            <div className="flex-1 overflow-y-auto border rounded-md p-4">
                                <ConsentFlow bookingId={bookingId} customer={bookingData?.customer} />
                            </div>
                        </div>
                    )}

                    {step === 3 && (
                        <div className="space-y-4">
                            <h3 className="text-lg font-medium">Confirm Check-in</h3>
                            <div className="bg-gray-50 p-4 rounded-lg space-y-3">
                                <p className="mb-2 font-medium">Ready to check in customer.</p>
                                <div className="space-y-2">
                                    <p className="text-sm font-semibold text-gray-600">Staff Assignments:</p>
                                    {bookingData?.service && (Array.isArray(bookingData.service) ? bookingData.service : [bookingData.service]).map((svc: any) => {
                                        const staffId = staffAssignments[svc.id];
                                        const staff = staffList.find(s => s.id === staffId);
                                        return (
                                            <div key={svc.id} className="flex justify-between text-sm border-b border-gray-200 pb-1 last:border-0">
                                                <span>{typeof svc.name === 'string' ? svc.name : svc.name?.vi}</span>
                                                <span className="font-medium">{staff?.name || 'Unassigned'}</span>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                <DialogFooter>
                    {step > 1 && (
                        <Button variant="outline" onClick={() => setStep(step - 1)} disabled={isSubmitting}>
                            Back
                        </Button>
                    )}
                    {step < 3 ? (
                        <Button onClick={handleNext}>Next</Button>
                    ) : (
                        <Button onClick={handleConfirm} disabled={isSubmitting}>
                            {isSubmitting ? 'Processing...' : 'Confirm Check-in'}
                        </Button>
                    )}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

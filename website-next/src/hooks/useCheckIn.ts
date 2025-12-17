import { useState, useEffect, useCallback } from 'react';
import { toast } from 'sonner';

interface UseCheckInProps {
    bookingId?: string;
    initialBooking?: any;
}

export function useCheckIn({ bookingId, initialBooking }: UseCheckInProps) {
    const [booking, setBooking] = useState<any>(initialBooking || null);
    const [staffList, setStaffList] = useState<any[]>([]);
    const [staffAssignments, setStaffAssignments] = useState<Record<string, string>>({});
    const [isLoading, setIsLoading] = useState(false);

    const initializeAssignments = useCallback((bookingData: any) => {
        if (!bookingData?.service) return;
        const services = Array.isArray(bookingData.service) ? bookingData.service : [bookingData.service];
        const initial: Record<string, string> = {};
        
        // Determine default staff ID from existing assignment
        let defaultStaffId = "";
        if (bookingData.staff) {
            if (typeof bookingData.staff === 'string') {
                defaultStaffId = bookingData.staff;
            } else if (typeof bookingData.staff === 'object' && bookingData.staff.id) {
                defaultStaffId = bookingData.staff.id;
            }
        }

        services.forEach((s: any) => {
            if (s.id) initial[s.id] = defaultStaffId;
        });
        setStaffAssignments(initial);
    }, []);

    const fetchBooking = useCallback(async (id: string) => {
        try {
            const res = await fetch(`/api/bookings/${id}`);
            if (res.ok) {
                const data = await res.json();
                setBooking(data);
                initializeAssignments(data);
            }
        } catch (error) {
            console.error("Failed to fetch booking", error);
        }
    }, [initializeAssignments]);

    const fetchStaff = useCallback(async () => {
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
    }, []);

    // Fetch booking if ID provided and not initial
    useEffect(() => {
        if (bookingId && !initialBooking) {
            fetchBooking(bookingId);
        } else if (initialBooking) {
            setBooking(initialBooking);
            initializeAssignments(initialBooking);
        }
    }, [bookingId, initialBooking, fetchBooking, initializeAssignments]);

    // Fetch staff on mount
    useEffect(() => {
        fetchStaff();
    }, [fetchStaff]);

    const assignStaffToService = (serviceId: string, staffId: string) => {
        setStaffAssignments(prev => ({
            ...prev,
            [serviceId]: staffId
        }));
    };

    const assignStaffToAll = (staffId: string) => {
        const newAssignments = { ...staffAssignments };
        Object.keys(newAssignments).forEach(key => {
            newAssignments[key] = staffId;
        });
        setStaffAssignments(newAssignments);
    };

    return {
        booking,
        staffList,
        staffAssignments,
        isLoading,
        assignStaffToService,
        assignStaffToAll,
        refreshBooking: () => bookingId && fetchBooking(bookingId)
    };
}

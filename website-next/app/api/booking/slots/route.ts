import { getPayloadClient } from '@/lib/payload';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const date = searchParams.get('date');
  const serviceId = searchParams.get('serviceId');
  const locationId = searchParams.get('locationId');

  if (!date || !serviceId) {
    return NextResponse.json({ error: 'Missing date or serviceId' }, { status: 400 });
  }

  try {
    const payload = await getPayloadClient();

    // 1. Get Service Duration
    const service = await payload.findByID({
      collection: 'services',
      id: serviceId,
    });

    if (!service) {
      return NextResponse.json({ error: 'Service not found' }, { status: 404 });
    }

    const duration = service.duration || 60; // Default 60 mins

    // 2. Get Available Staff
    // Fetch all active staff
    const staffResult = await payload.find({
        collection: 'staff',
        where: {
            status: { not_equals: 'inactive' }, // Get active and temporarily off (to filter later)
        },
        limit: 100,
    });

    // Fetch approved leave requests for the date
    const leaveRequests = await payload.find({
        collection: 'leave-requests',
        where: {
            and: [
                { status: { equals: 'approved' } },
                { startDate: { less_than_equal: date } },
                { endDate: { greater_than_equal: date } },
            ]
        },
        limit: 100,
    });

    const staffOnLeaveUserIds = leaveRequests.docs.map((lr: any) => typeof lr.staff === 'string' ? lr.staff : lr.staff.id);

    // Filter available staff
    const availableStaff = staffResult.docs.filter((staff: any) => {
        // 1. Check Status
        if (staff.status === 'off' || staff.status === 'inactive') return false;

        // 2. Check Leave Requests
        if (staff.user) {
            const userId = typeof staff.user === 'string' ? staff.user : staff.user.id;
            if (staffOnLeaveUserIds.includes(userId)) return false;
        }

        // 3. Check Location (if provided)
        if (locationId && staff.locations && staff.locations.length > 0) {
             const hasLocation = staff.locations.some((l: any) => (typeof l === 'string' ? l : l.id) === locationId);
             if (!hasLocation) return false;
        }

        return true;
    });

    const maxCapacity = availableStaff.length > 0 ? availableStaff.length : 1; // Fallback to 1 if no staff found (or 0?)
    // If 0 staff, we should probably return 0 slots.
    // But for now let's be safe and assume at least 1 if data is missing, unless we are sure.
    // Actually, if availableStaff is 0, we should return 0 slots.
    
    // 3. Get Existing Bookings for that Date
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const bookings = await payload.find({
      collection: 'bookings',
      where: {
        and: [
          { startTime: { greater_than_equal: startOfDay.toISOString() } },
          { startTime: { less_than_equal: endOfDay.toISOString() } },
          { status: { not_equals: 'cancelled' } },
          // Filter by location if provided
          ...(locationId ? [{ location: { equals: locationId } }] : []),
        ],
      },
    });

    // 4. Generate Slots (9:00 - 19:00)
    const slots: string[] = [];
    const openTime = 9;
    const closeTime = 19;
    const interval = 30; // mins

    for (let hour = openTime; hour < closeTime; hour++) {
      for (let min = 0; min < 60; min += interval) {
        const timeString = `${hour.toString().padStart(2, '0')}:${min.toString().padStart(2, '0')}`;
        
        // Check availability
        // Simple logic: Count bookings that overlap with this slot
        const slotStart = new Date(date);
        slotStart.setHours(hour, min, 0, 0);
        const slotEnd = new Date(slotStart.getTime() + duration * 60000);

        const conflictingBookings = bookings.docs.filter((booking: any) => {
          const bookingStart = new Date(booking.startTime);
          const bookingEnd = new Date(booking.endTime);
          
          // Check overlap
          return (slotStart < bookingEnd && slotEnd > bookingStart);
        });

        if (availableStaff.length > 0 && conflictingBookings.length < availableStaff.length) {
          slots.push(timeString);
        } else if (availableStaff.length === 0) {
            // No staff available -> No slots
        }
      }
    }

    return NextResponse.json({ slots });
  } catch (error) {
    console.error('Error fetching slots:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

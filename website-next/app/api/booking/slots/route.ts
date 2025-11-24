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

    // 2. Get Existing Bookings for that Date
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

    // 3. Generate Slots (9:00 - 19:00)
    const slots: string[] = [];
    const openTime = 9;
    const closeTime = 19;
    const interval = 30; // mins

    for (let hour = openTime; hour < closeTime; hour++) {
      for (let min = 0; min < 60; min += interval) {
        const timeString = `${hour.toString().padStart(2, '0')}:${min.toString().padStart(2, '0')}`;
        
        // Check availability
        // Simple logic: Count bookings that overlap with this slot
        // For now, let's assume max capacity = 3 (3 rooms/staff)
        const slotStart = new Date(date);
        slotStart.setHours(hour, min, 0, 0);
        const slotEnd = new Date(slotStart.getTime() + duration * 60000);

        const conflictingBookings = bookings.docs.filter((booking: any) => {
          const bookingStart = new Date(booking.startTime);
          const bookingEnd = new Date(booking.endTime);
          
          // Check overlap
          return (slotStart < bookingEnd && slotEnd > bookingStart);
        });

        if (conflictingBookings.length < 3) {
          slots.push(timeString);
        }
      }
    }

    return NextResponse.json({ slots });
  } catch (error) {
    console.error('Error fetching slots:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

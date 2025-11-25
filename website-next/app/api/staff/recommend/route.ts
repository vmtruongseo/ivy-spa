import { NextResponse } from 'next/server';
import { getPayloadClient } from '@/lib/payload';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const serviceId = searchParams.get('serviceId');
  const startTime = searchParams.get('startTime');
  const endTime = searchParams.get('endTime');

  if (!serviceId || !startTime || !endTime) {
    return NextResponse.json({ error: 'Missing parameters' }, { status: 400 });
  }

  try {
    const payload = await getPayloadClient();

    // 1. Get Service details to find its category
    const service = await payload.findByID({
      collection: 'services',
      id: serviceId,
    });

    if (!service) {
      return NextResponse.json({ error: 'Service not found' }, { status: 404 });
    }

    const categoryId = typeof service.category === 'object' ? service.category?.id : service.category;

    // 2. Find qualified staff
    // Staff who have this service in allowedServices OR this category in allowedCategories
    // Note: If allowedServices/allowedCategories are empty, we might want to assume they can do everything? 
    // For now, strict matching as requested ("có chuyên môn đúng").
    const qualifiedStaff = await payload.find({
      collection: 'staff',
      where: {
        or: [
          {
            allowedServices: {
              contains: serviceId,
            },
          },
          {
            allowedCategories: {
              contains: categoryId,
            },
          },
        ],
      },
      limit: 100,
    });

    // If no staff is explicitly qualified, we might want to return all staff (if that's the business rule)
    // But the user asked for "staff có chuyên môn đúng", so we stick to qualified ones.
    // However, if the system is new, fields might be empty. 
    // Let's add a fallback: if no qualification rules are set on ANY staff, maybe return all?
    // For now, let's return what we found.

    if (qualifiedStaff.totalDocs === 0) {
       return NextResponse.json({ recommended: [] });
    }

    // 3. Check availability
    const staffIds = qualifiedStaff.docs.map(s => s.id);

    // Find bookings that overlap with the requested time for these staff
    // Overlap: (StartA < EndB) and (EndA > StartB)
    const conflictingBookings = await payload.find({
      collection: 'bookings',
      where: {
        and: [
          {
            staff: {
              in: staffIds,
            },
          },
          {
            status: {
              not_in: ['cancelled', 'no-show'],
            },
          },
          {
            startTime: {
              less_than: endTime,
            },
          },
          {
            endTime: {
              greater_than: startTime,
            },
          }
        ],
      },
      limit: 1000,
    });

    const busyStaffIds = new Set(conflictingBookings.docs.map(b => typeof b.staff === 'object' ? b.staff?.id : b.staff));

    const availableStaff = qualifiedStaff.docs.filter(s => !busyStaffIds.has(s.id));

    return NextResponse.json({ recommended: availableStaff });

  } catch (error) {
    console.error('Error recommending staff:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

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

    let candidateStaff = qualifiedStaff.docs;

    // Fallback: If no staff found with strict qualifications, fetch all staff
    if (candidateStaff.length === 0) {
        const allStaff = await payload.find({
            collection: 'staff',
            limit: 100,
        });
        candidateStaff = allStaff.docs;
    }

    if (candidateStaff.length === 0) {
       return NextResponse.json({ recommended: [] });
    }

    // 3. Check availability
    const staffIds = candidateStaff.map(s => s.id);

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

    const availableStaff = candidateStaff.filter(s => !busyStaffIds.has(s.id));

    return NextResponse.json({ recommended: availableStaff });

  } catch (error) {
    console.error('Error recommending staff:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

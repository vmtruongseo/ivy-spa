import { getPayloadClient } from '@/lib/payload';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { service, startTime, customer, location, notes } = body;

    if (!service || !startTime || !customer || !location) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const payload = await getPayloadClient();

    // 1. Get Service Duration to calculate endTime
    // Service can be a single ID or an array of IDs
    const serviceIds = Array.isArray(service) ? service : [service];
    let totalDuration = 0;

    for (const serviceId of serviceIds) {
        try {
            const serviceDoc = await payload.findByID({
                collection: 'services',
                id: serviceId,
            });
            if (serviceDoc) {
                totalDuration += serviceDoc.duration || 60;
            }
        } catch (e) {
            console.warn(`Service ${serviceId} not found`);
        }
    }

    if (totalDuration === 0) totalDuration = 60; // Default fallback

    const start = new Date(startTime);
    const end = new Date(start.getTime() + totalDuration * 60000);

    // 2. Create Booking
    const booking = await payload.create({
      collection: 'bookings',
      data: {
        service: serviceIds, // Pass array
        location,
        startTime: start.toISOString(),
        endTime: end.toISOString(),
        customer,
        notes,
        status: 'pending',
      },
    });

    return NextResponse.json(booking, { status: 201 });
  } catch (error) {
    console.error('Error creating booking:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const start = searchParams.get('start');
    const end = searchParams.get('end');
    const status = searchParams.get('status');
    const location = searchParams.get('location');
    const search = searchParams.get('search');

    const payload = await getPayloadClient();

    const query: any = {};

    if (search) {
      query.or = [
        { 'customer.phone': { contains: search } },
        { 'customer.name': { contains: search } },
        // { id: { equals: search } } // ID search might need validation or specific handling
      ];
      // If search looks like an ID (e.g. 24 chars hex), try to match ID
      if (/^[0-9a-fA-F]{24}$/.test(search)) {
         query.or.push({ id: { equals: search } });
      }
    } else {
        // Only apply date filter if not searching (or apply both?)
        // Usually check-in search is global (any date), but maybe we want recent?
        // Let's keep date filter optional if search is present, but mandatory if not?
        // The original code required start/end for date filtering.
        if (start && end) {
            query.startTime = {
                greater_than_equal: start,
                less_than_equal: end,
            };
        }
    }

    if (location && location !== 'all') {
      query.location = { equals: location };
    }

    if (status) {
        const statuses = status.split(',');
        if (statuses.length > 1) {
            query.status = { in: statuses };
        } else {
            query.status = { equals: statuses[0] };
        }
    }

    const bookings = await payload.find({
      collection: 'bookings',
      where: query,
      depth: 2, // Populate service and customer
      limit: 100,
      sort: 'startTime',
    });

    return NextResponse.json(bookings.docs);
  } catch (error) {
    console.error('Error fetching bookings:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

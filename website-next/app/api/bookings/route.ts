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
    const serviceDoc = await payload.findByID({
      collection: 'services',
      id: service,
    });

    if (!serviceDoc) {
      return NextResponse.json({ error: 'Service not found' }, { status: 404 });
    }

    const duration = serviceDoc.duration || 60;
    const start = new Date(startTime);
    const end = new Date(start.getTime() + duration * 60000);

    // 2. Create Booking
    const booking = await payload.create({
      collection: 'bookings',
      data: {
        service,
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

    const payload = await getPayloadClient();

    const query: any = {};

    if (start && end) {
      query.startTime = {
        greater_than_equal: start,
        less_than_equal: end,
      };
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

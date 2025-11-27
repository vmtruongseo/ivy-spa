import { getPayloadClient } from '@/lib/payload';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  try {
    const payload = await getPayloadClient();
    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status');
    const bookingId = searchParams.get('booking');
    const location = searchParams.get('location');

    const query: any = {
      collection: 'orders',
      depth: 1,
      sort: '-createdAt',
    };

    const where: any = {};
    if (status) {
      where.status = { equals: status };
    }
    if (bookingId) {
      where.booking = { equals: bookingId };
    }
    if (location && location !== 'all') {
      where.location = { equals: location };
    }

    if (Object.keys(where).length > 0) {
      query.where = where;
    }

    const orders = await payload.find(query);

    return NextResponse.json(orders.docs);
  } catch (error) {
    console.error('Error fetching orders:', error);
    return NextResponse.json({ error: 'Failed to fetch orders' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const payload = await getPayloadClient();
    const body = await req.json();

    const { items, customerInfo, total, booking, location, source, affiliateCode, utm } = body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: 'Items are required' }, { status: 400 });
    }

    if (!customerInfo || !customerInfo.fullName || !customerInfo.phone) {
      return NextResponse.json({ error: 'Customer info (name, phone) is required' }, { status: 400 });
    }

    let locationId = location;

    // If location is not provided but booking is, try to get location from booking
    if (!locationId && booking) {
        const bookingDoc = await payload.findByID({
            collection: 'bookings',
            id: booking,
        });
        if (bookingDoc && bookingDoc.location) {
            locationId = typeof bookingDoc.location === 'object' ? bookingDoc.location.id : bookingDoc.location;
        }
    }

    // If still no location, fetch the first one (fallback)
    if (!locationId) {
        const locations = await payload.find({
            collection: 'locations',
            limit: 1,
        });
        if (locations.docs.length > 0) {
            locationId = locations.docs[0].id;
        } else {
             return NextResponse.json({ error: 'No location found. Please create a location first.' }, { status: 400 });
        }
    }

    // Create the order
    const order = await payload.create({
      collection: 'orders',
      data: {
        status: 'pending',
        location: locationId,
        source: source || 'customer',
        affiliateCode,
        utm,
        items: items.map((item: any) => ({
          type: item.type,
          service: item.type === 'service' ? item.id : undefined,
          product: item.type === 'product' ? item.id : undefined,
          quantity: item.quantity,
          price: item.price,
        })),
        total: total,
        customerInfo: {
          fullName: customerInfo.fullName,
          phone: customerInfo.phone,
          email: customerInfo.email,
          address: customerInfo.address,
        },
        booking: booking, // Link to booking
      },
    });

    // If booking ID is present, update booking status to 'completed'
    if (booking) {
        try {
            await payload.update({
                collection: 'bookings',
                id: booking,
                data: {
                    status: 'completed',
                },
            });
        } catch (err) {
            console.error('Failed to update booking status:', err);
            // Don't fail the order creation if booking update fails, but log it
        }
    }

    return NextResponse.json(order, { status: 201 });
  } catch (error) {
    console.error('Error creating order:', error);
    return NextResponse.json({ error: 'Failed to create order' }, { status: 500 });
  }
}

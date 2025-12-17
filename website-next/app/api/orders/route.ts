import { getPayloadClient } from '@/lib/payload';
import { NextRequest, NextResponse } from 'next/server';
import { TrackingService } from '@/modules/marketing/actions/tracking';
import { Order } from '@/payload-types';

export async function GET(req: NextRequest) {
  try {
    const payload = await getPayloadClient();
    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status');
    const bookingId = searchParams.get('booking');
    const location = searchParams.get('location');
    const date = searchParams.get('date');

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
    if (date) {
      const startOfDay = new Date(date + 'T00:00:00.000Z').toISOString();
      const endOfDay = new Date(date + 'T23:59:59.999Z').toISOString();
      where.createdAt = {
        greater_than_equal: startOfDay,
        less_than_equal: endOfDay,
      };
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

    const { items, customerInfo, total, booking, location, source, affiliateCode, utm, paymentMethod } = body;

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

    // Map payment method
    let finalPaymentMethod = paymentMethod;

    // If paymentMethod is a legacy string (cash, banking), look up the corresponding PaymentMethod ID
    if (typeof paymentMethod === 'string' && !paymentMethod.match(/^[0-9a-fA-F]{24}$/)) {
        let typeToFind = 'cod'; // Default to COD for 'cash'
        if (paymentMethod === 'banking') typeToFind = 'bank_transfer';
        
        const methods = await payload.find({
            collection: 'payment-methods',
            where: {
                type: { equals: typeToFind },
                enabled: { equals: true }
            },
            limit: 1,
        });

        if (methods.docs.length > 0) {
            finalPaymentMethod = methods.docs[0].id;
        } else {
            // If no payment method found, we can't proceed with a relationship field
            // However, for bootstrapping, we might want to allow it or fail gracefully
            console.warn(`Payment method '${paymentMethod}' not found in database. Order creation might fail.`);
            // We'll let it fail at the payload.create step if validation enforces it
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
        paymentMethod: finalPaymentMethod,
        shippingMethod: body.shippingMethod, // Pass shipping method if present
        notes: customerInfo.note,
        items: items.map((item: any) => ({
          type: item.type,
          service: item.type === 'service' ? item.id : undefined,
          product: item.type === 'product' ? item.id : undefined,
          package: item.type === 'package' ? item.id : undefined,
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
      } as any,
    });

    // Track Purchase (Async, don't block response)
    TrackingService.trackPurchase(order as unknown as Order, {
      ip: req.headers.get('x-forwarded-for') || '127.0.0.1',
      userAgent: req.headers.get('user-agent') || undefined,
      url: req.url
    }).catch(err => console.error('Tracking Error:', err));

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

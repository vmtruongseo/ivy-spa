import { getPayloadClient } from '@/lib/payload';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const payload = await getPayloadClient();
    
    const [paymentMethods, shippingMethods] = await Promise.all([
      payload.find({
        collection: 'payment-methods',
        where: { enabled: { equals: true } },
        sort: 'name',
      }),
      payload.find({
        collection: 'shipping-methods',
        where: { enabled: { equals: true } },
        sort: 'rate',
      })
    ]);

    return NextResponse.json({
      paymentMethods: paymentMethods.docs,
      shippingMethods: shippingMethods.docs
    });
  } catch (error) {
    console.error('Error fetching checkout config:', error);
    return NextResponse.json({ error: 'Failed to fetch configuration' }, { status: 500 });
  }
}

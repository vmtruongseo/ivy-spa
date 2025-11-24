import { getPayloadClient } from '@/lib/payload';
import { NextResponse } from 'next/server';
import { headers } from 'next/headers';

export async function POST(request: Request) {
  try {
    const payload = await getPayloadClient();
    const { subscription, userAgent, platform } = await request.json();

    // Get current user
    const { user } = await payload.auth({ headers: await headers() });

    if (!user) {
       return NextResponse.json({ error: 'You must be logged in to subscribe to notifications.' }, { status: 401 });
    }

    if (!subscription || !subscription.endpoint) {
      return NextResponse.json({ error: 'Invalid subscription' }, { status: 400 });
    }

    // Check if subscription already exists
    const existing = await payload.find({
      collection: 'push-subscriptions',
      where: {
        'endpoint': {
          equals: subscription.endpoint,
        },
      },
    });

    if (existing.docs.length > 0) {
      // Update existing if needed (e.g. last active)
      // Ensure user is updated if they switched accounts on same device
      if (existing.docs[0].user !== user.id) {
          await payload.update({
              collection: 'push-subscriptions',
              id: existing.docs[0].id,
              data: { user: user.id }
          });
      }
      return NextResponse.json({ message: 'Subscription already exists', id: existing.docs[0].id });
    }

    // Create new subscription
    const newSub = await payload.create({
      collection: 'push-subscriptions',
      data: {
        user: user.id,
        endpoint: subscription.endpoint,
        keys: subscription.keys,
        userAgent: userAgent || 'Unknown',
        platform: platform || 'Unknown',
        active: true,
      },
    });

    return NextResponse.json({ message: 'Subscribed successfully', id: newSub.id });
  } catch (error) {
    console.error('Subscription error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

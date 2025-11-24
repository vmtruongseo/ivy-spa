import { getPayload } from 'payload';
import configPromise from '@payload-config';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { notificationId } = await req.json();

    if (!notificationId) {
      return NextResponse.json({ error: 'Missing notificationId' }, { status: 400 });
    }

    const payload = await getPayload({ config: configPromise });

    // Find the notification to get current clicks
    const notification = await payload.findByID({
      collection: 'notifications',
      id: notificationId,
    });

    if (!notification) {
      return NextResponse.json({ error: 'Notification not found' }, { status: 404 });
    }

    // Increment clicks
    await payload.update({
      collection: 'notifications',
      id: notificationId,
      data: {
        clicks: (notification.clicks || 0) + 1,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to track notification click:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

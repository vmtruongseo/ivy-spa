import { getPayloadClient } from '@/lib/payload';
import { NextResponse } from 'next/server';
import { sendPushNotification } from '@/modules/core/tasks/sendPushNotification';

export async function POST(request: Request) {
  try {
    const payload = await getPayloadClient();
    const { subscriptionId, title, body } = await request.json();

    if (!subscriptionId) {
      return NextResponse.json({ error: 'Missing subscriptionId' }, { status: 400 });
    }

    const sub = await payload.findByID({
      collection: 'push-subscriptions',
      id: subscriptionId,
    });

    if (!sub) {
      return NextResponse.json({ error: 'Subscription not found' }, { status: 404 });
    }

    const notificationPayload = {
      title: title || 'Test Notification',
      body: body || 'This is a test notification from IVY Spa',
      icon: '/icon-192x192.png',
      badge: '/badge-72x72.png',
      url: '/',
    };

    const result = await sendPushNotification(
      {
        endpoint: sub.endpoint,
        keys: sub.keys,
      },
      notificationPayload
    );

    if (result?.success) {
        // Log notification
        await payload.create({
            collection: 'notifications',
            data: {
                title: notificationPayload.title,
                body: notificationPayload.body,
                type: 'system',
                status: 'sent',
                targetType: 'user',
                targetUsers: [sub.user], // Assuming sub.user is the user ID
                sentAt: new Date().toISOString(),
            }
        })
      return NextResponse.json({ message: 'Notification sent successfully' });
    } else {
      return NextResponse.json({ error: 'Failed to send notification', details: result?.error }, { status: 500 });
    }
  } catch (error) {
    console.error('Test notification error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

import webpush from 'web-push';

export const sendPushNotification = async (subscription: any, payload: any) => {
  if (!process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || !process.env.VAPID_PRIVATE_KEY) {
    console.warn('VAPID keys not configured. Skipping push notification.');
    return { success: false, error: 'VAPID keys not configured' };
  }

  webpush.setVapidDetails(
    'mailto:admin@ivybeautyandspa.ca',
    process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY,
    process.env.VAPID_PRIVATE_KEY
  );

  try {
    await webpush.sendNotification(subscription, JSON.stringify(payload));
    return { success: true };
  } catch (error) {
    console.error('Push failed:', error);
    return { success: false, error };
  }
};

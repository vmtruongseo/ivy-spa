
import { getPayloadClient } from '@/lib/payload';

async function testSubscription() {
  const payload = await getPayloadClient();
  
  console.log('Creating test subscription...');
  
  try {
    // 1. Create a dummy user if needed (or use existing)
    const users = await payload.find({ collection: 'users', limit: 1 });
    let userId = users.docs[0]?.id;
    
    if (!userId) {
        const user = await payload.create({
            collection: 'users',
            data: {
                email: 'test-sub@example.com',
                password: 'password123',
                name: 'Test Subscriber',
                roles: ['customer']
            }
        });
        userId = user.id;
    }

    // 2. Create a dummy subscription
    const sub = await payload.create({
      collection: 'push-subscriptions',
      data: {
        user: userId,
        endpoint: 'https://fcm.googleapis.com/fcm/send/test-endpoint-' + Date.now(),
        keys: {
            p256dh: 'test-key',
            auth: 'test-auth'
        },
        userAgent: 'Test Script',
        platform: 'desktop',
        active: true
      }
    });

    console.log('Successfully created subscription:', sub.id);
    console.log('You can now check /admin/collections/push-subscriptions');
    
  } catch (error) {
    console.error('Error creating subscription:', error);
  }
  
  process.exit(0);
}

testSubscription();

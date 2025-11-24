
import { getPayloadClient } from '@/lib/payload';

async function seedNotifications() {
  const payload = await getPayloadClient();
  
  console.log('Seeding default notifications...');
  
  const notifications = [
    {
      title: 'Welcome to IVY Spa',
      body: 'Thank you for joining us! Explore our services and book your first appointment.',
      type: 'system',
      targetType: 'broadcast',
      status: 'sent',
      sentAt: new Date().toISOString(),
    },
    {
      title: 'Summer Promotion ☀️',
      body: 'Get 20% off all facial treatments this week!',
      type: 'marketing',
      targetType: 'broadcast',
      status: 'sent',
      sentAt: new Date(Date.now() - 86400000).toISOString(), // Yesterday
    },
    {
      title: 'System Maintenance',
      body: 'The system will be down for maintenance on Sunday at 2 AM.',
      type: 'system',
      targetType: 'role',
      targetRoles: ['staff', 'manager'],
      status: 'sent',
      sentAt: new Date(Date.now() - 172800000).toISOString(), // 2 days ago
    }
  ];

  for (const notif of notifications) {
    await payload.create({
      collection: 'notifications',
      data: notif as any,
    });
  }

  console.log('Seeded 3 notifications.');
  process.exit(0);
}

seedNotifications();

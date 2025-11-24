import { getPayload } from 'payload';
import configPromise from '@payload-config';
import { NextResponse } from 'next/server';
import { NotificationService } from '@/modules/core/services/NotificationService';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  // Security check: Verify CRON_SECRET if present
  const authHeader = req.headers.get('authorization');
  if (process.env.CRON_SECRET && authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const payload = await getPayload({ config: configPromise });
  const now = new Date();
  const oneHourLater = new Date(now.getTime() + 60 * 60 * 1000);
  const twentyFourHoursLater = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  
  // Window of +/- 30 mins to catch bookings if cron runs hourly
  const windowMs = 35 * 60 * 1000; 

  try {
    // 1. Check 24h Reminders
    const bookings24h = await payload.find({
      collection: 'bookings',
      where: {
        and: [
          { status: { equals: 'confirmed' } },
          { reminder24hSent: { equals: false } },
          { startTime: { greater_than: new Date(twentyFourHoursLater.getTime() - windowMs).toISOString() } },
          { startTime: { less_than: new Date(twentyFourHoursLater.getTime() + windowMs).toISOString() } },
        ]
      },
      depth: 1,
    });

    // 2. Check 1h Reminders
    const bookings1h = await payload.find({
      collection: 'bookings',
      where: {
        and: [
          { status: { equals: 'confirmed' } },
          { reminder1hSent: { equals: false } },
          { startTime: { greater_than: new Date(oneHourLater.getTime() - windowMs).toISOString() } },
          { startTime: { less_than: new Date(oneHourLater.getTime() + windowMs).toISOString() } },
        ]
      },
      depth: 1,
    });

    const service = new NotificationService(payload);
    const results = [];

    // Process 24h
    for (const booking of bookings24h.docs) {
        if (typeof booking.customer === 'object' && booking.customer && 'id' in booking.customer) {
             await service.send(
                'Upcoming Appointment',
                `You have an appointment tomorrow at ${new Date(booking.startTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}.`,
                'system',
                { userIds: [booking.customer.id as string] },
                { url: `/account/bookings/${booking.id}` }
            );
            
            await payload.update({
                collection: 'bookings',
                id: booking.id,
                data: { reminder24hSent: true }
            });
            results.push({ id: booking.id, type: '24h' });
        }
    }

    // Process 1h
    for (const booking of bookings1h.docs) {
        if (typeof booking.customer === 'object' && booking.customer && 'id' in booking.customer) {
             await service.send(
                'Appointment Reminder',
                `Your appointment is in 1 hour. See you soon!`,
                'system',
                { userIds: [booking.customer.id as string] },
                { url: `/account/bookings/${booking.id}` }
            );
            
            await payload.update({
                collection: 'bookings',
                id: booking.id,
                data: { reminder1hSent: true }
            });
            results.push({ id: booking.id, type: '1h' });
        }
    }

    // 3. Re-booking Prompts
    // Fetch services with frequency set
    const servicesWithFrequency = await payload.find({
      collection: 'services',
      where: {
        frequency: { greater_than: 0 },
      },
      limit: 100,
    });

    for (const srv of servicesWithFrequency.docs) {
      if (!srv.frequency) continue;
      
      const weeksAgo = srv.frequency;
      const targetDate = new Date(now.getTime() - weeksAgo * 7 * 24 * 60 * 60 * 1000);
      const windowStart = new Date(targetDate.getTime() - 24 * 60 * 60 * 1000); // -1 day
      const windowEnd = new Date(targetDate.getTime() + 24 * 60 * 60 * 1000);   // +1 day

      const bookingsToRemind = await payload.find({
        collection: 'bookings',
        where: {
          and: [
            { status: { equals: 'completed' } },
            { service: { equals: srv.id } },
            { rebookingReminderSent: { equals: false } },
            { startTime: { greater_than: windowStart.toISOString() } },
            { startTime: { less_than: windowEnd.toISOString() } },
          ],
        },
        depth: 1,
      });

      for (const booking of bookingsToRemind.docs) {
        if (typeof booking.customer === 'object' && booking.customer && 'id' in booking.customer) {
          await service.send(
            'Time to Refresh? ✨',
            `It's been ${weeksAgo} weeks since your last ${srv.name}. Book your next session to maintain your glow!`,
            'marketing',
            { userIds: [booking.customer.id as string] },
            { url: `/services/${srv.slug || ''}` }
          );

          await payload.update({
            collection: 'bookings',
            id: booking.id,
            data: { rebookingReminderSent: true },
          });
          results.push({ id: booking.id, type: 'rebooking' });
        }
      }
    }

    // 4. Birthday Wishes
    // Fetch users with DOB
    const usersWithDob = await payload.find({
      collection: 'users',
      where: {
        dob: { exists: true },
      },
      limit: 1000, // Batching recommended for large user bases
    });

    const todayMonth = now.getMonth();
    const todayDate = now.getDate();
    const currentYear = now.getFullYear();

    for (const user of usersWithDob.docs) {
      if (!user.dob) continue;
      const dob = new Date(user.dob);
      
      // Check if birthday is today
      if (dob.getMonth() === todayMonth && dob.getDate() === todayDate) {
        // Check if already sent this year
        const lastSent = user.lastBirthdayWishSent ? new Date(user.lastBirthdayWishSent) : null;
        if (!lastSent || lastSent.getFullYear() !== currentYear) {
          
          await service.send(
            'Happy Birthday! 🎂',
            `Wishing you a wonderful birthday! Enjoy a special treat on us.`,
            'marketing',
            { userIds: [user.id] },
            { url: '/promotions' }
          );

          await payload.update({
            collection: 'users',
            id: user.id,
            data: { lastBirthdayWishSent: now.toISOString() },
          });
          results.push({ id: user.id, type: 'birthday' });
        }
      }
    }

    // 5. Scheduled (One-time) Notifications
    const scheduledNotifications = await payload.find({
      collection: 'notifications',
      where: {
        and: [
          { status: { equals: 'scheduled' } },
          { 'scheduling.type': { not_equals: 'recurring' } },
          { 'scheduling.scheduledFor': { less_than_equal: now.toISOString() } },
        ],
      },
    });

    for (const notification of scheduledNotifications.docs) {
      // Update status to sent - this will trigger the afterChange hook to dispatch
      await payload.update({
        collection: 'notifications',
        id: notification.id,
        data: {
          status: 'sent',
          sentAt: now.toISOString(),
        },
      });
      results.push({ id: notification.id, type: 'scheduled-trigger' });
    }

    // 6. Recurring Notifications
    const recurringNotifications = await payload.find({
      collection: 'notifications',
      where: {
        and: [
          { status: { equals: 'scheduled' } },
          { 'scheduling.type': { equals: 'recurring' } },
          { 'scheduling.scheduledFor': { less_than_equal: now.toISOString() } },
        ],
      },
    });

    for (const notification of recurringNotifications.docs) {
        // Dispatch manually (since we don't change status to 'sent')
        await service.dispatch(notification);
        
        // Calculate next run
        const currentScheduled = new Date(notification.scheduling?.scheduledFor || now);
        let nextScheduled = new Date(currentScheduled);
        
        if (notification.scheduling?.recurrence === 'daily') {
            nextScheduled.setDate(nextScheduled.getDate() + 1);
        } else if (notification.scheduling?.recurrence === 'weekly') {
            nextScheduled.setDate(nextScheduled.getDate() + 7);
        } else if (notification.scheduling?.recurrence === 'monthly') {
            nextScheduled.setMonth(nextScheduled.getMonth() + 1);
        } else {
            // Default to daily if missing
             nextScheduled.setDate(nextScheduled.getDate() + 1);
        }
        
        // Update scheduledFor, keep status as 'scheduled'
        await payload.update({
            collection: 'notifications',
            id: notification.id,
            data: {
                scheduling: {
                    ...notification.scheduling,
                    scheduledFor: nextScheduled.toISOString()
                }
            }
        });
        results.push({ id: notification.id, type: 'recurring-dispatch' });
    }

    return NextResponse.json({ success: true, processed: results.length, details: results });

  } catch (error) {
    console.error('Cron job failed:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

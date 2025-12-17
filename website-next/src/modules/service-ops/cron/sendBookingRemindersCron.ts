
import { Payload } from 'payload';
import { sendBookingEmailTask } from '../tasks/sendBookingEmailTask';

export const sendBookingRemindersCron = async (payload: Payload) => {
  payload.logger.info('Starting sendBookingRemindersCron...');

  const now = new Date();
  
  // --- 24 Hours Reminder ---
  const tomorrowStart = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  const tomorrowEnd = new Date(now.getTime() + 25 * 60 * 60 * 1000); // 1 hour window

  try {
    const bookings24h = await payload.find({
      collection: 'bookings',
      where: {
        and: [
          { startTime: { greater_than_equal: tomorrowStart.toISOString() } },
          { startTime: { less_than_equal: tomorrowEnd.toISOString() } },
          { reminder24hSent: { not_equals: true } },
          { status: { equals: 'confirmed' } }
        ]
      },
      depth: 0,
      limit: 100,
    });

    for (const booking of bookings24h.docs) {
      try {
        // We call the task handler directly or queue it if using a queue system
        // Here we call the handler directly for simplicity, but ideally use payload.jobs.queue
        // Since we don't have the full task queue setup visible, we'll invoke the handler logic via the task definition if possible,
        // or just call the email sending logic. 
        // But sendBookingEmailTask is a TaskConfig.
        // If we are using Payload Cloud Jobs, we would queue it.
        // For now, let's assume we can just run the logic.
        // But wait, sendBookingEmailTask.handler expects { input, req }.
        // We can mock req.
        
        // Better approach: Just use the task if we can queue it.
        // If not, we should extract the logic to a service.
        // But I already put the logic in the task.
        
        // Let's try to queue it if `payload.jobs` exists.
        if (payload.jobs) {
            await payload.jobs.queue({
                task: 'sendBookingEmail',
                input: {
                    bookingId: booking.id,
                    type: 'reminder-24h'
                }
            });
        } else {
            // Fallback: Call handler directly (mocking req)
            // This is risky because req needs payload, user, etc.
            // But we can pass payload in req.
            await (sendBookingEmailTask.handler as any)({
                input: { bookingId: booking.id, type: 'reminder-24h' },
                req: { payload, user: undefined }
            });
        }
        
      } catch (err) {
        payload.logger.error(`Failed to process 24h reminder for booking ${booking.id}: ${err}`);
      }
    }
  } catch (error) {
    payload.logger.error(`Error querying 24h reminders: ${error}`);
  }

  // --- 3 Hours Reminder ---
  const threeHoursStart = new Date(now.getTime() + 3 * 60 * 60 * 1000);
  const threeHoursEnd = new Date(now.getTime() + 4 * 60 * 60 * 1000);

  try {
    const bookings3h = await payload.find({
      collection: 'bookings',
      where: {
        and: [
          { startTime: { greater_than_equal: threeHoursStart.toISOString() } },
          { startTime: { less_than_equal: threeHoursEnd.toISOString() } },
          { reminder3hSent: { not_equals: true } },
          { status: { equals: 'confirmed' } }
        ]
      },
      depth: 0,
      limit: 100,
    });

    for (const booking of bookings3h.docs) {
      try {
        if (payload.jobs) {
            await payload.jobs.queue({
                task: 'sendBookingEmail',
                input: {
                    bookingId: booking.id,
                    type: 'reminder-3h'
                }
            });
        } else {
            await (sendBookingEmailTask.handler as any)({
                input: { bookingId: booking.id, type: 'reminder-3h' },
                req: { payload, user: undefined }
            });
        }
      } catch (err) {
        payload.logger.error(`Failed to process 3h reminder for booking ${booking.id}: ${err}`);
      }
    }
  } catch (error) {
    payload.logger.error(`Error querying 3h reminders: ${error}`);
  }
  
  payload.logger.info('Finished sendBookingRemindersCron.');
};

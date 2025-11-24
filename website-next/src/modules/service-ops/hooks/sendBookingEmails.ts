import { CollectionAfterChangeHook } from 'payload';

export const sendBookingEmails: CollectionAfterChangeHook = async ({
  doc,
  req,
  previousDoc,
  operation,
}) => {
  if (operation === 'update') {
    // 1. Status changed to CONFIRMED -> Queue Confirmation Task
    if (doc.status === 'confirmed' && previousDoc.status !== 'confirmed') {
      try {
        await req.payload.jobs.queue({
          task: 'sendBookingEmail',
          input: {
            bookingId: doc.id,
            type: 'confirmation',
          },
        });
        req.payload.logger.info(`Queued confirmation email for booking ${doc.id}`);
      } catch (error) {
        req.payload.logger.error(`Failed to queue confirmation email for booking ${doc.id}: ${error}`);
      }
    }

    // 2. Status changed to COMPLETED -> Queue Aftercare Task
    if (doc.status === 'completed' && previousDoc.status !== 'completed') {
      try {
        await req.payload.jobs.queue({
          task: 'sendBookingEmail',
          input: {
            bookingId: doc.id,
            type: 'aftercare',
          },
        });
        req.payload.logger.info(`Queued aftercare email for booking ${doc.id}`);
      } catch (error) {
        req.payload.logger.error(`Failed to queue aftercare email for booking ${doc.id}: ${error}`);
      }
    }
  }
};

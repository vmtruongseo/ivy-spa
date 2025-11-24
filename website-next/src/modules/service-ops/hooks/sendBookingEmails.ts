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

    // 2. Status changed to COMPLETED -> Queue Aftercare Task AND Review Request
    if (doc.status === 'completed' && previousDoc.status !== 'completed') {
      try {
        // Aftercare
        await req.payload.jobs.queue({
          task: 'sendBookingEmail',
          input: {
            bookingId: doc.id,
            type: 'aftercare',
          },
        });
        req.payload.logger.info(`Queued aftercare email for booking ${doc.id}`);

        // Review Request
        await req.payload.jobs.queue({
          task: 'sendBookingEmail',
          input: {
            bookingId: doc.id,
            type: 'review',
          },
        });
        req.payload.logger.info(`Queued review request email for booking ${doc.id}`);

      } catch (error) {
        req.payload.logger.error(`Failed to queue emails for booking ${doc.id}: ${error}`);
      }
    }
  }
};

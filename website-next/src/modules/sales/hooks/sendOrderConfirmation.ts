import { CollectionAfterChangeHook } from 'payload';

export const sendOrderConfirmation: CollectionAfterChangeHook = async ({
  doc,
  operation,
  req,
}) => {
  // Only trigger on create
  if (operation === 'create') {
    try {
      await req.payload.jobs.queue({
        task: 'sendOrderConfirmation',
        input: {
          orderId: doc.id,
        },
      });
    } catch (error) {
      req.payload.logger.error(`Failed to queue order confirmation email for order ${doc.id}: ${error}`);
    }
  }

  return doc;
};

import { CollectionAfterChangeHook } from 'payload';

export const sendAftercareInstructions: CollectionAfterChangeHook = async ({
  doc, // full document data
  req, // full express request
  previousDoc, // document data before updating the collection
  operation, // name of the operation ie. 'create', 'update'
}) => {
  if (operation === 'update' && doc.status === 'completed' && previousDoc.status !== 'completed') {
    try {
      req.payload.logger.info(`Sending aftercare instructions for booking ${doc.id}`);

      // 1. Get services from the booking
      const serviceIds = Array.isArray(doc.service) 
        ? doc.service.map((s: any) => typeof s === 'string' ? s : s.id)
        : [typeof doc.service === 'string' ? doc.service : doc.service.id];

      // 2. Find instructions for these services
      // Note: In a real app, we would query the 'treatment-instructions' collection
      // For now, we'll just log the intent
      
      const instructions = await req.payload.find({
        collection: 'treatment-instructions',
        where: {
          service: {
            in: serviceIds,
          },
        },
      });

      if (instructions.docs.length > 0) {
        // 3. Send Email/SMS (Mock)
        const customerEmail = doc.customer?.email;
        if (customerEmail) {
            req.payload.logger.info(`[MOCK] Sending email to ${customerEmail} with ${instructions.docs.length} instructions.`);
            // await sendEmail(...)
        } else {
            req.payload.logger.warn(`No email found for customer in booking ${doc.id}`);
        }
      } else {
        req.payload.logger.info(`No specific aftercare instructions found for services: ${serviceIds.join(', ')}`);
      }

    } catch (error) {
      req.payload.logger.error(`Failed to send aftercare instructions: ${error}`);
    }
  }

  return doc;
};

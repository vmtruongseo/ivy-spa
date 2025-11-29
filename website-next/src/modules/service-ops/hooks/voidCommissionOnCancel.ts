import { CollectionAfterChangeHook } from 'payload';

export const voidCommissionOnCancel: CollectionAfterChangeHook = async ({
  doc, // The Order document
  previousDoc,
  operation,
  req: { payload },
}) => {
  // Only run on update
  if (operation !== 'update') return doc;

  // Check if status changed to 'cancelled' or 'refunded'
  const isCancelled = doc.status === 'cancelled' && previousDoc.status !== 'cancelled';
  const isRefunded = doc.status === 'refunded' && previousDoc.status !== 'refunded';

  if (!isCancelled && !isRefunded) return doc;

  try {
    console.log(`Order ${doc.id} cancelled/refunded. Voiding commissions...`);

    // Find all commission records associated with this order
    const commissions = await payload.find({
      collection: 'commission-records',
      where: {
        order: {
          equals: doc.id,
        },
        status: {
          not_equals: 'voided',
        },
      },
      limit: 100,
    });

    if (commissions.totalDocs > 0) {
      // Update each commission record to 'voided'
      await Promise.all(
        commissions.docs.map(async (comm) => {
          await payload.update({
            collection: 'commission-records',
            id: comm.id,
            data: {
              status: 'voided',
            },
          });
          console.log(`Voided commission ${comm.id} for staff ${typeof comm.staff === 'object' ? comm.staff.id : comm.staff}`);
        })
      );
    }
  } catch (error) {
    console.error('Error voiding commissions:', error);
  }

  return doc;
};

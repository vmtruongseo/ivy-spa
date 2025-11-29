import { CollectionAfterChangeHook } from 'payload';

export const extractTipOnOrder: CollectionAfterChangeHook = async ({
  doc,
  previousDoc,
  req,
  operation,
}) => {
  // Only run on update when status changes to completed
  if (operation === 'update' && doc.status === 'completed' && previousDoc.status !== 'completed') {
    const { payload } = req;

    if (!doc.tips || doc.tips.length === 0) return;

    try {
      // Fetch Global Settings
      const settings = await payload.findGlobal({
        slug: 'tip-settings',
      });

      // Check if tips were already extracted (to avoid duplicates if hook runs multiple times)
      const existingTips = await payload.find({
        collection: 'tip-records',
        where: {
          order: {
            equals: doc.id,
          },
        },
      });

      if (existingTips.totalDocs > 0) return;

      for (const tip of doc.tips) {
        let finalAmount = tip.amount;

        // Apply Digital Tip Fee
        if (tip.method === 'digital') {
            // @ts-ignore
            const feePercent = settings.digitalTipFee || 0;
            if (feePercent > 0) {
                const fee = (tip.amount * feePercent) / 100;
                finalAmount = tip.amount - fee;
            }
        }

        await payload.create({
          collection: 'tip-records',
          data: {
            order: doc.id,
            staff: [tip.staff], // TipRecords expects array of staff
            amount: finalAmount,
            method: tip.method || 'cash', // Default to cash if not specified
            payoutStatus: tip.method === 'digital' ? 'held_by_spa' : 'kept_by_staff',
          },
        });
      }
    } catch (error) {
      console.error('Error extracting tips:', error);
    }
  }
};

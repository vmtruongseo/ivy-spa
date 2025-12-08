import { CollectionAfterChangeHook } from 'payload';

export const deductPackageOnOrder: CollectionAfterChangeHook = async ({
  doc, // full document data
  req, // full express request
  previousDoc, // document data before updating the collection
  operation, // name of the operation ie. 'create', 'update'
}) => {
  // Only run on create or update if status is completed
  if (doc.status !== 'completed') {
    return doc;
  }

  // If updating, check if status changed to completed
  if (operation === 'update' && previousDoc?.status === 'completed') {
    return doc; // Already processed
  }

  const { payload } = req;

  try {
    for (const item of doc.items || []) {
      if (item.isRedemption && item.sourcePackage) {
        const walletId = typeof item.sourcePackage === 'object' ? item.sourcePackage.id : item.sourcePackage;
        const itemId = typeof item.service === 'object' ? item.service.id : item.service; // Assuming redemption is always a service for now

        if (!walletId || !itemId) continue;

        // Fetch the wallet
        const wallet = await payload.findByID({
          collection: 'treatment-courses',
          id: walletId,
        }) as any;

        if (!wallet) continue;

        // Find the item in the wallet
        const walletItems = wallet.items || [];
        const itemIndex = walletItems.findIndex((wi: any) => {
            const wiId = typeof wi.item === 'object' ? wi.item.id : wi.item;
            return wiId === itemId;
        });

        if (itemIndex > -1) {
            // Decrement remaining
            const currentRemaining = walletItems[itemIndex].remaining;
            const newRemaining = Math.max(0, currentRemaining - item.quantity);
            
            walletItems[itemIndex].remaining = newRemaining;

            // Check if wallet is fully used
            const allUsed = walletItems.every((wi: any) => wi.remaining === 0);
            const newStatus = allUsed ? 'completed' : 'active';

            // Update wallet
            await payload.update({
                collection: 'treatment-courses',
                id: walletId,
                data: {
                    items: walletItems,
                    status: newStatus
                } as any
            });
            
            req.payload.logger.info(`Deducted ${item.quantity} of item ${itemId} from wallet ${walletId}`);
        }
      }
    }
  } catch (error) {
    req.payload.logger.error(`Error deducting package items: ${error}`);
  }

  return doc;
};

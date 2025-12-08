import { CollectionAfterChangeHook } from 'payload';

export const receiveStockOnPO: CollectionAfterChangeHook = async ({
  doc,
  previousDoc,
  req: { payload },
  operation,
}) => {
  // Only run on update when status changes to 'received'
  if (operation === 'update' && doc.status === 'received' && previousDoc.status !== 'received') {
    try {
      for (const item of doc.items || []) {
        if (!item.item) continue;
        
        const productId = typeof item.item === 'object' ? item.item.id : item.item;
        const quantity = item.quantity || 0;

        if (quantity > 0) {
            const product = await payload.findByID({
                collection: 'products',
                id: productId,
            });

            if (product) {
                await payload.update({
                    collection: 'products',
                    id: productId,
                    data: {
                        inStock: (product.inStock || 0) + quantity,
                    }
                });
                payload.logger.info(`Received ${quantity} of product ${product.name} (PO: ${doc.poNumber})`);
            }
        }
      }
    } catch (error) {
      payload.logger.error(`Error receiving stock from PO: ${error}`);
    }
  }
  return doc;
};

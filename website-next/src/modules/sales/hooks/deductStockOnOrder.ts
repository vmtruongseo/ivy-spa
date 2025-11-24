import { CollectionAfterChangeHook } from 'payload';

export const deductStockOnOrder: CollectionAfterChangeHook = async ({ doc, previousDoc, req, operation }) => {
  // Only run if status changed to completed
  if (doc.status === 'completed' && (operation === 'create' || previousDoc?.status !== 'completed')) {
    
    if (!doc.items || !Array.isArray(doc.items)) return doc;

    const deductProductStock = async (productId: string, quantityToDeduct: number) => {
        try {
          const product = await req.payload.findByID({
            collection: 'products',
            id: productId,
          });

          if (product && product.manageStock) {
            const currentStock = product.stockQuantity || 0;
            const newStock = currentStock - quantityToDeduct;

            await req.payload.update({
              collection: 'products',
              id: productId,
              data: {
                stockQuantity: newStock,
              },
            });
            
            // Log low stock warning and queue email
            if (product.lowStockThreshold && newStock < product.lowStockThreshold) {
                req.payload.logger.warn(`Low stock alert for product: ${product.name} (Remaining: ${newStock})`);
                
                try {
                  await req.payload.jobs.queue({
                    task: 'sendLowStockEmail',
                    input: {
                      productId: productId,
                      currentStock: newStock,
                    },
                  });
                } catch (jobError) {
                  req.payload.logger.error(`Failed to queue low stock email: ${jobError}`);
                }
            }
          }
        } catch (error) {
          req.payload.logger.error(`Error deducting stock for product ${productId}: ${error}`);
        }
    };

    for (const item of doc.items) {
      // Handle Direct Product Sales
      if (item.type === 'product' && item.product) {
          const productId = typeof item.product === 'object' ? item.product.id : item.product;
          await deductProductStock(productId, item.quantity || 1);
      }
      // Handle Service Consumables
      else if (item.type === 'service' && item.service) {
          const serviceId = typeof item.service === 'object' ? item.service.id : item.service;
          try {
              const service = await req.payload.findByID({
                  collection: 'services',
                  id: serviceId,
              });

              if (service && service.consumables && Array.isArray(service.consumables)) {
                  for (const consumable of service.consumables) {
                      if (consumable.product) {
                          const consumableProductId = typeof consumable.product === 'object' ? consumable.product.id : consumable.product;
                          const totalDeduction = (consumable.quantity || 1) * (item.quantity || 1);
                          await deductProductStock(consumableProductId, totalDeduction);
                      }
                  }
              }
          } catch (error) {
              req.payload.logger.error(`Error processing consumables for service ${serviceId}: ${error}`);
          }
      }
    }
  }
  return doc;
};

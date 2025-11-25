import { CollectionAfterChangeHook } from 'payload';

export const deductStockOnOrder: CollectionAfterChangeHook = async ({ doc, previousDoc, req, operation }) => {
  // Only run if status changed to completed
  if (doc.status === 'completed' && (operation === 'create' || previousDoc?.status !== 'completed')) {
    
    if (!doc.items || !Array.isArray(doc.items)) return doc;
    if (!doc.location) {
        req.payload.logger.warn(`Order ${doc.id} completed without location. Cannot deduct stock.`);
        return doc;
    }

    const locationId = typeof doc.location === 'object' ? doc.location.id : doc.location;

    for (const item of doc.items) {
        if (item.type === 'product' && item.product) {
            try {
                const productId = typeof item.product === 'object' ? item.product.id : item.product;
                
                // 1. Get Product to find linked InventoryItem
                const product = await req.payload.findByID({
                    collection: 'products',
                    id: productId,
                });

                if (!product.inventoryItem) {
                    req.payload.logger.warn(`Product ${product.name} has no linked Inventory Item. Skipping stock deduction.`);
                    continue;
                }

                const inventoryItemId = typeof product.inventoryItem === 'object' ? product.inventoryItem.id : product.inventoryItem;
                const quantityToDeduct = item.quantity || 1;

                // 2. Find StockLevel for this Location + Item
                const { docs: stockLevels } = await req.payload.find({
                    collection: 'stock-levels',
                    where: {
                        and: [
                            { location: { equals: locationId } },
                            { item: { equals: inventoryItemId } }
                        ]
                    },
                    limit: 1,
                });

                if (stockLevels.length > 0) {
                    // Update existing StockLevel
                    const stockLevel = stockLevels[0];
                    const newQuantity = (stockLevel.quantity || 0) - quantityToDeduct;

                    await req.payload.update({
                        collection: 'stock-levels',
                        id: stockLevel.id,
                        data: {
                            quantity: newQuantity,
                        },
                    });

                    // Check Low Stock
                    if (stockLevel.minThreshold && newQuantity < stockLevel.minThreshold) {
                        req.payload.logger.warn(`Low stock alert for item ${inventoryItemId} at location ${locationId}`);
                    }

                } else {
                    // Create new StockLevel (negative stock?)
                    await req.payload.create({
                        collection: 'stock-levels',
                        data: {
                            location: locationId,
                            item: inventoryItemId,
                            quantity: -quantityToDeduct,
                            minThreshold: 10,
                        },
                    });
                }

            } catch (error) {
                req.payload.logger.error(`Error deducting stock for order item: ${error}`);
            }
        }
    }
  }
  return doc;
};

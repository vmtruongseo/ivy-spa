import { CollectionAfterChangeHook } from 'payload';

export const syncProductStock: CollectionAfterChangeHook = async ({ doc, req }) => {
  // If no item is linked, we can't sync
  if (!doc.item) return doc;

  const inventoryItemId = typeof doc.item === 'object' ? doc.item.id : doc.item;

  try {
    // 1. Sum all stock levels for this inventory item across all locations
    const stockLevels = await req.payload.find({
      collection: 'stock-levels',
      where: {
        item: {
          equals: inventoryItemId,
        },
      },
      limit: 0, // Get all records
      depth: 0, // Optimization: don't populate relations
    });

    const totalStock = stockLevels.docs.reduce((sum, stock) => sum + (stock.quantity || 0), 0);

    // 2. Find the product(s) linked to this inventory item
    const products = await req.payload.find({
      collection: 'products',
      where: {
        inventoryItem: {
          equals: inventoryItemId,
        },
      },
      limit: 0,
    });

    // 3. Update each product's stockQuantity
    if (products.docs.length > 0) {
      await Promise.all(products.docs.map(async (product) => {
        // Only update if the value is different to avoid infinite loops (though unlikely here)
        if (product.stockQuantity !== totalStock) {
          await req.payload.update({
            collection: 'products',
            id: product.id,
            data: {
              stockQuantity: totalStock,
            },
          });
        }
      }));
    }
  } catch (error) {
    req.payload.logger.error(`Error syncing product stock for item ${inventoryItemId}: ${error}`);
  }

  return doc;
};

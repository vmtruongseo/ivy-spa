import { CollectionAfterChangeHook } from 'payload';

export const syncProductStock: CollectionAfterChangeHook = async ({ doc, req }) => {
  // If no item is linked, we can't sync
  if (!doc.item) return doc;

  const productId = typeof doc.item === 'object' ? doc.item.id : doc.item;

  try {
    // 1. Sum all stock levels for this product across all locations
    const stockLevels = await req.payload.find({
      collection: 'stock-levels',
      where: {
        item: {
          equals: productId,
        },
      },
      limit: 0, // Get all records
      depth: 0, // Optimization: don't populate relations
    });

    const totalStock = stockLevels.docs.reduce((sum: number, stock: any) => sum + (stock.quantity || 0), 0);

    // 2. Update the product's stockQuantity and inStock status
    await req.payload.update({
        collection: 'products',
        id: productId,
        data: {
            stockQuantity: totalStock,
            inStock: totalStock > 0,
        },
    });

  } catch (error) {
    req.payload.logger.error(`Error syncing product stock: ${error}`);
  }

  return doc;
};

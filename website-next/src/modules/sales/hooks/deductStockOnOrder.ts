import { CollectionAfterChangeHook, Payload } from 'payload';

async function deductProductStock(payload: Payload, locationId: string, productId: string, quantityToDeduct: number) {
    try {
        // 1. Get Product to find linked InventoryItem
        const product = await payload.findByID({
            collection: 'products',
            id: productId,
        });

        if (!product.inventoryItem) {
            payload.logger.warn(`Product ${product.name} has no linked Inventory Item. Skipping stock deduction.`);
            return;
        }

        const inventoryItemId = typeof product.inventoryItem === 'object' ? product.inventoryItem.id : product.inventoryItem;

        // 2. Find StockLevel for this Location + Item
        const { docs: stockLevels } = await payload.find({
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

            await payload.update({
                collection: 'stock-levels',
                id: stockLevel.id,
                data: {
                    quantity: newQuantity,
                },
            });

            // Check Low Stock
            if (stockLevel.minThreshold && newQuantity < stockLevel.minThreshold) {
                payload.logger.warn(`Low stock alert for item ${inventoryItemId} at location ${locationId}`);
            }

        } else {
            // Create new StockLevel (negative stock?)
            await payload.create({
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
        payload.logger.error(`Error deducting stock for product ${productId}: ${error}`);
    }
}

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
        // CASE A: Direct Product
        if (item.type === 'product' && item.product) {
            const productId = typeof item.product === 'object' ? item.product.id : item.product;
            const quantity = item.quantity || 1;
            await deductProductStock(req.payload, locationId, productId, quantity);
        }

        // CASE B: Package containing Products
        if (item.type === 'package' && item.package) {
             const packageId = typeof item.package === 'object' ? item.package.id : item.package;
             const pkg = await req.payload.findByID({ collection: 'packages' as any, id: packageId });
             
             if (pkg.items) {
                 for (const pkgItem of pkg.items) {
                     // Check for Product items in the package
                     if (pkgItem.item && pkgItem.item.relationTo === 'products') {
                         const productId = typeof pkgItem.item.value === 'object' ? pkgItem.item.value.id : pkgItem.item.value;
                         const countPerPackage = pkgItem.quantity || 1;
                         const totalQuantity = countPerPackage * (item.quantity || 1);
                         
                         await deductProductStock(req.payload, locationId, productId, totalQuantity);
                     }
                 }
             }
        }
    }
  }

  return doc;
};

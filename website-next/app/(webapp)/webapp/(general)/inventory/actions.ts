'use server'

import { getPayloadClient } from "@/lib/payload";
import { revalidatePath } from "next/cache";

export async function syncProductsToInventory() {
  const payload = await getPayloadClient();

  try {
    // 1. Fetch all products and locations
    const { docs: products } = await payload.find({
      collection: 'products',
      limit: 1000,
    });

    const { docs: locations } = await payload.find({
      collection: 'locations',
      limit: 100,
    });

    let createdItems = 0;
    let createdStockLevels = 0;

    for (const product of products) {
      let inventoryItemId = (product.inventoryItem as any)?.id || product.inventoryItem;

      // 2. If product has no linked inventory item, create one
      if (!inventoryItemId) {
        // Check if one exists with same SKU (slug)
        const { docs: existingItems } = await payload.find({
          collection: 'inventory-items',
          where: {
            sku: { equals: product.slug },
          },
        });

        if (existingItems.length > 0) {
          inventoryItemId = existingItems[0].id;
        } else {
          // Create new Inventory Item
          const newItem = await payload.create({
            collection: 'inventory-items',
            data: {
              name: product.name,
              sku: product.slug || `SKU-${product.id}`,
              type: 'retail',
              unit: 'pcs',
              costPrice: 0, // Default
            },
          });
          inventoryItemId = newItem.id;
          createdItems++;
        }

        // Link back to Product
        await payload.update({
          collection: 'products',
          id: product.id,
          data: {
            inventoryItem: inventoryItemId,
          },
        });
      }

      // 3. Ensure Stock Levels exist for all locations
      if (inventoryItemId) {
        for (const location of locations) {
          const { docs: existingStock } = await payload.find({
            collection: 'stock-levels',
            where: {
              and: [
                { item: { equals: inventoryItemId } },
                { location: { equals: location.id } },
              ],
            },
          });

          if (existingStock.length === 0) {
            await payload.create({
              collection: 'stock-levels',
              data: {
                item: inventoryItemId,
                location: location.id,
                quantity: product.stockQuantity || 0,
                status: (product.stockQuantity || 0) > 0 ? 'in-stock' : 'out-of-stock',
              },
            });
            createdStockLevels++;
          }
        }
      }
    }

    revalidatePath('/admin/inventory');
    return { 
      success: true, 
      message: `Sync complete. Created ${createdItems} items and ${createdStockLevels} stock records.` 
    };

  } catch (error) {
    console.error('Sync failed:', error);
    return { success: false, message: 'Failed to sync inventory.' };
  }
}

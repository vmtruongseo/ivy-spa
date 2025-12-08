'use server'

import { getPayloadClient } from "@/lib/payload";
import { revalidatePath } from "next/cache";

export async function ensureStockLevels() {
  const payload = await getPayloadClient();

  try {
    const { docs: products } = await payload.find({
      collection: 'products',
      limit: 1000,
    });

    const { docs: locations } = await payload.find({
      collection: 'locations',
      limit: 100,
    });

    let createdStockLevels = 0;

    for (const product of products) {
      for (const location of locations) {
        // Check if stock level exists
        const { docs: existingStock } = await payload.find({
          collection: 'stock-levels',
          where: {
            and: [
              { item: { equals: product.id } },
              { location: { equals: location.id } },
            ],
          },
        });

        if (existingStock.length === 0) {
          await payload.create({
            collection: 'stock-levels',
            data: {
              item: product.id,
              location: location.id,
              quantity: 0,
              status: 'out-of-stock',
            },
          });
          createdStockLevels++;
        }
      }
    }

    revalidatePath("/webapp/inventory");
    return { success: true, message: `Created ${createdStockLevels} stock levels` };
  } catch (error) {
    console.error("Error syncing stock levels:", error);
    return { success: false, error: "Failed to sync stock levels" };
  }
}

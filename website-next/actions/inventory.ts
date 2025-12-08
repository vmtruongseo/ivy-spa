'use server'

import { getPayloadClient } from "@/lib/payload";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";

export async function createInventoryItem(formData: FormData) {
  const session = await auth();
  if (!session?.user) return { error: "Unauthorized" };

  const payload = await getPayloadClient();
  
  const name = formData.get("name") as string;
  const sku = formData.get("sku") as string;
  const type = formData.get("type") as "retail" | "consumable" | "asset";
  const unit = formData.get("unit") as "pcs" | "ml" | "g" | "box" | "set";
  const costPrice = Number(formData.get("costPrice"));

  try {
    await payload.create({
      collection: 'products',
      data: {
        name: { en: name, vi: name } as any,
        slug: sku ? `${sku.toLowerCase()}` : name.toLowerCase().replace(/ /g, '-'),
        sku,
        type,
        unit,
        costPrice,
        price: 0,
        inStock: false,
        stockQuantity: 0,
      } as any,
    });
    revalidatePath("/admin/inventory");
    return { success: true };
  } catch (error) {
    console.error("Error creating item:", error);
    return { error: "Failed to create item" };
  }
}

export async function updateProductStock(productId: string, newQuantity: number) {
  const session = await auth();
  if (!session?.user) return { error: "Unauthorized" };

  const payload = await getPayloadClient();

  try {
    await payload.update({
      collection: 'products',
      id: productId,
      data: {
        stockQuantity: newQuantity,
      },
    });
    revalidatePath("/webapp/products");
    return { success: true };
  } catch (error) {
    console.error("Error updating stock:", error);
    return { error: "Failed to update stock" };
  }
}

export async function createStockTransfer(formData: FormData) {
  const session = await auth();
  if (!session?.user) return { error: "Unauthorized" };

  const payload = await getPayloadClient();
  
  const fromLocation = formData.get("fromLocation") as string;
  const toLocation = formData.get("toLocation") as string;
  const itemId = formData.get("item") as string;
  const quantity = Number(formData.get("quantity"));
  const notes = formData.get("notes") as string;

  if (fromLocation === toLocation) {
      return { error: "Source and destination must be different" };
  }

  try {
    await payload.create({
      collection: 'stock-movements',
      data: {
        type: 'transfer',
        status: 'pending',
        fromLocation,
        toLocation,
        items: [
            {
                item: itemId,
                quantity
            }
        ],
        notes,
        createdBy: session.user.id,
        date: new Date().toISOString()
      },
    });
    revalidatePath("/admin/inventory");
    return { success: true };
  } catch (error) {
    console.error("Error creating transfer:", error);
    return { error: "Failed to create transfer" };
  }
}

export async function adjustStock(stockId: string, newQuantity: number, reason: string) {
  const session = await auth();
  if (!session?.user) return { error: "Unauthorized" };
  const payload = await getPayloadClient();

  try {
    // Get current stock
    const currentStock = await payload.findByID({
        collection: 'stock-levels',
        id: stockId,
    });

    if (!currentStock) return { error: "Stock level not found" };

    const diff = newQuantity - (currentStock.quantity || 0);
    if (diff === 0) return { success: true };

    // Update stock level
    await payload.update({
        collection: 'stock-levels',
        id: stockId,
        data: {
            quantity: newQuantity
        }
    });

    // Create movement record
    // Note: We use 'item' and 'quantity' at root level based on InventoryPage usage
    await payload.create({
        collection: 'stock-movements',
        data: {
            type: diff > 0 ? 'inbound' : 'outbound',
            // @ts-ignore
            item: typeof currentStock.item === 'string' ? currentStock.item : currentStock.item.id,
            // @ts-ignore
            location: typeof currentStock.location === 'string' ? currentStock.location : currentStock.location.id,
            quantity: Math.abs(diff),
            performedBy: session.user.id,
            notes: `Quick Adjust: ${reason}`,
            date: new Date().toISOString()
        }
    });

    revalidatePath("/webapp/inventory");
    return { success: true };
  } catch (error) {
    console.error("Error adjusting stock:", error);
    return { error: "Failed to adjust stock" };
  }
}

export async function importInventoryItems(items: any[]) {
  const session = await auth();
  if (!session?.user) return { error: "Unauthorized" };

  const payload = await getPayloadClient();
  let successCount = 0;
  let errorCount = 0;

  for (const item of items) {
    try {
      // Check if item exists by SKU
      const existing = await payload.find({
        collection: 'products',
        where: { sku: { equals: item.sku } },
      });

      if (existing.totalDocs > 0) {
        // Update
        await payload.update({
          collection: 'products',
          id: existing.docs[0].id,
          data: {
            name: { en: item.name, vi: item.name } as any,
            type: item.type,
            unit: item.unit,
            costPrice: Number(item.costPrice),
            lowStockThreshold: Number(item.minThreshold),
          },
        });
      } else {
        // Create
        await payload.create({
          collection: 'products',
          data: {
            name: { en: item.name, vi: item.name } as any,
            sku: item.sku,
            slug: item.sku ? `${item.sku.toLowerCase()}` : item.name.toLowerCase().replace(/ /g, '-'),
            type: item.type || 'retail',
            unit: item.unit || 'pcs',
            costPrice: Number(item.costPrice) || 0,
            lowStockThreshold: Number(item.minThreshold) || 10,
            price: 0, // Default price
            inStock: false,
            stockQuantity: 0,
            manageStock: true,
          } as any,
        });
      }
      successCount++;
    } catch (error) {
      console.error(`Error importing item ${item.sku}:`, error);
      errorCount++;
    }
  }

  revalidatePath("/webapp/inventory");
  return { success: true, count: successCount, errors: errorCount };
}

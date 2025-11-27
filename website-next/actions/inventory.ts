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
      collection: 'inventory-items',
      data: {
        name,
        sku,
        type,
        unit,
        costPrice,
      },
    });
    revalidatePath("/admin/inventory");
    return { success: true };
  } catch (error) {
    console.error("Error creating item:", error);
    return { error: "Failed to create item" };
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

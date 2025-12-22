'use server'

import { getPayloadClient } from "@/lib/payload";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";

export async function bulkDeleteProducts(ids: string[]) {
  const session = await auth();
  if (!session?.user) return { error: "Unauthorized" };

  // Check permissions - ideally we should check if user can delete products
  // For now assuming if they can access this action they have permission or Payload will handle it

  const payload = await getPayloadClient();

  try {
    // Payload 3.0 doesn't have deleteMany exposed directly in the local API in the same way as Mongoose
    // But we can iterate or use delete with where query if supported.
    // payload.delete({ collection, where: { id: { in: ids } } }) is the standard way.

    await payload.delete({
      collection: 'products',
      where: {
        id: {
          in: ids
        }
      }
    });

    revalidatePath("/webapp/products");
    return { success: true };
  } catch (error) {
    console.error("Error deleting products:", error);
    return { error: "Failed to delete products" };
  }
}

export async function getAllProducts() {
  const session = await auth();
  if (!session?.user) return { error: "Unauthorized" };

  const payload = await getPayloadClient();

  try {
    const { docs } = await payload.find({
      collection: 'products',
      limit: 0,
      depth: 1,
      sort: 'name.en',
    });

    const csvData = docs.map((product: any) => ({
      ID: product.id,
      Name_EN: product.name?.en || '',
      Name_VI: product.name?.vi || '',
      SKU: product.sku,
      Price: product.price,
      Stock: product.stockQuantity,
      Category: typeof product.category === 'object' ? (product.category?.name?.en || product.category?.name) : product.category,
      Status: product.isActive ? 'Active' : 'Inactive',
    }));

    return { success: true, data: csvData };
  } catch (error) {
    console.error("Error fetching products:", error);
    return { error: "Failed to fetch products" };
  }
}

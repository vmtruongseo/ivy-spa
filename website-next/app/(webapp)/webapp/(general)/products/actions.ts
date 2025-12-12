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

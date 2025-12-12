'use server'

import { getPayloadClient } from "@/lib/payload";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";

export async function bulkDeleteOrders(ids: string[]) {
  const session = await auth();
  if (!session?.user) return { error: "Unauthorized" };

  const payload = await getPayloadClient();

  try {
    await payload.delete({
      collection: 'orders',
      where: {
        id: {
          in: ids
        }
      }
    });

    revalidatePath("/webapp/orders");
    return { success: true };
  } catch (error) {
    console.error("Error deleting orders:", error);
    return { error: "Failed to delete orders" };
  }
}

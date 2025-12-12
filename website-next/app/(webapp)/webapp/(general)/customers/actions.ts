'use server'

import { getPayloadClient } from "@/lib/payload";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";

export async function bulkDeleteCustomers(ids: string[]) {
  const session = await auth();
  if (!session?.user) return { error: "Unauthorized" };

  const payload = await getPayloadClient();

  try {
    await payload.delete({
      collection: 'customers',
      where: {
        id: {
          in: ids
        }
      }
    });

    revalidatePath("/webapp/customers");
    return { success: true };
  } catch (error) {
    console.error("Error deleting customers:", error);
    return { error: "Failed to delete customers" };
  }
}

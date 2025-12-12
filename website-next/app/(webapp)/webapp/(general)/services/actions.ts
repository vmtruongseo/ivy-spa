'use server'

import { getPayloadClient } from "@/lib/payload";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";

export async function bulkDeleteServices(ids: string[]) {
  const session = await auth();
  if (!session?.user) return { error: "Unauthorized" };

  const payload = await getPayloadClient();

  try {
    await payload.delete({
      collection: 'services',
      where: {
        id: {
          in: ids
        }
      }
    });

    revalidatePath("/webapp/services");
    return { success: true };
  } catch (error) {
    console.error("Error deleting services:", error);
    return { error: "Failed to delete services" };
  }
}

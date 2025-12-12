'use server'

import { getPayloadClient } from "@/lib/payload";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";

export async function bulkDeleteBookings(ids: string[]) {
  const session = await auth();
  if (!session?.user) return { error: "Unauthorized" };

  const payload = await getPayloadClient();

  try {
    await payload.delete({
      collection: 'bookings',
      where: {
        id: {
          in: ids
        }
      }
    });

    revalidatePath("/webapp/bookings");
    return { success: true };
  } catch (error) {
    console.error("Error deleting bookings:", error);
    return { error: "Failed to delete bookings" };
  }
}

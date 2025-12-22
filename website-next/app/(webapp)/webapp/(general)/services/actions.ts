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

export async function getAllServices() {
  const session = await auth();
  if (!session?.user) return { error: "Unauthorized" };

  const payload = await getPayloadClient();

  try {
    const { docs } = await payload.find({
      collection: 'services',
      limit: 0, // Fetch all
      depth: 1,
      sort: 'name.en',
    });

    // Transform for CSV
    const csvData = docs.map((service: any) => ({
      ID: service.id,
      Name_EN: service.name?.en || '',
      Name_VI: service.name?.vi || '',
      Price: service.price,
      Duration: service.duration,
      Category: typeof service.category === 'object' ? (service.category?.name?.en || service.category?.name) : service.category,
      Status: service.isActive ? 'Active' : 'Inactive',
    }));

    return { success: true, data: csvData };
  } catch (error) {
    console.error("Error fetching services:", error);
    return { error: "Failed to fetch services" };
  }
}

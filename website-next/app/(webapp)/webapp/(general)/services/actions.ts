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
    // Note: Description is RichText/JSON, skipping for CSV to avoid [object Object] issues
    const csvData = docs.map((service: any) => ({
      ID: service.id,
      Name_EN: service.name?.en || '',
      Name_VI: service.name?.vi || '',
      Price: service.price,
      Duration: service.duration,
      Category: typeof service.category === 'object' ? (service.category?.name?.en || service.category?.name) : service.category,
      Status: service.isActive ? 'Active' : 'Inactive',
      Order: service.order || 0,
      IsFeatured: service.isFeatured ? 'Yes' : 'No',
      IsBestSeller: service.isBestSeller ? 'Yes' : 'No',
      IsPopular: service.isPopular ? 'Yes' : 'No',
    }));

    return { success: true, data: csvData };
  } catch (error) {
    console.error("Error fetching services:", error);
    return { error: "Failed to fetch services" };
  }
}

export async function importServices(data: any[]) {
  const session = await auth();
  if (!session?.user) return { error: "Unauthorized" };

  const payload = await getPayloadClient();

  try {
    let successCount = 0;
    const errors: string[] = [];

    for (const row of data) {
      if (!row.Name_EN && !row.Name_VI) continue;

      try {
        let categoryId: string | null = null;
        if (row.Category) {
          const categoryResult = await payload.find({
            collection: 'categories',
            where: {
              'name.en': { equals: row.Category }
            },
            limit: 1
          });
          if (categoryResult.docs.length > 0) {
            categoryId = categoryResult.docs[0].id;
          }
        }

        if (row.ID) {
          // Update existing
          await payload.update({
            collection: 'services',
            id: row.ID,
            data: {
              // @ts-ignore
              name: {
                en: row.Name_EN,
                vi: row.Name_VI
              },
              price: Number(row.Price) || 0,
              duration: Number(row.Duration) || 0,
              category: categoryId as any,
              isActive: row.Status === 'Active',
              order: Number(row.Order) || 0,
              isFeatured: row.IsFeatured === 'Yes',
              isBestSeller: row.IsBestSeller === 'Yes',
              isPopular: row.IsPopular === 'Yes',
            }
          });
        } else {
          // Create new
          await payload.create({
            collection: 'services',
            data: {
              // @ts-ignore
              name: {
                en: row.Name_EN,
                vi: row.Name_VI
              },
              price: Number(row.Price) || 0,
              duration: Number(row.Duration) || 0,
              category: categoryId as any,
              isActive: row.Status === 'Active',
              order: Number(row.Order) || 0,
              isFeatured: row.IsFeatured === 'Yes',
              isBestSeller: row.IsBestSeller === 'Yes',
              isPopular: row.IsPopular === 'Yes',
            }
          });
        }
        successCount++;
      } catch (err) {
        console.error("Error importing row:", row, err);
        errors.push(`Failed to import ${row.Name_EN || 'service'}`);
      }
    }

    revalidatePath("/webapp/services");
    return { success: true, count: successCount, errors: errors.length > 0 ? errors : undefined };
  } catch (error) {
    console.error("Error importing services:", error);
    return { error: "Failed to import services" };
  }
}

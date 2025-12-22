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
      // Description is RichText, skipping.
      Brand: product.brand || '',
      Unit: product.unit || 'pcs',
      CostPrice: product.costPrice || 0,
      Barcode: product.barcode || '',
    }));

    return { success: true, data: csvData };
  } catch (error) {
    console.error("Error fetching products:", error);
    return { error: "Failed to fetch products" };
  }
}

export async function importProducts(data: any[]) {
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
          await payload.update({
            collection: 'products',
            id: row.ID,
            data: {
              // @ts-ignore
              name: {
                en: row.Name_EN,
                vi: row.Name_VI
              },
              sku: row.SKU,
              price: Number(row.Price) || 0,
              stockQuantity: Number(row.Stock) || 0,
              category: categoryId as any,
              isActive: row.Status === 'Active',
              brand: row.Brand,
              unit: row.Unit,
              costPrice: Number(row.CostPrice) || 0,
              barcode: row.Barcode,
            }
          });
        } else {
          await payload.create({
            collection: 'products',
            data: {
              // @ts-ignore
              name: {
                en: row.Name_EN,
                vi: row.Name_VI
              },
              sku: row.SKU,
              price: Number(row.Price) || 0,
              stockQuantity: Number(row.Stock) || 0,
              category: categoryId as any,
              isActive: row.Status === 'Active',
              brand: row.Brand,
              unit: row.Unit,
              costPrice: Number(row.CostPrice) || 0,
              barcode: row.Barcode,
            }
          });
        }
        successCount++;
      } catch (err) {
        console.error("Error importing row:", row, err);
        errors.push(`Failed to import ${row.Name_EN || 'product'}`);
      }
    }

    revalidatePath("/webapp/products");
    return { success: true, count: successCount, errors: errors.length > 0 ? errors : undefined };
  } catch (error) {
    console.error("Error importing products:", error);
    return { error: "Failed to import products" };
  }
}

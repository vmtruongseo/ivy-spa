'use server'

import { getPayloadClient } from "@/lib/payload";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";

export async function createCoupon(formData: FormData) {
  const session = await auth();
  if (!session?.user) return { error: "Unauthorized" };

  const payload = await getPayloadClient();
  
  const code = formData.get("code") as string;
  const type = formData.get("type") as "percentage" | "fixed";
  const value = Number(formData.get("value"));
  const endDate = formData.get("expiryDate") as string;
  const usageLimit = Number(formData.get("usageLimit")) || 0;

  try {
    await payload.create({
      collection: 'coupons',
      data: {
        code,
        type,
        value,
        endDate,
        usageLimit,
        isActive: true,
      },
    });
    revalidatePath("/webapp/marketing");
    return { success: true };
  } catch (error) {
    console.error("Error creating coupon:", error);
    return { error: "Failed to create coupon" };
  }
}

export async function deleteCoupon(id: string) {
    const session = await auth();
    if (!session?.user) return { error: "Unauthorized" };
    const payload = await getPayloadClient();

    try {
        await payload.delete({
            collection: 'coupons',
            id,
        });
        revalidatePath("/webapp/marketing");
        return { success: true };
    } catch (error) {
        return { error: "Failed to delete coupon" };
    }
}

export async function createVoucher(formData: FormData) {
  const session = await auth();
  if (!session?.user) return { error: "Unauthorized" };

  const payload = await getPayloadClient();
  
  const code = formData.get("code") as string;
  const value = Number(formData.get("value"));
  const customerName = formData.get("customerName") as string;
  const expiryDate = formData.get("expiryDate") as string;

  try {
    // Assuming 'vouchers' collection exists
    await payload.create({
      collection: 'vouchers', 
      data: {
        code,
        value,
        balance: value, // Initial balance equals value
        customerName,
        expiryDate,
        status: 'active',
        issuedBy: session.user.id
      },
    });
    revalidatePath("/webapp/marketing");
    return { success: true };
  } catch (error) {
    console.error("Error creating voucher:", error);
    return { error: "Failed to create voucher. Collection might not exist." };
  }
}

export async function updateCoupon(id: string, data: any) {
  const session = await auth();
  if (!session?.user) return { error: "Unauthorized" };
  const payload = await getPayloadClient();

  try {
    await payload.update({
      collection: 'coupons',
      id,
      data,
    });
    revalidatePath("/webapp/marketing");
    revalidatePath(`/webapp/marketing/coupons/${id}/edit`);
    return { success: true };
  } catch (error) {
    console.error("Error updating coupon:", error);
    return { error: "Failed to update coupon" };
  }
}

export async function updateBlog(id: string, data: any) {
  const session = await auth();
  if (!session?.user) return { error: "Unauthorized" };
  const payload = await getPayloadClient();

  try {
    await payload.update({
      collection: 'posts',
      id,
      data,
    });
    revalidatePath("/webapp/marketing");
    revalidatePath(`/webapp/marketing/blogs/${id}/edit`);
    return { success: true };
  } catch (error) {
    console.error("Error updating blog:", error);
    return { error: "Failed to update blog" };
  }
}

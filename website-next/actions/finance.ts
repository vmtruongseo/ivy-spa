'use server'

import { getPayloadClient } from "@/lib/payload";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";

export async function createExpense(formData: FormData) {
  const session = await auth();
  if (!session?.user) {
    return { error: "Unauthorized" };
  }

  const payload = await getPayloadClient();
  
  const title = formData.get("title") as string;
  const amount = Number(formData.get("amount"));
  const category = formData.get("category") as "rent" | "utilities" | "salaries" | "inventory" | "marketing" | "maintenance" | "other";
  const date = formData.get("date") as string;
  const notes = formData.get("notes") as string;
  const location = session.user.location; // Default to user's location

  if (!location) {
      return { error: "User has no location assigned" };
  }

  try {
    await payload.create({
      collection: 'expenses',
      data: {
        title,
        amount,
        category,
        date,
        notes,
        location,
        status: 'pending',
        requestedBy: session.user.id,
        currency: 'VND'
      },
    });

    revalidatePath("/admin/finance");
    return { success: true };
  } catch (error) {
    console.error("Error creating expense:", error);
    return { error: "Failed to create expense" };
  }
}

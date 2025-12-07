'use server'

import { getPayloadClient } from "@/lib/payload";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";

export async function updateConsentForm(id: string, data: any) {
  const session = await auth();
  if (!session?.user) return { error: "Unauthorized" };
  const payload = await getPayloadClient();

  try {
    await payload.update({
      collection: 'consent-forms',
      id,
      data,
    });
    revalidatePath("/webapp/operations");
    revalidatePath(`/webapp/operations/consent-forms/${id}/edit`);
    return { success: true };
  } catch (error) {
    console.error("Error updating consent form:", error);
    return { error: "Failed to update consent form" };
  }
}

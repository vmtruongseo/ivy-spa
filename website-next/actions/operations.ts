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
    return { success: true, id };
  } catch (error) {
    console.error("Error updating consent form:", error);
    return { error: "Failed to update consent form" };
  }
}

export async function createConsentForm(data: any) {
  const session = await auth();
  if (!session?.user) return { error: "Unauthorized" };
  const payload = await getPayloadClient();

  try {
    const doc = await payload.create({
      collection: 'consent-forms',
      data,
    });
    revalidatePath("/webapp/operations");
    return { success: true, id: doc.id };
  } catch (error) {
    console.error("Error creating consent form:", error);
    return { error: "Failed to create consent form" };
  }
}

export async function deleteLocation(id: string) {
  const session = await auth();
  if (!session?.user) return { error: "Unauthorized" };
  const payload = await getPayloadClient();

  try {
    await payload.delete({
      collection: 'locations',
      id,
    });
    revalidatePath("/webapp/locations");
    return { success: true };
  } catch (error) {
    console.error("Error deleting location:", error);
    return { error: "Failed to delete location" };
  }
}

export async function deleteLocations(ids: string[]) {
  const session = await auth();
  if (!session?.user) return { error: "Unauthorized" };
  const payload = await getPayloadClient();

  try {
    await payload.delete({
      collection: 'locations',
      where: {
        id: { in: ids }
      }
    });
    revalidatePath("/webapp/locations");
    return { success: true };
  } catch (error) {
    console.error("Error deleting locations:", error);
    return { error: "Failed to delete locations" };
  }
}

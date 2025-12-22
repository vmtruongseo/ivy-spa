'use server'

import { getPayloadClient } from "@/lib/payload";
import { revalidatePath } from "next/cache";

export async function bulkDeleteConsentForms(ids: string[]) {
  const payload = await getPayloadClient();

  try {
    // Payload doesn't have a native deleteMany that takes an array of IDs directly in the local API 
    // in the same way as some ORMs, but we can use 'where'.
    // Actually, payload.delete({ where: ... }) deletes all matching.

    await payload.delete({
      collection: 'consent-forms',
      where: {
        id: {
          in: ids
        }
      }
    });

    revalidatePath('/webapp/operations/consent-forms');
    return { success: true };
  } catch (error) {
    console.error('Failed to bulk delete consent forms:', error);
    return { success: false, error: 'Failed to delete forms' };
  }
}

export async function bulkUpdateStatusConsentForms(ids: string[], isActive: boolean) {
  const payload = await getPayloadClient();

  try {
    // Update each document individually since bulk update with where may have type issues
    const updatePromises = ids.map(id =>
      payload.update({
        collection: 'consent-forms',
        id,
        data: {
          isActive
        }
      })
    );

    await Promise.all(updatePromises);

    revalidatePath('/webapp/operations/consent-forms');
    return { success: true };
  } catch (error) {
    console.error('Failed to bulk update consent forms status:', error);
    return { success: false, error: 'Failed to update forms status' };
  }
}

export async function bulkUpdateConsentForms(ids: string[], data: any) {
  const payload = await getPayloadClient();
  try {
    const result = await payload.update({
      collection: 'consent-forms',
      where: {
        id: { in: ids },
      },
      data,
    });

    revalidatePath('/webapp/operations/consent-forms');
    return { success: true, count: result.docs.length };
  } catch (error) {
    console.error('Failed to bulk update consent forms:', error);
    return { success: false, error: 'Failed to bulk update consent forms' };
  }
}

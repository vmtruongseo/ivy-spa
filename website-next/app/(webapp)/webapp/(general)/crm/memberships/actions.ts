'use server'

import { getPayloadClient } from '@/lib/payload';
import { revalidatePath } from 'next/cache';
import { Membership } from '@/payload-types';

export async function createMembership(data: Omit<Membership, 'id' | 'updatedAt' | 'createdAt'>) {
  const payload = await getPayloadClient();

  try {
    const result = await payload.create({
      collection: 'memberships',
      data: data as any, // Type assertion needed due to Payload types mismatch sometimes
    });
    revalidatePath('/webapp/crm/memberships');
    return { success: true, data: result };
  } catch (error) {
    console.error('Error creating membership:', error);
    return { success: false, error: 'Failed to create membership' };
  }
}

export async function updateMembership(id: string, data: Partial<Membership>) {
  const payload = await getPayloadClient();

  try {
    const result = await payload.update({
      collection: 'memberships',
      id,
      data: data as any,
    });
    revalidatePath('/webapp/crm/memberships');
    return { success: true, data: result };
  } catch (error) {
    console.error('Error updating membership:', error);
    return { success: false, error: 'Failed to update membership' };
  }
}

export async function deleteMembership(id: string) {
  const payload = await getPayloadClient();

  try {
    await payload.delete({
      collection: 'memberships',
      id,
    });
    revalidatePath('/webapp/crm/memberships');
    return { success: true };
  } catch (error) {
    console.error('Error deleting membership:', error);
    return { success: false, error: 'Failed to delete membership' };
  }
}

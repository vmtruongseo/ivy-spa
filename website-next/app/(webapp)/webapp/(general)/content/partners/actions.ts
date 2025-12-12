'use server'

import { getPayloadClient } from '@/lib/payload';
import { Partner } from '@/payload-types';
import { revalidatePath } from 'next/cache';

export async function createPartner(data: Omit<Partner, 'id' | 'createdAt' | 'updatedAt'>) {
  const payload = await getPayloadClient();
  try {
    const result = await payload.create({
      collection: 'partners',
      data: data as any,
    });
    revalidatePath('/webapp/content/partners');
    return { success: true, data: result };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
  }
}

export async function updatePartner(id: string, data: Partial<Partner>) {
  const payload = await getPayloadClient();
  try {
    const result = await payload.update({
      collection: 'partners',
      id,
      data: data as any,
    });
    revalidatePath('/webapp/content/partners');
    revalidatePath(`/webapp/content/partners/${id}`);
    return { success: true, data: result };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
  }
}

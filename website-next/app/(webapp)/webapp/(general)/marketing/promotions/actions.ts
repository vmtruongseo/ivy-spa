'use server'

import { getPayloadClient } from '@/lib/payload';
import { Promotion } from '@/payload-types';
import { revalidatePath } from 'next/cache';

export async function createPromotion(data: Omit<Promotion, 'id' | 'createdAt' | 'updatedAt'>) {
  const payload = await getPayloadClient();
  try {
    const result = await payload.create({
      collection: 'promotions',
      data: data as any,
    });
    revalidatePath('/webapp/marketing/promotions');
    return { success: true, data: result };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
  }
}

export async function updatePromotion(id: string, data: Partial<Promotion>) {
  const payload = await getPayloadClient();
  try {
    const result = await payload.update({
      collection: 'promotions',
      id,
      data: data as any,
    });
    revalidatePath('/webapp/marketing/promotions');
    revalidatePath(`/webapp/marketing/promotions/${id}`);
    return { success: true, data: result };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
  }
}

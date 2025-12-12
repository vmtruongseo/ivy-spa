'use server'

import { getPayloadClient } from '@/lib/payload';
import { revalidatePath } from 'next/cache';
import { Gallery } from '@/payload-types';

export async function createGallery(data: any) {
  const payload = await getPayloadClient();
  try {
    const result = await payload.create({
      collection: 'galleries',
      data,
    });
    revalidatePath('/webapp/content/galleries');
    return { success: true, data: result };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function updateGallery(id: string, data: any) {
  const payload = await getPayloadClient();
  try {
    const result = await payload.update({
      collection: 'galleries',
      id,
      data,
    });
    revalidatePath('/webapp/content/galleries');
    revalidatePath(`/webapp/content/galleries/${id}`);
    return { success: true, data: result };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

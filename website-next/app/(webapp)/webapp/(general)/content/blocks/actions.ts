'use server'

import { getPayloadClient } from '@/lib/payload';
import { Block } from '@/payload-types';
import { revalidatePath } from 'next/cache';

export async function createBlock(data: Partial<Block>) {
  try {
    const payload = await getPayloadClient();
    const result = await payload.create({
      collection: 'blocks',
      data: data as any,
    });
    revalidatePath('/webapp/content/blocks');
    return { success: true, data: result };
  } catch (error: any) {
    console.error('Error creating block:', error);
    return { success: false, error: error.message };
  }
}

export async function updateBlock(id: string, data: Partial<Block>) {
  try {
    const payload = await getPayloadClient();
    const result = await payload.update({
      collection: 'blocks',
      id,
      data: data as any,
    });
    revalidatePath('/webapp/content/blocks');
    return { success: true, data: result };
  } catch (error: any) {
    console.error('Error updating block:', error);
    return { success: false, error: error.message };
  }
}

export async function getBlock(id: string) {
  try {
    const payload = await getPayloadClient();
    const result = await payload.findByID({
      collection: 'blocks',
      id,
    });
    return { success: true, data: result };
  } catch (error: any) {
    console.error('Error fetching block:', error);
    return { success: false, error: error.message };
  }
}

export async function deleteBlock(id: string) {
  try {
    const payload = await getPayloadClient();
    const result = await payload.delete({
      collection: 'blocks',
      id,
    });
    revalidatePath('/webapp/content/blocks');
    return { success: true, data: result };
  } catch (error: any) {
    console.error('Error deleting block:', error);
    return { success: false, error: error.message };
  }
}

export async function getServices() {
  try {
    const payload = await getPayloadClient();
    const result = await payload.find({
      collection: 'services',
      limit: 100,
      sort: 'name',
    });
    return result.docs;
  } catch (error) {
    console.error('Error fetching services:', error);
    return [];
  }
}

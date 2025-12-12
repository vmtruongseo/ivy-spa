'use server'

import { getPayloadClient } from '@/lib/payload';
import { revalidatePath } from 'next/cache';

export async function deletePage(id: string) {
  const payload = await getPayloadClient();

  try {
    await payload.delete({
      collection: 'pages',
      id,
    });
    revalidatePath('/webapp/content/pages');
    return { success: true };
  } catch (error) {
    console.error('Error deleting page:', error);
    return { success: false, error: 'Failed to delete page' };
  }
}

export async function bulkDeletePages(ids: string[]) {
  const payload = await getPayloadClient();

  try {
    // Payload doesn't support bulk delete directly in one call usually, 
    // but we can loop or use delete with where clause if supported by adapter.
    // Safer to loop for now or use delete with where in.
    
    // Using where in
    await payload.delete({
      collection: 'pages',
      where: {
        id: {
          in: ids
        }
      }
    });
    
    revalidatePath('/webapp/content/pages');
    return { success: true };
  } catch (error) {
    console.error('Error bulk deleting pages:', error);
    return { success: false, error: 'Failed to delete pages' };
  }
}

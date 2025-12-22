'use server'

import { getPayloadClient } from '@/lib/payload';
import { revalidatePath } from 'next/cache';
import { Post } from '@/payload-types';

export async function createPost(data: Partial<Post>) {
  const payload = await getPayloadClient();
  try {
    const result = await payload.create({
      collection: 'posts',
      data: data as any,
    });
    revalidatePath('/webapp/content/blogs');
    return { success: true, data: result };
  } catch (error) {
    console.error('Error creating post:', error);
    return { success: false, error: 'Failed to create post' };
  }
}

export async function updatePost(id: string, data: Partial<Post>) {
  const payload = await getPayloadClient();
  try {
    const result = await payload.update({
      collection: 'posts',
      id,
      data: data as any,
    });
    revalidatePath('/webapp/content/blogs');
    revalidatePath(`/webapp/content/blogs/${id}`);
    return { success: true, data: result };
  } catch (error) {
    console.error('Error updating post:', error);
    return { success: false, error: 'Failed to update post' };
  }
}

export async function createCategory(name: string) {
  const payload = await getPayloadClient();
  try {
    // Simple slug generation
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

    const result = await payload.create({
      collection: 'categories',
      data: {
        name: { en: name, vi: name }, // Assuming localized name
        slug,
      } as any,
    });
    revalidatePath('/webapp/content/blogs');
    return { success: true, data: result };
  } catch (error) {
    console.error('Error creating category:', error);
    return { success: false, error: 'Failed to create category' };
  }
}

export async function createInstruction(data: any) {
  const payload = await getPayloadClient();
  try {
    const result = await payload.create({
      collection: 'instructions',
      data,
    });
    revalidatePath('/webapp/content/instructions');
    return { success: true, data: result };
  } catch (error) {
    console.error('Error creating instruction:', error);
    throw error;
  }
}

export async function updateInstruction(id: string, data: any) {
  const payload = await getPayloadClient();
  try {
    const result = await payload.update({
      collection: 'instructions',
      id,
      data,
    });
    revalidatePath('/webapp/content/instructions');
    revalidatePath(`/webapp/content/instructions/${id}`);
    return { success: true, data: result };
  } catch (error) {
    console.error('Error updating instruction:', error);
    throw error;
  }
}

export async function deleteInstruction(id: string) {
  const payload = await getPayloadClient();
  try {
    await payload.delete({
      collection: 'instructions',
      id,
    });
    revalidatePath('/webapp/content/instructions');
    return { success: true };
  } catch (error) {
    console.error('Error deleting instruction:', error);
    throw error;
  }
}

export async function bulkUpdateInstructions(ids: string[], data: any) {
  const payload = await getPayloadClient();
  try {
    // We iterate because Payload's update operation with 'where' might be limited depending on db adapter
    // AND we want to ensure we're updating specific IDs.
    // For many items, a loop is acceptable. For huge datasets, we'd want a where `in` query.
    // Using `payload.update` with `where: { id: { in: ids } }` is more efficient if supported.

    // Attempt efficient bulk update if adapter supports it well, otherwise it will iterate internally or we loop.
    // Payload `update` with `where` updates all matching documents.
    const result = await payload.update({
      collection: 'instructions',
      where: {
        id: { in: ids },
      },
      data,
    });

    revalidatePath('/webapp/content/instructions');
    return { success: true, count: result.docs.length };
  } catch (error) {
    console.error('Error bulk updating instructions:', error);
    return { success: false, error: 'Failed to bulk update instructions' };
  }
}

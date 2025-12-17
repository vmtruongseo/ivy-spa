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

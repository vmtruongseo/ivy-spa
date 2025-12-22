'use server'

import { getPayloadClient } from '@/lib/payload';
import { Page } from '@/payload-types';
import { revalidatePath } from 'next/cache';

export async function createPage(data: Partial<Page>, locale: 'vi' | 'en' = 'vi') {
  const payload = await getPayloadClient();

  try {
    const result = await payload.create({
      collection: 'pages',
      data: data as any, // Type casting needed due to partial data
      locale,
    });
    revalidatePath('/webapp/content/pages');
    return { success: true, data: result };
  } catch (error) {
    console.error('Error creating page:', error);
    return { success: false, error: 'Failed to create page' };
  }
}

export async function updatePage(id: string, data: Partial<Page>, locale: 'vi' | 'en' = 'vi') {
  const payload = await getPayloadClient();

  try {
    const result = await payload.update({
      collection: 'pages',
      id,
      data: data as any,
      locale,
    });
    revalidatePath('/webapp/content/pages');
    revalidatePath(`/webapp/content/pages/${id}`);
    return { success: true, data: result };
  } catch (error) {
    console.error('Error updating page:', error);
    return { success: false, error: 'Failed to update page' };
  }
}

export async function getServices() {
  const payload = await getPayloadClient();
  try {
    const result = await payload.find({
      collection: 'services',
      limit: 100,
      sort: 'name',
    });
    return { success: true, data: result.docs };
  } catch (error) {
    console.error('Error fetching services:', error);
    return { success: false, error: 'Failed to fetch services' };
  }
}

export async function getStaff() {
  const payload = await getPayloadClient();
  try {
    const result = await payload.find({
      collection: 'staff',
      limit: 100,
      sort: 'name',
    });
    return { success: true, data: result.docs };
  } catch (error) {
    console.error('Error fetching staff:', error);
    return { success: false, error: 'Failed to fetch staff' };
  }
}

export async function getCategories() {
  const payload = await getPayloadClient();
  try {
    const result = await payload.find({
      collection: 'categories',
      limit: 100,
      sort: 'name',
    });
    return { success: true, data: result.docs };
  } catch (error) {
    console.error('Error fetching categories:', error);
    return { success: false, error: 'Failed to fetch categories' };
  }
}

export async function getPackages() {
  const payload = await getPayloadClient();
  try {
    const result = await payload.find({
      collection: 'packages',
      limit: 100,
      sort: 'name',
    });
    return { success: true, data: result.docs };
  } catch (error) {
    console.error('Error fetching packages:', error);
    return { success: false, error: 'Failed to fetch packages' };
  }
}

export async function getProducts() {
  const payload = await getPayloadClient();
  try {
    const result = await payload.find({
      collection: 'products',
      limit: 100,
      sort: 'name',
      depth: 0,
    });
    return { success: true, data: result.docs };
  } catch (error) {
    console.error('Error fetching products:', error);
    return { success: false, error: 'Failed to fetch products' };
  }
}

export async function getReviews() {
  const payload = await getPayloadClient();
  try {
    const result = await payload.find({
      collection: 'reviews',
      limit: 100,
      sort: '-createdAt',
      depth: 0,
    });
    return { success: true, data: result.docs };
  } catch (error) {
    console.error('Error fetching reviews:', error);
    return { success: false, error: 'Failed to fetch reviews' };
  }
}

'use server'

import { getPayloadClient } from '@/lib/payload';
import { Navigation } from '@/payload-types';
import { revalidatePath } from 'next/cache';

// Helper to extract locale data
const extractLocale = (data: any, locale: 'en' | 'vi'): any => {
  if (Array.isArray(data)) {
    return data.map(item => extractLocale(item, locale));
  }
  if (typeof data === 'object' && data !== null) {
    const result: any = {};
    for (const key in data) {
      // Check if the field is localized (has en/vi keys)
      // This is a heuristic: if value is object with 'en' or 'vi', treat as localized
      // We also need to ensure we don't break other objects like 'reference' which might be a relationship object
      // But 'reference' in form data is usually an ID string.
      if (data[key] && typeof data[key] === 'object' && (data[key].en !== undefined || data[key].vi !== undefined)) {
        result[key] = data[key][locale] ?? data[key].en; // Fallback to EN if missing
      } else {
        result[key] = extractLocale(data[key], locale);
      }
    }
    return result;
  }
  return data;
};

export async function createMenu(data: any) {
  const payload = await getPayloadClient();

  try {
    const dataEn = extractLocale(data, 'en');
    const dataVi = extractLocale(data, 'vi');

    // Create with EN first
    const result = await payload.create({
      collection: 'navigation',
      data: dataEn,
      locale: 'en',
    });

    // Update with VI
    await payload.update({
      collection: 'navigation',
      id: result.id,
      data: dataVi,
      locale: 'vi',
    });

    revalidatePath('/webapp/content/menus');
    return { success: true, data: result };
  } catch (error) {
    console.error('Error creating menu:', error);
    return { success: false, error: 'Failed to create menu' };
  }
}

export async function updateMenu(id: string, data: any) {
  const payload = await getPayloadClient();

  try {
    const dataEn = extractLocale(data, 'en');
    const dataVi = extractLocale(data, 'vi');

    await payload.update({
      collection: 'navigation',
      id,
      data: dataEn,
      locale: 'en',
    });

    const result = await payload.update({
      collection: 'navigation',
      id,
      data: dataVi,
      locale: 'vi',
    });

    revalidatePath('/webapp/content/menus');
    revalidatePath(`/webapp/content/menus/${id}`);
    return { success: true, data: result };
  } catch (error) {
    console.error('Error updating menu:', error);
    return { success: false, error: 'Failed to update menu' };
  }
}

export async function getPages() {
  const payload = await getPayloadClient();
  try {
    const result = await payload.find({
      collection: 'pages',
      limit: 100,
      sort: 'title',
    });
    return { success: true, data: result.docs };
  } catch (error) {
    console.error('Error fetching pages:', error);
    return { success: false, error: 'Failed to fetch pages' };
  }
}

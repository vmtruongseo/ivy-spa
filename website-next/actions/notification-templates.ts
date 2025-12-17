'use server';

import { getPayloadClient } from '@/lib/payload';
import { revalidatePath } from 'next/cache';

export async function createNotificationTemplate(data: any) {
  const payload = await getPayloadClient();
  
  try {
    await payload.create({
      collection: 'notification-templates',
      data: data,
    });
    revalidatePath('/webapp/settings/notifications');
    return { success: true };
  } catch (error) {
    console.error('Error creating notification template:', error);
    throw error;
  }
}

export async function updateNotificationTemplate(id: string, data: any) {
  const payload = await getPayloadClient();
  
  try {
    await payload.update({
      collection: 'notification-templates',
      id: id,
      data: data,
    });
    revalidatePath('/webapp/settings/notifications');
    revalidatePath(`/webapp/settings/notifications/${id}`);
    return { success: true };
  } catch (error) {
    console.error('Error updating notification template:', error);
    throw error;
  }
}

export async function getNotificationTemplate(id: string) {
  const payload = await getPayloadClient();
  
  try {
    const template = await payload.findByID({
      collection: 'notification-templates',
      id: id,
    });
    return template;
  } catch (error) {
    console.error('Error fetching notification template:', error);
    return null;
  }
}

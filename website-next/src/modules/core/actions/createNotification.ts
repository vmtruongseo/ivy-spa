'use server'

import { getPayloadClient } from '@/lib/payload';
import { revalidatePath } from 'next/cache';

export async function createNotification(data: {
  title: string;
  body: string;
  type: 'system' | 'marketing' | 'transactional';
  targetType: 'broadcast' | 'role' | 'user';
  targetRoles?: string[];
  targetUsers?: string[];
}) {
  try {
    const payload = await getPayloadClient();

    await payload.create({
      collection: 'notifications',
      data: {
        title: data.title,
        body: data.body,
        type: data.type,
        targetType: data.targetType,
        targetRoles: data.targetRoles as any,
        targetUsers: data.targetUsers,
        status: 'sent', // Immediate send
        sentAt: new Date().toISOString(),
      },
    });

    revalidatePath('/webapp/marketing');
    return { success: true };
  } catch (error) {
    console.error('Failed to create notification:', error);
    return { success: false, error: String(error) };
  }
}

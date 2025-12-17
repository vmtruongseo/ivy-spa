'use server'

import { getPayloadClient } from '@/lib/payload'
import { revalidatePath } from 'next/cache'
import { notifyUser, notifyAdmins } from '../utils/notificationUtils'

export async function getCardRequests() {
  const payload = await getPayloadClient()
  try {
      const result = await payload.find({
        collection: 'nfc-card-requests', 
        sort: '-createdAt',
      })
      return result.docs
  } catch (e) {
      console.warn('Collection nfc-card-requests might not exist yet', e)
      return []
  }
}

export async function getPendingCardRequests() {
  const payload = await getPayloadClient()
  try {
      const result = await payload.find({
        collection: 'nfc-card-requests', 
        where: {
            status: { equals: 'approved' }
        },
        sort: '-createdAt',
      })
      return result.docs
  } catch (e) {
      console.warn('Collection nfc-card-requests might not exist yet', e)
      return []
  }
}

export async function updateCardRequestStatus(id: string, status: string) {
    const payload = await getPayloadClient()
    const request = await payload.update({
        collection: 'nfc-card-requests',
        id,
        data: { status: status as any }
    })

    // Notify user
    try {
        const customerId = typeof request.customer === 'object' ? request.customer?.id : request.customer;
        if (customerId) {
            const customer = await payload.findByID({ collection: 'customers', id: customerId as string });
            const user = customer?.user as any;
            const userId = user?.id || (typeof user === 'string' ? user : undefined);

            if (userId) {
                await notifyUser(
                    payload,
                    userId,
                    'Card Request Update',
                    `Your NFC card request status has been updated to: ${status}`,
                    'system'
                );
            }
        }
    } catch (error) {
        console.error('Failed to send notification:', error);
    }

    revalidatePath('/admin/nfc/requests')
}

export async function bulkUpdateCardRequestStatus(ids: string[], status: string) {
    const payload = await getPayloadClient()
    
    await payload.update({
        collection: 'nfc-card-requests',
        where: {
            id: { in: ids }
        },
        data: { status: status as any }
    })
    
    revalidatePath('/admin/nfc/requests')
    return { success: true }
}

export async function createCardRequest(customerId: string, type: 'new' | 'replacement', reason?: string) {
  const payload = await getPayloadClient()

  try {
    const request = await payload.create({
      collection: 'nfc-card-requests',
      data: {
        requestId: `REQ-${Date.now()}`,
        customer: customerId,
        type,
        reason,
        status: 'pending',
      },
    })

    // Notify admins
    await notifyAdmins(
      payload,
      'New NFC Card Request',
      `A new ${type} card request has been submitted.`,
      'system'
    );

    revalidatePath('/webapp/nfc/cards')
    return { success: true, request }
  } catch (error) {
    console.error('Error creating card request:', error)
    return { success: false, error: 'Failed to create request' }
  }
}


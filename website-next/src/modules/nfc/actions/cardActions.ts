'use server'

import { getPayloadClient } from '@/lib/payload'
import { revalidatePath } from 'next/cache'
import { FraudDetection } from '../utils/fraudDetection'
import { notifyUser, notifyAdmins } from '../utils/notificationUtils'

export async function getAvailableCards() {
  const payload = await getPayloadClient()
  
  const result = await payload.find({
    collection: 'nfc-cards',
    where: {
      customer: {
        exists: false
      },
      status: {
        equals: 'active'
      }
    },
    sort: '-createdAt',
    limit: 100
  })

  return result.docs
}

export async function getCardByUid(uid: string) {
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'nfc-cards',
    where: {
      uid: {
        equals: uid,
      },
    },
  })

  if (result.docs.length > 0) {
    return result.docs[0]
  }
  return null
}

export async function linkCard(ownerId: string, uid: string, token: string, ownerType: 'customer' | 'staff' = 'customer') {
  const payload = await getPayloadClient()

  // Check if card exists
  const existingCard = await getCardByUid(uid)

  const data: any = {
    token: token,
    status: 'active',
    lastUsedAt: new Date().toISOString(),
    customer: {
      relationTo: ownerType === 'staff' ? 'staff' : 'customers',
      value: ownerId
    }
  }

  let card;
  if (existingCard) {
    // Update existing card
    card = await payload.update({
      collection: 'nfc-cards',
      id: existingCard.id,
      data: data,
    })
  } else {
    // Create new card
    card = await payload.create({
      collection: 'nfc-cards',
      data: {
        uid: uid,
        ...data,
        type: ownerType === 'staff' ? 'staff' : 'member',
      },
    })
  }

  // Log the action
  // TODO: Call logService

  // Send notification
  try {
    let userId: string | undefined;
    if (ownerType === 'customer') {
      const customer = await payload.findByID({ collection: 'customers', id: ownerId });
      // Handle both populated and unpopulated relationships
      const user = customer?.user as any;
      userId = user?.id || (typeof user === 'string' ? user : undefined);
    } else {
      const staff = await payload.findByID({ collection: 'staff', id: ownerId });
      const user = staff?.user as any;
      userId = user?.id || (typeof user === 'string' ? user : undefined);
    }

    if (userId) {
      await notifyUser(
        payload,
        userId,
        'NFC Card Linked',
        `Your NFC card (UID: ${uid}) has been successfully linked to your account.`,
        'system'
      );
    }
  } catch (error) {
    console.error('Failed to send notification:', error);
  }

  revalidatePath('/admin/nfc/cards')
  return { success: true, card }
}

export async function registerCard(uid: string) {
  const payload = await getPayloadClient()
  
  const existingCard = await getCardByUid(uid)
  
  if (existingCard) {
    return { success: false, message: 'Card already exists', card: existingCard }
  }

  const newCard = await payload.create({
    collection: 'nfc-cards',
    data: {
      uid: uid,
      token: Math.random().toString(36).substring(2) + Math.random().toString(36).substring(2), // Generate temp token
      status: 'inactive', // Default to inactive until issued
      type: 'member',
      createdAt: new Date().toISOString(),
    },
  })

  revalidatePath('/admin/nfc/cards')
  return { success: true, message: 'Card registered', card: newCard }
}

export async function createInventoryCard(data: { uid: string; type: 'member' | 'staff' | 'gift_card'; initialBalance?: number }) {
  const payload = await getPayloadClient()
  
  const existingCard = await getCardByUid(data.uid)
  
  if (existingCard) {
    return { success: false, message: 'Card already exists', card: existingCard }
  }

  const newCard = await payload.create({
    collection: 'nfc-cards',
    data: {
      uid: data.uid,
      token: Math.random().toString(36).substring(2) + Math.random().toString(36).substring(2),
      status: 'inactive',
      type: data.type,
      balance: data.initialBalance || 0,
      createdAt: new Date().toISOString(),
    },
  })

  revalidatePath('/admin/nfc/cards')
  return { success: true, message: 'Card added to inventory', card: newCard }
}

export async function verifyCard(token: string, location?: { lat: number; lng: number }) {
    const payload = await getPayloadClient()
    
    // In a real implementation, we would verify the JWT signature here.
    // For now, we just look up the token.
    
    const result = await payload.find({
        collection: 'nfc-cards',
        where: {
            token: {
                equals: token
            }
        },
        depth: 2 // Populate customer
    })

    if (result.docs.length > 0) {
        const card = result.docs[0]
        if (card.status !== 'active') {
            throw new Error('Card is not active')
        }

        // Fraud Detection
        if (!FraudDetection.checkVelocity(card.uid)) {
             await notifyAdmins(
                 payload,
                 'Fraud Alert: Velocity Limit',
                 `Velocity limit exceeded for card UID: ${card.uid}`,
                 'system'
             );
             throw new Error('Velocity limit exceeded. Please wait before trying again.')
        }

        if (location) {
            if (!FraudDetection.checkLocation(card.uid, location)) {
                await notifyAdmins(
                     payload,
                     'Fraud Alert: Location Jump',
                     `Suspicious location change detected for card UID: ${card.uid}`,
                     'system'
                 );
                throw new Error('Suspicious location change detected.')
            }
        }

        FraudDetection.recordTransaction(card.uid, location)

        return card
    }
    
    throw new Error('Invalid token')
}

export async function getCards({ page = 1, limit = 10, query = '' }: { page?: number, limit?: number, query?: string } = {}) {
  const payload = await getPayloadClient()
  
  const where: any = {}
  
  if (query) {
    where['or'] = [
      { uid: { contains: query } },
      // Note: Searching by customer name requires a more complex query or denormalization
      // For now, we assume query might be UID
    ]
  }

  const result = await payload.find({
    collection: 'nfc-cards',
    page,
    limit,
    where,
    depth: 1, // Populate customer
    sort: '-createdAt'
  })

  return {
    docs: result.docs,
    totalPages: result.totalPages,
    page: result.page,
    totalDocs: result.totalDocs
  }
}

export async function updateCardStatus(id: string, status: 'active' | 'locked' | 'lost') {
  const payload = await getPayloadClient()
  
  await payload.update({
    collection: 'nfc-cards',
    id,
    data: { status }
  })
  
  revalidatePath('/webapp/nfc/cards')
  revalidatePath('/account/cards')
  return { success: true }
}

export async function verifyCardByUid(uid: string, location?: { lat: number; lng: number }) {
    const card = await getCardByUid(uid);
    if (card) {
        if (card.status !== 'active') {
            return { success: false, error: 'Card is not active' };
        }

        // Fraud Detection
        if (!(await FraudDetection.checkVelocity(uid))) {
             await notifyAdmins(
                 await getPayloadClient(),
                 'Fraud Alert: Velocity Limit',
                 `Velocity limit exceeded for card UID: ${uid}`,
                 'system'
             );
             return { success: false, error: 'Velocity limit exceeded. Please wait.' };
        }

        if (location) {
            if (!(await FraudDetection.checkLocation(uid, location))) {
                await notifyAdmins(
                     await getPayloadClient(),
                     'Fraud Alert: Location Jump',
                     `Suspicious location change detected for card UID: ${uid}`,
                     'system'
                 );
                return { success: false, error: 'Suspicious location change detected.' };
            }
        }

        FraudDetection.recordTransaction(uid, location)

        return { success: true, card };
    }
    return { success: false, error: 'Card not found' };
}

export async function unlinkCard(id: string) {
  const payload = await getPayloadClient()
  
  await payload.update({
    collection: 'nfc-cards',
    id,
    data: { 
      customer: null,
      status: 'active' // Reset to active so it can be re-issued
    }
  })
  
  revalidatePath('/webapp/nfc/cards')
  return { success: true }
}

export async function getInventoryCards({ page = 1, limit = 10 }: { page?: number, limit?: number }) {
  const payload = await getPayloadClient()
  
  const result = await payload.find({
    collection: 'nfc-cards',
    where: {
      customer: {
        exists: false
      }
    },
    page,
    limit,
    sort: '-createdAt'
  })
  
  return result
}

export async function createBatchCards(cards: { uid: string, token: string }[]) {
  const payload = await getPayloadClient()
  
  const results = []
  for (const card of cards) {
    try {
      // Check if exists first
      const existing = await payload.find({
        collection: 'nfc-cards',
        where: { uid: { equals: card.uid } }
      })

      if (existing.docs.length > 0) {
         results.push({ success: false, uid: card.uid, error: 'UID already exists' })
         continue
      }

      const result = await payload.create({
        collection: 'nfc-cards',
        data: {
          uid: card.uid,
          token: card.token,
          status: 'locked', // Default to locked/inventory
          type: 'member',
        }
      })
      results.push({ success: true, id: result.id, uid: card.uid })
    } catch (error) {
      results.push({ success: false, uid: card.uid, error })
    }
  }
  
  revalidatePath('/webapp/nfc/inventory')
  return results
}

export async function addPhysicalCardToInventory(data: { uid: string, type: string, physicalId?: string, templateId?: string }) {
  const payload = await getPayloadClient()

  // Check if card exists
  const existingCard = await getCardByUid(data.uid)

  if (existingCard) {
    throw new Error('Card with this UID already exists')
  }

  const result = await payload.create({
    collection: 'nfc-cards',
    data: {
      uid: data.uid,
      type: data.type as any,
      status: 'locked', // Default to locked/inventory
      token: crypto.randomUUID(), // Generate a token for now
    }
  })

  revalidatePath('/admin/nfc/inventory')
  return result
}

export async function getCardHistory(cardId: string) {
  const payload = await getPayloadClient()
  const logs = await payload.find({
    collection: 'nfc-logs',
    where: {
      card: {
        equals: cardId,
      },
    },
    sort: '-createdAt',
    limit: 50,
  })
  return logs.docs
}

export async function reportLostCard(cardId: string, reason: string, customerId: string) {
  const payload = await getPayloadClient()
  
  // 1. Create request
  await payload.create({
    collection: 'nfc-card-requests',
    data: {
      requestId: `REQ-${Date.now()}`,
      customer: customerId,
      type: 'replacement',
      status: 'pending',
      reason: reason,
    },
  })

  // 2. Update card status to lost
  await updateCardStatus(cardId, 'lost')
  
  revalidatePath('/account/cards')
  return { success: true }
}



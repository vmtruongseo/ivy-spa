'use server'

import { getPayloadClient } from '@/lib/payload'
import { revalidatePath } from 'next/cache'
import { NfcShortLink } from '@/payload-types'

export async function getShortLinks() {
  const payload = await getPayloadClient()
  try {
    const result = await payload.find({
      collection: 'nfc-short-links',
      sort: '-createdAt',
    })
    return { success: true, data: result.docs }
  } catch (error) {
    console.error('Error fetching short links:', error)
    return { success: false, error: 'Failed to fetch short links' }
  }
}

export async function createShortLink(data: Omit<NfcShortLink, 'id' | 'createdAt' | 'updatedAt'>) {
  const payload = await getPayloadClient()
  try {
    const result = await payload.create({
      collection: 'nfc-short-links',
      data: data as any,
    })
    revalidatePath('/admin/nfc/links')
    return { success: true, data: result }
  } catch (error) {
    console.error('Error creating short link:', error)
    return { success: false, error: 'Failed to create short link' }
  }
}

export async function updateShortLink(id: string, data: Partial<NfcShortLink>) {
  const payload = await getPayloadClient()
  try {
    const result = await payload.update({
      collection: 'nfc-short-links',
      id,
      data: data as any,
    })
    revalidatePath('/admin/nfc/links')
    return { success: true, data: result }
  } catch (error) {
    console.error('Error updating short link:', error)
    return { success: false, error: 'Failed to update short link' }
  }
}

export async function deleteShortLink(id: string) {
  const payload = await getPayloadClient()
  try {
    await payload.delete({
      collection: 'nfc-short-links',
      id,
    })
    revalidatePath('/admin/nfc/links')
    return { success: true }
  } catch (error) {
    console.error('Error deleting short link:', error)
    return { success: false, error: 'Failed to delete short link' }
  }
}

export async function incrementShortLinkClicks(id: string) {
  const payload = await getPayloadClient()
  try {
    // First get the current count
    const current = await payload.findByID({
      collection: 'nfc-short-links',
      id,
    })

    if (!current) {
      return { success: false, error: 'Link not found' }
    }

    const result = await payload.update({
      collection: 'nfc-short-links',
      id,
      data: {
        clicks: (current.clicks || 0) + 1,
      },
    })
    
    revalidatePath('/admin/nfc/links')
    return { success: true, data: result }
  } catch (error) {
    console.error('Error incrementing clicks:', error)
    return { success: false, error: 'Failed to increment clicks' }
  }
}

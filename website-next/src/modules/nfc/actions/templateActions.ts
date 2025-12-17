'use server'

import { getPayloadClient } from '@/lib/payload'
import { revalidatePath } from 'next/cache'

export async function updateTemplate(id: string, data: any) {
  const payload = await getPayloadClient()

  await payload.update({
    collection: 'nfc-templates',
    id: id,
    data: data,
  })

  revalidatePath('/admin/nfc/templates')
  return { success: true }
}

export async function createTemplate(data: any) {
    const payload = await getPayloadClient()
    
    const result = await payload.create({
        collection: 'nfc-templates',
        data: data
    })
    
    revalidatePath('/admin/nfc/templates')
    return result
}

export async function getTemplates() {
    const payload = await getPayloadClient()
    const result = await payload.find({
        collection: 'nfc-templates',
        sort: '-updatedAt',
        limit: 100
    })
    return result.docs
}


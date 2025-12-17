'use server'

import { getPayloadClient } from '@/lib/payload'

export async function getAnnouncements(limit = 5) {
  const payload = await getPayloadClient()
  
  try {
    const result = await payload.find({
      collection: 'announcements',
      where: {
        status: {
          equals: 'published',
        },
      },
      sort: '-priority -publishedDate', // Urgent first, then newest
      limit,
    })
    
    return result.docs
  } catch (error) {
    console.error('Failed to fetch announcements:', error)
    return []
  }
}

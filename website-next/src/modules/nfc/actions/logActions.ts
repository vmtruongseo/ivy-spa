'use server'

import { getPayloadClient } from '@/lib/payload'

export async function getCardLogs({ page = 1, limit = 20, cardId }: { page?: number, limit?: number, cardId?: string }) {
  const payload = await getPayloadClient()
  
  const where: any = {}
  if (cardId) {
    where.card = { equals: cardId }
  }

  const result = await payload.find({
    collection: 'nfc-logs',
    where,
    page,
    limit,
    sort: '-timestamp',
    depth: 1 // Populate card and customer
  })

  return {
    docs: result.docs,
    totalPages: result.totalPages,
    page: result.page,
    totalDocs: result.totalDocs
  }
}

export async function getStaffTimekeepingLogs({ 
  page = 1, 
  limit = 50, 
  startDate, 
  endDate 
}: { 
  page?: number, 
  limit?: number, 
  startDate?: string, 
  endDate?: string 
}) {
  const payload = await getPayloadClient()

  const where: any = {
    action: { equals: 'checkin' }
  }

  if (startDate) {
    where.timestamp = {
      ...where.timestamp,
      greater_than_equal: startDate
    }
  }
  
  if (endDate) {
    where.timestamp = {
      ...where.timestamp,
      less_than_equal: endDate
    }
  }

  // Find all cards assigned to staff
  const staffCards = await payload.find({
    collection: 'nfc-cards',
    where: {
      'customer.relationTo': { equals: 'staff' }
    },
    limit: 1000,
    pagination: false
  })
  
  const staffCardIds = staffCards.docs.map(card => card.id)
  
  if (staffCardIds.length > 0) {
    where.card = { in: staffCardIds }
  } else {
    return { docs: [], totalPages: 0, page: 1, totalDocs: 0 }
  }

  const result = await payload.find({
    collection: 'nfc-logs',
    where,
    page,
    limit,
    sort: '-timestamp',
    depth: 2
  })

  return {
    docs: result.docs,
    totalPages: result.totalPages,
    page: result.page,
    totalDocs: result.totalDocs
  }
}


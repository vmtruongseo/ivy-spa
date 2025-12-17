'use server'

import { getPayloadClient } from '@/lib/payload'

export async function getCustomers({ page = 1, limit = 50, query = '' }: { page?: number, limit?: number, query?: string }) {
  const payload = await getPayloadClient()
  
  const where: any = {}
  
  if (query) {
    where['or'] = [
      { fullName: { contains: query } },
      { phone: { contains: query } },
      { email: { contains: query } }
    ]
  }

  const result = await payload.find({
    collection: 'customers',
    page,
    limit,
    where,
    sort: 'fullName'
  })

  return {
    docs: result.docs,
    totalPages: result.totalPages,
    page: result.page,
    totalDocs: result.totalDocs
  }
}

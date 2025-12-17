'use server'

import { getPayloadClient } from '@/lib/payload'

export async function searchStaff(query: string) {
  const payload = await getPayloadClient()
  
  const result = await payload.find({
    collection: 'staff',
    where: {
      or: [
        { name: { contains: query } },
        { email: { contains: query } },
        { phone: { contains: query } }
      ]
    },
    limit: 5
  })

  return result.docs.map(staff => ({
    id: staff.id,
    name: staff.name,
    email: staff.email,
    phone: staff.phone,
    roles: staff.roles
  }))
}

export async function searchCustomers(query: string) {
    const payload = await getPayloadClient()
    
    const result = await payload.find({
      collection: 'customers',
      where: {
        or: [
          { fullName: { contains: query } },
          { phone: { contains: query } },
          { email: { contains: query } }
        ]
      },
      limit: 5
    })
  
    return result.docs.map(customer => ({
      id: customer.id,
      name: customer.fullName,
      phone: customer.phone,
      email: customer.email
    }))
  }

'use server'

import { getPayloadClient } from '@/lib/payload'
import { revalidatePath } from 'next/cache'

export type DependencySummary = {
  collection: string
  count: number
}

export async function getDependencySummary(id: string, collection: 'users' | 'staff' | 'locations'): Promise<DependencySummary[]> {
  const payload = await getPayloadClient()
  const summary: DependencySummary[] = []

  try {
    if (collection === 'users') {
      // Check Posts (author)
      const posts = await payload.find({ collection: 'posts', where: { author: { equals: id } }, limit: 0 })
      if (posts.totalDocs > 0) summary.push({ collection: 'posts', count: posts.totalDocs })

      // Check Rosters (staff -> user)
      const rosters = await payload.find({ collection: 'rosters', where: { staff: { equals: id } }, limit: 0 })
      if (rosters.totalDocs > 0) summary.push({ collection: 'rosters', count: rosters.totalDocs })
      
      // Check Orders (customerInfo.user)
      const orders = await payload.find({ collection: 'orders', where: { 'customerInfo.user': { equals: id } }, limit: 0 })
      if (orders.totalDocs > 0) summary.push({ collection: 'orders', count: orders.totalDocs })
    }

    if (collection === 'staff') {
      // Check Bookings (staff)
      const bookings = await payload.find({ collection: 'bookings', where: { staff: { equals: id } }, limit: 0 })
      if (bookings.totalDocs > 0) summary.push({ collection: 'bookings', count: bookings.totalDocs })
    }
    
    if (collection === 'locations') {
        // Check Bookings (location)
        const bookings = await payload.find({ collection: 'bookings', where: { location: { equals: id } }, limit: 0 })
        if (bookings.totalDocs > 0) summary.push({ collection: 'bookings', count: bookings.totalDocs })
        
        // Check Rosters (location)
        const rosters = await payload.find({ collection: 'rosters', where: { location: { equals: id } }, limit: 0 })
        if (rosters.totalDocs > 0) summary.push({ collection: 'rosters', count: rosters.totalDocs })
    }
  } catch (e) {
    console.error('Error checking dependencies', e)
  }

  return summary
}

export async function safeDelete(id: string, collection: 'users' | 'staff' | 'locations', transferToId?: string) {
  const payload = await getPayloadClient()

  // 1. Check dependencies
  const deps = await getDependencySummary(id, collection)
  const totalDeps = deps.reduce((acc, curr) => acc + curr.count, 0)

  if (totalDeps > 0 && !transferToId) {
    return { 
        success: false, 
        error: `Cannot delete. Found ${totalDeps} related items in [${deps.map(d => d.collection).join(', ')}]. Please provide a transfer ID.`,
        dependencies: deps
    }
  }

  try {
    // 2. Transfer if needed
    if (transferToId && totalDeps > 0) {
        if (collection === 'users') {
            if (deps.some(d => d.collection === 'posts'))
                await payload.update({ collection: 'posts', where: { author: { equals: id } }, data: { author: transferToId } })
            if (deps.some(d => d.collection === 'rosters'))
                await payload.update({ collection: 'rosters', where: { staff: { equals: id } }, data: { staff: transferToId } })
            if (deps.some(d => d.collection === 'orders'))
                await payload.update({ 
                    collection: 'orders', 
                    where: { 'customerInfo.user': { equals: id } }, 
                    data: { 'customerInfo.user': transferToId } as any
                })
        }
        if (collection === 'staff') {
            if (deps.some(d => d.collection === 'bookings'))
                await payload.update({ collection: 'bookings', where: { staff: { equals: id } }, data: { staff: transferToId } })
        }
        if (collection === 'locations') {
            if (deps.some(d => d.collection === 'bookings'))
                await payload.update({ collection: 'bookings', where: { location: { equals: id } }, data: { location: transferToId } })
            if (deps.some(d => d.collection === 'rosters'))
                await payload.update({ collection: 'rosters', where: { location: { equals: id } }, data: { location: transferToId } })
        }
    }

    // 3. Delete
    await payload.delete({
      collection: collection as any,
      id: id,
    })

    revalidatePath('/webapp')
    return { success: true }
  } catch (error: any) {
    console.error('Safe delete failed:', error)
    return { success: false, error: error.message }
  }
}

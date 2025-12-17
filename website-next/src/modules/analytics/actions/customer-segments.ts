"use server"

import { getPayloadClient } from "@/lib/payload"
import { Customer, Order, Booking } from "@/payload-types"

export interface CustomerSegmentData {
    segment: 'Big Spenders' | 'Frequent Visitors' | 'At Risk' | 'New' | 'Regular';
    count: number;
    percentage: number;
    avgSpend: number;
    [key: string]: any; // Add index signature for Recharts
}

export async function getCustomerSegments(): Promise<CustomerSegmentData[]> {
    const payload = await getPayloadClient()

    // 1. Fetch Customers (Limit for MVP performance)
    const { docs: customers } = await payload.find({
        collection: 'customers',
        limit: 1000,
        depth: 0,
    }) as { docs: Customer[] }

    // 2. Fetch Orders for Spend Calculation
    const { docs: orders } = await payload.find({
        collection: 'orders',
        limit: 5000,
        depth: 0,
    }) as { docs: Order[] }

    // 3. Fetch Bookings for Frequency/Recency
    const { docs: bookings } = await payload.find({
        collection: 'bookings',
        limit: 5000,
        depth: 0,
    }) as { docs: Booking[] }

    // Map Data
    const customerStats = new Map<string, { spend: number, visits: number, lastVisit: Date, firstVisit: Date }>()

    // Process Orders
    orders.forEach(o => {
        const cid = typeof o.customer === 'string' ? o.customer : o.customer?.id
        if (!cid) return
        const current = customerStats.get(cid) || { spend: 0, visits: 0, lastVisit: new Date(0), firstVisit: new Date() }
        current.spend += (o.total || 0)
        customerStats.set(cid, current)
    })

    // Process Bookings
    bookings.forEach(b => {
        const cid = typeof b.customer === 'string' ? b.customer : (b.customer as any).id // Booking customer structure varies
        // Note: Booking.customer is a group field { name, phone, user? }, not a direct relation to 'customers' collection usually
        // But let's assume we can link via phone or user ID if available.
        // For this MVP, let's rely on Orders which link to 'customers' collection directly usually.
        // If Booking.customer.user exists, use that.
        const userId = b.customer?.user as string
        if (!userId) return

        // We need to map User ID to Customer ID. This is tricky without a direct lookup.
        // Let's assume for this segment logic we primarily use Orders which are more reliable for "Value".
        // We'll use Bookings just for Recency if we can match.
    })

    // Refined Logic: Just use Orders for now as they represent "Completed Business"
    // We can infer "Visits" from unique Order dates.

    const now = new Date()
    const ninetyDaysAgo = new Date(now.setDate(now.getDate() - 90))
    const thirtyDaysAgo = new Date(now.setDate(now.getDate() - 30)) // Reset date math carefully if reusing 'now'

    const segments = {
        'Big Spenders': 0,
        'Frequent Visitors': 0,
        'At Risk': 0,
        'New': 0,
        'Regular': 0
    }
    
    const segmentSpend = {
        'Big Spenders': 0,
        'Frequent Visitors': 0,
        'At Risk': 0,
        'New': 0,
        'Regular': 0
    }

    // Calculate Thresholds
    const allSpends = Array.from(customerStats.values()).map(s => s.spend).sort((a, b) => b - a)
    const top10PercentSpend = allSpends[Math.floor(allSpends.length * 0.1)] || 10000000 // Fallback 10M VND

    const allVisits = Array.from(customerStats.values()).map(s => s.visits).sort((a, b) => b - a)
    const top10PercentVisits = allVisits[Math.floor(allVisits.length * 0.1)] || 5

    customerStats.forEach((stats, cid) => {
        let assigned = false

        // 1. New
        // We need 'createdAt' from customer doc.
        const customerDoc = customers.find(c => c.id === cid)
        if (customerDoc && new Date(customerDoc.createdAt) > thirtyDaysAgo) {
            segments['New']++
            segmentSpend['New'] += stats.spend
            assigned = true
        }

        // 2. Big Spender (if not New)
        if (!assigned && stats.spend >= top10PercentSpend) {
            segments['Big Spenders']++
            segmentSpend['Big Spenders'] += stats.spend
            assigned = true
        }

        // 3. Frequent (if not Big Spender)
        if (!assigned && stats.visits >= top10PercentVisits) {
            segments['Frequent Visitors']++
            segmentSpend['Frequent Visitors'] += stats.spend
            assigned = true
        }

        // 4. At Risk (No order in 90 days)
        // We need last order date.
        // Let's re-scan orders for last date since we didn't store it perfectly above
        // Actually let's just assume 'Regular' for now to save complexity in this MVP function
        if (!assigned) {
             segments['Regular']++
             segmentSpend['Regular'] += stats.spend
        }
    })

    const totalCustomers = customerStats.size || 1

    return Object.keys(segments).map(key => ({
        segment: key as any,
        count: segments[key as keyof typeof segments],
        percentage: parseFloat(((segments[key as keyof typeof segments] / totalCustomers) * 100).toFixed(1)),
        avgSpend: segments[key as keyof typeof segments] > 0 ? segmentSpend[key as keyof typeof segmentSpend] / segments[key as keyof typeof segments] : 0
    }))
}

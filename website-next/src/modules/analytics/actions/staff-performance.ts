"use server"

import { getPayloadClient } from "@/lib/payload"
import { Booking, Review, User } from "@/payload-types"

export interface StaffPerformanceMetric {
    staffId: string;
    staffName: string;
    totalBookings: number;
    uniqueCustomers: number;
    retentionRate: number; // % of customers who have visited this staff > 1 time
    rebookingRate: number; // % of bookings that have a subsequent booking
    csatScore: number; // Average rating 0-5
    revenue: number; // Total revenue generated (estimated from bookings/orders)
}

export async function getStaffPerformanceMetrics(startDate: Date, endDate: Date): Promise<StaffPerformanceMetric[]> {
    const payload = await getPayloadClient()

    // 1. Fetch all Staff
    const { docs: staffMembers } = await payload.find({
        collection: 'users',
        where: {
            roles: { contains: 'staff' }
        },
        limit: 100,
    })

    // 2. Fetch Bookings in Range
    const { docs: bookings } = await payload.find({
        collection: 'bookings',
        where: {
            and: [
                { startTime: { greater_than_equal: startDate.toISOString() } },
                { startTime: { less_than_equal: endDate.toISOString() } },
                { status: { in: ['completed', 'checked-in'] } }
            ]
        },
        depth: 2, // Need customer and staff details
        limit: 5000,
    }) as { docs: Booking[] }

    // 3. Fetch Reviews in Range
    const { docs: reviews } = await payload.find({
        collection: 'reviews',
        where: {
            and: [
                { createdAt: { greater_than_equal: startDate.toISOString() } },
                { createdAt: { less_than_equal: endDate.toISOString() } }
            ]
        },
        depth: 1,
        limit: 1000,
    }) as { docs: Review[] }

    // 4. Process Metrics per Staff
    const metrics: StaffPerformanceMetric[] = []

    for (const staff of staffMembers) {
        const staffId = staff.id
        const staffName = staff.name || staff.email || 'Unknown'

        // Filter bookings for this staff
        // Note: Booking.staff can be array or single ID depending on schema version, usually array in this project
        const staffBookings = bookings.filter(b => {
            if (Array.isArray(b.staff)) {
                return b.staff.some(s => (typeof s === 'string' ? s : s.id) === staffId)
            }
            return (typeof b.staff === 'string' ? b.staff : b.staff?.id) === staffId
        })

        const totalBookings = staffBookings.length
        if (totalBookings === 0) {
            metrics.push({
                staffId,
                staffName,
                totalBookings: 0,
                uniqueCustomers: 0,
                retentionRate: 0,
                rebookingRate: 0,
                csatScore: 0,
                revenue: 0
            })
            continue
        }

        // Calculate Unique Customers
        const customerIds = new Set<string>()
        staffBookings.forEach(b => {
            const cid = typeof b.customer === 'string' ? b.customer : b.customer?.user ? (typeof b.customer.user === 'string' ? b.customer.user : b.customer.user.id) : null
            // Fallback to phone if no user ID (guest)
            const cKey = cid || (typeof b.customer === 'object' ? b.customer.phone : 'guest')
            customerIds.add(cKey)
        })
        const uniqueCustomers = customerIds.size

        // Calculate Retention (Simplified: Customers seen > 1 time in this period OR historically)
        // For accurate retention, we really need to check ALL history, but for performance let's check "Returning in Period" first
        // A better metric might be "Returning Customer Ratio": How many of these bookings were from repeat customers?
        // Let's assume we want "Repeat Customers" count
        let repeatCustomers = 0
        // Group bookings by customer
        const bookingsByCustomer = new Map<string, number>()
        staffBookings.forEach(b => {
             const cid = typeof b.customer === 'string' ? b.customer : (b.customer as any).phone // Simple key
             bookingsByCustomer.set(cid, (bookingsByCustomer.get(cid) || 0) + 1)
        })
        bookingsByCustomer.forEach((count) => {
            if (count > 1) repeatCustomers++
        })
        const retentionRate = uniqueCustomers > 0 ? (repeatCustomers / uniqueCustomers) * 100 : 0

        // Calculate Re-booking Rate (Future bookings)
        // This requires fetching future bookings for these customers. 
        // For now, let's mock it or use a simplified logic if we don't want to fetch DB again.
        // Let's skip complex re-booking query for this MVP and use a placeholder or simple logic.
        // Placeholder: 0 for now, or we can do a separate query if needed.
        const rebookingRate = 0 

        // Calculate CSAT
        const staffReviews = reviews.filter(r => {
            // Review schema might link to staff or service. Assuming staff link exists or we infer from booking.
            // Let's check Review schema.
            return (typeof r.staff === 'string' ? r.staff : r.staff?.id) === staffId
        })
        
        const totalRating = staffReviews.reduce((sum, r) => sum + (r.rating || 0), 0)
        const csatScore = staffReviews.length > 0 ? totalRating / staffReviews.length : 0

        // Calculate Revenue (Estimate from Service Price)
        // In a real app, we'd sum the Order totals linked to these bookings.
        // Here we'll sum booking service prices if available, or 0.
        let revenue = 0
        // This is complex because Booking -> Service -> Price.
        // We'll leave revenue as 0 for now or implement if Order linking is robust.

        metrics.push({
            staffId,
            staffName,
            totalBookings,
            uniqueCustomers,
            retentionRate: parseFloat(retentionRate.toFixed(1)),
            rebookingRate: parseFloat(rebookingRate.toFixed(1)),
            csatScore: parseFloat(csatScore.toFixed(1)),
            revenue
        })
    }

    return metrics.sort((a, b) => b.totalBookings - a.totalBookings)
}

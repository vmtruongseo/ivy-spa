"use server"

import { getPayloadClient } from "@/lib/payload"
import { Order, Booking, Service, Product, User, Review, TreatmentCourse, Campaign } from "@/payload-types"

export async function getRevenueStats(startDate: Date, endDate: Date) {
    const payload = await getPayloadClient()
    
    // 1. Fetch Orders
    const { docs: orders } = await payload.find({
        collection: 'orders',
        where: {
            and: [
                { createdAt: { greater_than_equal: startDate.toISOString() } },
                { createdAt: { less_than_equal: endDate.toISOString() } },
                { status: { equals: 'completed' } }
            ]
        },
        depth: 1,
        limit: 5000,
    }) as { docs: Order[] }

    // 2. Calculate Totals
    let totalRevenue = 0
    let serviceRevenue = 0
    let productRevenue = 0
    const dailyMap = new Map<string, number>()

    orders.forEach(order => {
        totalRevenue += order.total || 0
        
        // Daily Data
        const dateKey = new Date(order.createdAt).toISOString().split('T')[0]
        dailyMap.set(dateKey, (dailyMap.get(dateKey) || 0) + (order.total || 0))

        // Split Revenue
        if (order.items) {
            order.items.forEach(item => {
                const itemTotal = (item.price || 0) * (item.quantity || 1)
                if (item.service) serviceRevenue += itemTotal
                if (item.product) productRevenue += itemTotal
            })
        }
    })

    // 3. Format Daily Data
    const dailyData = Array.from(dailyMap.entries())
        .map(([date, value]) => ({ date, value }))
        .sort((a, b) => a.date.localeCompare(b.date))

    // 4. Calculate Growth (Mock for now, requires fetching previous period)
    const growth = 12.5 

    return {
        totalRevenue,
        serviceRevenue,
        productRevenue,
        growth,
        dailyData
    }
}

export async function getTopServices() {
    const payload = await getPayloadClient()
    
    const { docs: orders } = await payload.find({
        collection: 'orders',
        where: { status: { equals: 'completed' } },
        depth: 1,
        limit: 5000,
    }) as { docs: Order[] }

    const stats = new Map<string, { name: string, count: number, revenue: number }>()

    orders.forEach(order => {
        if (order.items) {
            order.items.forEach(item => {
                if (item.service && typeof item.service !== 'string') {
                    const id = item.service.id
                    const name = (typeof item.service.name === 'string' ? item.service.name : (item.service.name as any)?.vi) || 'Unknown Service'
                    const itemTotal = (item.price || 0) * (item.quantity || 1)

                    if (!stats.has(id)) {
                        stats.set(id, { name, count: 0, revenue: 0 })
                    }
                    const entry = stats.get(id)!
                    entry.count += (item.quantity || 1)
                    entry.revenue += itemTotal
                }
            })
        }
    })

    return Array.from(stats.values())
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, 10)
}

export async function getTopProducts() {
    const payload = await getPayloadClient()
    
    const { docs: orders } = await payload.find({
        collection: 'orders',
        where: { status: { equals: 'completed' } },
        depth: 1,
        limit: 5000,
    }) as { docs: Order[] }

    const stats = new Map<string, { name: string, count: number, revenue: number }>()

    orders.forEach(order => {
        if (order.items) {
            order.items.forEach(item => {
                if (item.product && typeof item.product !== 'string') {
                    const id = item.product.id
                    const name = item.product.name || 'Unknown Product'
                    const itemTotal = (item.price || 0) * (item.quantity || 1)

                    if (!stats.has(id)) {
                        stats.set(id, { name, count: 0, revenue: 0 })
                    }
                    const entry = stats.get(id)!
                    entry.count += (item.quantity || 1)
                    entry.revenue += itemTotal
                }
            })
        }
    })

    return Array.from(stats.values())
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, 10)
}

export async function getTopStaff(roles?: string[]) {
    const payload = await getPayloadClient()
    
    // Fetch Orders and Bookings
    const { docs: orders } = await payload.find({
        collection: 'orders',
        depth: 1,
        limit: 5000,
    }) as { docs: Order[] }

    const stats = new Map<string, { 
        id: string, 
        name: string, 
        role: string,
        salesCount: number, 
        salesRevenue: number,
        servicesPerformed: number 
    }>()

    // Helper to init staff
    const initStaff = (user: any) => {
        if (!stats.has(user.id)) {
            const firstRole = user.roles?.[0]
            const roleName = typeof firstRole === 'string' ? firstRole : (firstRole as any)?.name || 'staff'
            
            stats.set(user.id, {
                id: user.id,
                name: user.name || 'Unknown',
                role: String(roleName),
                salesCount: 0,
                salesRevenue: 0,
                servicesPerformed: 0
            })
        }
        return stats.get(user.id)!
    }

    orders.forEach(order => {
        // 1. Sales Performance (Created By)
        if (order.createdBy && typeof order.createdBy !== 'string') {
            const staff = initStaff(order.createdBy)
            staff.salesCount += 1
            staff.salesRevenue += (order.total || 0)
        }

        // 2. Service Performance (Items)
        if (order.items) {
            order.items.forEach(item => {
                if (item.staff && typeof item.staff !== 'string') {
                    const staff = initStaff(item.staff)
                    staff.servicesPerformed += (item.quantity || 1)
                }
            })
        }
    })

    let result = Array.from(stats.values())

    // Filter by roles if provided
    if (roles && roles.length > 0) {
        result = result.filter(s => roles.includes(s.role))
    }

    return result.sort((a, b) => b.salesRevenue - a.salesRevenue).slice(0, 10)
}

export async function getTopLocations() {
    const payload = await getPayloadClient()
    
    const { docs: orders } = await payload.find({
        collection: 'orders',
        where: { status: { equals: 'completed' } },
        depth: 1,
        limit: 5000,
    }) as { docs: Order[] }

    const stats = new Map<string, { name: string, revenue: number }>()

    orders.forEach(order => {
        if (order.location && typeof order.location !== 'string') {
            const id = order.location.id
            const name = order.location.name || 'Unknown Location'
            
            if (!stats.has(id)) {
                stats.set(id, { name, revenue: 0 })
            }
            stats.get(id)!.revenue += (order.total || 0)
        }
    })

    return Array.from(stats.values()).sort((a, b) => b.revenue - a.revenue)
}

export async function getServiceCategoryStats() {
    const payload = await getPayloadClient()
    
    const { docs: orders } = await payload.find({
        collection: 'orders',
        where: { status: { equals: 'completed' } },
        depth: 2, // Need depth 2 to get category from service
        limit: 5000,
    }) as { docs: Order[] }

    const stats = new Map<string, { name: string, revenue: number, count: number }>()

    orders.forEach(order => {
        if (order.items) {
            order.items.forEach(item => {
                if (item.service && typeof item.service !== 'string') {
                    const service = item.service as any // Cast to any to access category safely
                    if (service.category) {
                        const category = service.category
                        const id = typeof category === 'string' ? category : category.id
                        const name = typeof category === 'string' ? 'Unknown' : (category.title || category.name || 'Unknown Category')
                        const itemTotal = (item.price || 0) * (item.quantity || 1)

                        if (!stats.has(id)) {
                            stats.set(id, { name, revenue: 0, count: 0 })
                        }
                        const entry = stats.get(id)!
                        entry.revenue += itemTotal
                        entry.count += (item.quantity || 1)
                    }
                }
            })
        }
    })

    return Array.from(stats.values()).sort((a, b) => b.revenue - a.revenue)
}

export async function getProductCategoryStats() {
    const payload = await getPayloadClient()
    
    const { docs: orders } = await payload.find({
        collection: 'orders',
        where: { status: { equals: 'completed' } },
        depth: 2,
        limit: 5000,
    }) as { docs: Order[] }

    const stats = new Map<string, { name: string, revenue: number, count: number }>()

    orders.forEach(order => {
        if (order.items) {
            order.items.forEach(item => {
                if (item.product && typeof item.product !== 'string') {
                    const product = item.product as any
                    if (product.category) {
                        const category = product.category
                        const id = typeof category === 'string' ? category : category.id
                        const name = typeof category === 'string' ? 'Unknown' : (category.title || category.name || 'Unknown Category')
                        const itemTotal = (item.price || 0) * (item.quantity || 1)

                        if (!stats.has(id)) {
                            stats.set(id, { name, revenue: 0, count: 0 })
                        }
                        const entry = stats.get(id)!
                        entry.revenue += itemTotal
                        entry.count += (item.quantity || 1)
                    }
                }
            })
        }
    })

    return Array.from(stats.values()).sort((a, b) => b.revenue - a.revenue)
}

export async function getCustomerStats(startDate?: Date, endDate?: Date) {
    const payload = await getPayloadClient()
    
    const where: any = { status: { equals: 'completed' } }
    if (startDate && endDate) {
        where.and = [
            { createdAt: { greater_than_equal: startDate.toISOString() } },
            { createdAt: { less_than_equal: endDate.toISOString() } }
        ]
    }

    const { docs: orders } = await payload.find({
        collection: 'orders',
        where,
        depth: 1,
        limit: 5000,
    }) as { docs: Order[] }

    const customerStats = new Map<string, { name: string, totalSpent: number, orderCount: number }>()
    let newCustomers = 0
    let returningCustomers = 0
    let totalRevenue = 0

    // Simple logic: if customer has > 1 order, they are returning. 
    // Note: This logic is per-fetch batch. Ideally should query user history.
    // For now, we aggregate based on the fetched orders.

    orders.forEach(order => {
        let id = '';
        let name = 'Unknown Customer';

        if (order.customer && typeof order.customer !== 'string') {
            id = order.customer.id;
            name = (order.customer as any).fullName || 'Unknown Customer';
        } else if (order.customerInfo && order.customerInfo.fullName) {
            // Fallback to customerInfo if relation is missing
            id = order.customerInfo.phone || order.customerInfo.email || `guest-${order.id}`;
            name = order.customerInfo.fullName;
        }

        if (id) {
            if (!customerStats.has(id)) {
                customerStats.set(id, { name, totalSpent: 0, orderCount: 0 })
            }
            const entry = customerStats.get(id)!
            entry.totalSpent += (order.total || 0)
            entry.orderCount += 1
            totalRevenue += (order.total || 0)
        }
    })

    const customers = Array.from(customerStats.values())
    customers.forEach(c => {
        if (c.orderCount > 1) returningCustomers++
        else newCustomers++
    })

    const topSpenders = customers.sort((a, b) => b.totalSpent - a.totalSpent).slice(0, 10)
    const aov = orders.length > 0 ? totalRevenue / orders.length : 0

    return {
        newCustomers,
        returningCustomers,
        topSpenders,
        aov
    }
}

export async function getBookingStats(startDate?: Date, endDate?: Date) {
    const payload = await getPayloadClient()
    
    const where: any = {}
    if (startDate && endDate) {
        where.and = [
            { startTime: { greater_than_equal: startDate.toISOString() } },
            { startTime: { less_than_equal: endDate.toISOString() } }
        ]
    }

    const { docs: bookings } = await payload.find({
        collection: 'bookings',
        where,
        limit: 5000,
    }) as { docs: Booking[] }

    const statusStats = new Map<string, number>()
    
    bookings.forEach(booking => {
        const status = booking.status || 'unknown'
        statusStats.set(status, (statusStats.get(status) || 0) + 1)
    })

    return Array.from(statusStats.entries()).map(([name, value]) => ({ name, value }))
}

export async function getReviewStats(startDate?: Date, endDate?: Date) {
    const payload = await getPayloadClient()
    
    const where: any = {}
    if (startDate && endDate) {
        where.and = [
            { createdAt: { greater_than_equal: startDate.toISOString() } },
            { createdAt: { less_than_equal: endDate.toISOString() } }
        ]
    }

    const { docs: reviews } = await payload.find({
        collection: 'reviews',
        where,
        limit: 1000,
    }) as { docs: Review[] }

    let totalRating = 0
    let count = 0
    const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }

    reviews.forEach(review => {
        if (review.rating) {
            totalRating += review.rating
            count++
            const r = Math.round(review.rating) as 1|2|3|4|5
            if (distribution[r] !== undefined) distribution[r]++
        }
    })

    return {
        averageRating: count > 0 ? totalRating / count : 0,
        totalReviews: count,
        distribution
    }
}

export async function getTreatmentStats(startDate?: Date, endDate?: Date) {
    const payload = await getPayloadClient()
    
    const where: any = {}
    if (startDate && endDate) {
        where.and = [
            { createdAt: { greater_than_equal: startDate.toISOString() } },
            { createdAt: { less_than_equal: endDate.toISOString() } }
        ]
    }

    const { docs: courses } = await payload.find({
        collection: 'treatment-courses',
        where,
        limit: 1000,
    }) as { docs: TreatmentCourse[] }

    let active = 0
    let completed = 0
    let total = 0

    courses.forEach(course => {
        total++
        if (course.status === 'active') active++
        if (course.status === 'completed') completed++
    })

    return {
        active,
        completed,
        total,
        completionRate: total > 0 ? (completed / total) * 100 : 0
    }
}

export async function getMarketingStats(startDate?: Date, endDate?: Date) {
    const payload = await getPayloadClient()
    
    const where: any = {}
    if (startDate && endDate) {
        where.and = [
            { createdAt: { greater_than_equal: startDate.toISOString() } },
            { createdAt: { less_than_equal: endDate.toISOString() } }
        ]
    }

    const { docs: campaigns } = await payload.find({
        collection: 'campaigns',
        where,
        limit: 100,
    }) as { docs: Campaign[] }

    // Mocking funnel data for now as we don't have direct tracking yet
    // In real implementation, we would aggregate from 'leads' or 'sessions'
    const funnel = [
        { stage: 'Impressions', value: 12500 },
        { stage: 'Clicks', value: 3200 },
        { stage: 'Leads', value: 850 },
        { stage: 'Bookings', value: 120 },
        { stage: 'Sales', value: 95 }
    ]

    const activeCampaigns = campaigns.filter(c => c.status === 'scheduled' || c.status === 'sent').length

    return {
        activeCampaigns,
        funnel
    }
}

export async function getSupportStats() {
    const payload = await getPayloadClient()
    
    // Fetch Chat Sessions
    const { docs: sessions } = await payload.find({
        collection: 'chat-sessions',
        limit: 1000,
    })
    
    // Fetch Tickets (Contact Submissions)
    const { docs: tickets } = await payload.find({
        collection: 'contact-submissions',
        limit: 1000,
    })

    const totalSessions = sessions.length
    const resolvedSessions = sessions.filter(s => s.status === 'closed').length
    const resolutionRate = totalSessions > 0 ? (resolvedSessions / totalSessions) * 100 : 0

    const totalTickets = tickets.length
    const resolvedTickets = tickets.filter(t => t.status === 'resolved').length
    const ticketResolutionRate = totalTickets > 0 ? (resolvedTickets / totalTickets) * 100 : 0

    // Mock Avg Response Time (in minutes) until we have real tracking
    // In future: Calculate (First Agent Reply - User Message)
    const avgResponseTime = 5.2 

    return {
        totalSessions,
        resolvedSessions,
        resolutionRate,
        totalTickets,
        resolvedTickets,
        ticketResolutionRate,
        avgResponseTime
    }
}

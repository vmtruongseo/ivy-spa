"use server"

import { getPayloadClient } from "@/lib/payload"
import { Order, Booking, Service, Product, User } from "@/payload-types"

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

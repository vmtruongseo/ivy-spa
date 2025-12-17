"use server"

import { getPayloadClient } from "@/lib/payload"
import { Order, Booking, Customer, Service, Product, Staff, Location } from "@/payload-types"

interface ReportConfig {
    startDate: Date;
    endDate: Date;
    metrics: string[];
    groupBy: string;
}

export async function generateCustomReport({ startDate, endDate, metrics, groupBy }: ReportConfig) {
    const payload = await getPayloadClient()
    const start = new Date(startDate).toISOString()
    const end = new Date(endDate).toISOString()

    // Fetch Data based on metrics
    let orders: Order[] = []
    let bookings: Booking[] = []
    let newCustomers: Customer[] = []

    const needsRevenue = metrics.some(m => m.includes('Revenue'))
    const needsBookings = metrics.includes('bookingsCount')
    const needsCustomers = metrics.includes('newCustomers')

    if (needsRevenue) {
        const result = await payload.find({
            collection: 'orders',
            where: {
                and: [
                    { createdAt: { greater_than_equal: start } },
                    { createdAt: { less_than_equal: end } },
                    { status: { equals: 'completed' } }
                ]
            },
            depth: 2, // Need depth 2 to get service category and staff details
            limit: 5000,
        })
        orders = result.docs as unknown as Order[]
    }

    if (needsBookings) {
        const result = await payload.find({
            collection: 'bookings',
            where: {
                and: [
                    { startTime: { greater_than_equal: start } },
                    { startTime: { less_than_equal: end } },
                    { status: { not_equals: 'cancelled' } }
                ]
            },
            depth: 1,
            limit: 5000,
        })
        bookings = result.docs as unknown as Booking[]
    }

    if (needsCustomers) {
        const result = await payload.find({
            collection: 'customers',
            where: {
                and: [
                    { createdAt: { greater_than_equal: start } },
                    { createdAt: { less_than_equal: end } }
                ]
            },
            limit: 5000,
        })
        newCustomers = result.docs as unknown as Customer[]
    }

    // Aggregation Logic
    const resultMap = new Map<string, any>()

    // Helper to get key based on groupBy
    const getKey = (date: string, item: any, type: 'order' | 'booking' | 'customer') => {
        const d = new Date(date)
        
        if (groupBy === 'day') {
            return d.toISOString().split('T')[0]
        }
        if (groupBy === 'month') {
            return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
        }
        
        if (groupBy === 'location') {
            if (type === 'order') return (item.location as Location)?.name || 'Unknown'
            if (type === 'booking') return (item.location as Location)?.name || 'Unknown'
            // Customers don't strictly belong to a location in this context, maybe skip or use a default
            return 'General' 
        }

        if (groupBy === 'staff') {
            // For orders, we handle item-level staff below
            if (type === 'booking') return (item.staff as Staff)?.name || 'Unassigned'
            return 'General'
        }

        if (groupBy === 'serviceCategory') {
            // For orders, we handle item-level category below
            if (type === 'booking') {
                const service = item.service as Service
                // Handle polymorphic service (array or object) - assuming object for now based on typical usage
                // If service is array, pick first? Or handle differently.
                // Let's assume simple case first.
                return (service?.category as any)?.name || 'Uncategorized'
            }
            return 'General'
        }

        return 'Total'
    }

    // Process Orders
    orders.forEach(order => {
        if (groupBy === 'staff' || groupBy === 'serviceCategory') {
            // Split by items
            order.items?.forEach(item => {
                let key = 'Unknown'
                if (groupBy === 'staff') {
                    key = (item.staff as Staff)?.name || 'Unassigned'
                } else if (groupBy === 'serviceCategory') {
                    if (item.type === 'service') {
                        key = ((item.service as Service)?.category as any)?.name || 'Uncategorized'
                    } else if (item.type === 'product') {
                        key = ((item.product as Product)?.category as any)?.name || 'Uncategorized'
                    } else {
                        key = 'Other'
                    }
                }

                if (!resultMap.has(key)) resultMap.set(key, initRow(key))
                const row = resultMap.get(key)
                
                const amount = (item.price || 0) * (item.quantity || 1)
                row.totalRevenue += amount
                if (item.type === 'service') row.serviceRevenue += amount
                if (item.type === 'product') row.productRevenue += amount
            })
        } else {
            // Group by Date or Location
            const key = getKey(order.createdAt, order, 'order')
            if (!resultMap.has(key)) resultMap.set(key, initRow(key))
            const row = resultMap.get(key)

            row.totalRevenue += order.total || 0
            order.items?.forEach(item => {
                const amount = (item.price || 0) * (item.quantity || 1)
                if (item.type === 'service') row.serviceRevenue += amount
                if (item.type === 'product') row.productRevenue += amount
            })
        }
    })

    // Process Bookings
    bookings.forEach(booking => {
        const key = getKey(booking.startTime, booking, 'booking')
        // If grouping by product-specific things (like product category), bookings don't apply
        // But if grouping by staff/location/date, they do.
        
        if (!resultMap.has(key)) resultMap.set(key, initRow(key))
        const row = resultMap.get(key)
        row.bookingsCount += 1
    })

    // Process Customers
    newCustomers.forEach(customer => {
        // Customers only really map to Date
        if (groupBy === 'day' || groupBy === 'month') {
            const key = getKey(customer.createdAt, customer, 'customer')
            if (!resultMap.has(key)) resultMap.set(key, initRow(key))
            const row = resultMap.get(key)
            row.newCustomers += 1
        } else {
            // If grouping by Staff/Location, new customers might not be easily attributable 
            // unless we have an 'acquiredBy' or 'homeLocation' field.
            // For now, we'll skip or put in 'General'
        }
    })

    // Convert Map to Array
    return Array.from(resultMap.values()).sort((a, b) => a.label.localeCompare(b.label))
}

function initRow(label: string) {
    return {
        label,
        totalRevenue: 0,
        serviceRevenue: 0,
        productRevenue: 0,
        bookingsCount: 0,
        newCustomers: 0
    }
}

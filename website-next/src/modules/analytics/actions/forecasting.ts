"use server"

import { getPayloadClient } from "@/lib/payload"
import { Order, Booking } from "@/payload-types"

export interface ForecastData {
    date: string;
    predictedValue: number;
    lowerBound: number;
    upperBound: number;
    metric: 'revenue' | 'bookings';
}

export async function getRevenueForecast(daysToForecast: number = 30): Promise<ForecastData[]> {
    const payload = await getPayloadClient()
    const today = new Date()
    const pastDays = 90 // Look back 90 days
    const startDate = new Date(today)
    startDate.setDate(today.getDate() - pastDays)

    // Fetch historical orders
    const { docs: orders } = await payload.find({
        collection: 'orders',
        where: {
            createdAt: { greater_than_equal: startDate.toISOString() }
        },
        limit: 5000,
    }) as { docs: Order[] }

    // Aggregate daily revenue
    const dailyRevenue = new Map<string, number>()
    orders.forEach(o => {
        const date = new Date(o.createdAt).toISOString().split('T')[0]
        dailyRevenue.set(date, (dailyRevenue.get(date) || 0) + (o.total || 0))
    })

    // Calculate Average Daily Revenue (Simple Moving Average)
    let totalRev = 0
    let count = 0
    dailyRevenue.forEach(val => {
        totalRev += val
        count++
    })
    const avgDailyRevenue = count > 0 ? totalRev / count : 0

    // Generate Forecast
    const forecast: ForecastData[] = []
    for (let i = 1; i <= daysToForecast; i++) {
        const futureDate = new Date(today)
        futureDate.setDate(today.getDate() + i)
        const dateStr = futureDate.toISOString().split('T')[0]

        // Simple projection: Average + random variance for demo (or trend)
        // In real app, use linear regression or ARIMA
        const variance = avgDailyRevenue * 0.1 // +/- 10%
        const predicted = avgDailyRevenue
        
        forecast.push({
            date: dateStr,
            predictedValue: parseFloat(predicted.toFixed(2)),
            lowerBound: parseFloat((predicted - variance).toFixed(2)),
            upperBound: parseFloat((predicted + variance).toFixed(2)),
            metric: 'revenue'
        })
    }

    return forecast
}

export async function getBookingForecast(daysToForecast: number = 14): Promise<ForecastData[]> {
    const payload = await getPayloadClient()
    const today = new Date()
    const pastDays = 60
    const startDate = new Date(today)
    startDate.setDate(today.getDate() - pastDays)

    // Fetch historical bookings
    const { docs: bookings } = await payload.find({
        collection: 'bookings',
        where: {
            startTime: { greater_than_equal: startDate.toISOString() }
        },
        limit: 5000,
    }) as { docs: Booking[] }

    // Aggregate daily bookings
    const dailyBookings = new Map<string, number>()
    bookings.forEach(b => {
        const date = new Date(b.startTime).toISOString().split('T')[0]
        dailyBookings.set(date, (dailyBookings.get(date) || 0) + 1)
    })

    // Calculate Average by Day of Week (Seasonality)
    const dowStats = new Map<number, { sum: number, count: number }>()
    dailyBookings.forEach((count, dateStr) => {
        const dow = new Date(dateStr).getDay()
        const current = dowStats.get(dow) || { sum: 0, count: 0 }
        dowStats.set(dow, { sum: current.sum + count, count: current.count + 1 })
    })

    // Generate Forecast
    const forecast: ForecastData[] = []
    for (let i = 1; i <= daysToForecast; i++) {
        const futureDate = new Date(today)
        futureDate.setDate(today.getDate() + i)
        const dateStr = futureDate.toISOString().split('T')[0]
        const dow = futureDate.getDay()

        const stats = dowStats.get(dow)
        const predicted = stats && stats.count > 0 ? stats.sum / stats.count : 0
        const variance = predicted * 0.2 // +/- 20%

        forecast.push({
            date: dateStr,
            predictedValue: Math.round(predicted),
            lowerBound: Math.max(0, Math.round(predicted - variance)),
            upperBound: Math.round(predicted + variance),
            metric: 'bookings'
        })
    }

    return forecast
}

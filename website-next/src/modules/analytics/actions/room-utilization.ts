"use server"

import { getPayloadClient } from "@/lib/payload"
import { Booking, Room } from "@/payload-types"

export interface RoomUtilizationMetric {
    roomId: string;
    roomName: string;
    locationName: string;
    totalCapacity: number;
    bookedHours: number;
    availableHours: number;
    utilizationRate: number; // %
    bookingsCount: number;
}

export async function getRoomUtilizationMetrics(startDate: Date, endDate: Date): Promise<RoomUtilizationMetric[]> {
    const payload = await getPayloadClient()

    // 1. Fetch all Rooms
    const { docs: rooms } = await payload.find({
        collection: 'rooms',
        limit: 100,
        depth: 1, // To get location name
    }) as { docs: Room[] }

    // 2. Fetch Bookings in Range
    const { docs: bookings } = await payload.find({
        collection: 'bookings',
        where: {
            and: [
                { startTime: { greater_than_equal: startDate.toISOString() } },
                { startTime: { less_than_equal: endDate.toISOString() } },
                { status: { in: ['confirmed', 'checked-in', 'in-service', 'completed'] } }
            ]
        },
        limit: 5000,
        depth: 0, // ID only for room check
    }) as { docs: Booking[] }

    // 3. Calculate Time Range in Hours
    // Assume 12 hours per day operation (9 AM - 9 PM)
    const daysDiff = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24))
    const operationalHoursPerDay = 12
    const totalOperationalHours = daysDiff * operationalHoursPerDay

    const metrics: RoomUtilizationMetric[] = []

    for (const room of rooms) {
        const roomId = room.id
        const roomName = room.name
        const locationName = typeof room.location === 'object' ? room.location.name : 'Unknown Location'
        const capacity = room.capacity || 1

        // Filter bookings for this room
        const roomBookings = bookings.filter(b => {
            return (typeof b.room === 'string' ? b.room : b.room?.id) === roomId
        })

        // Calculate Booked Hours
        let bookedMinutes = 0
        roomBookings.forEach(b => {
            const start = new Date(b.startTime)
            const end = new Date(b.endTime)
            const duration = (end.getTime() - start.getTime()) / (1000 * 60) // minutes
            bookedMinutes += duration
        })

        const bookedHours = bookedMinutes / 60
        const availableHours = totalOperationalHours * capacity // Total capacity hours
        
        const utilizationRate = availableHours > 0 ? (bookedHours / availableHours) * 100 : 0

        metrics.push({
            roomId,
            roomName,
            locationName,
            totalCapacity: capacity,
            bookedHours: parseFloat(bookedHours.toFixed(1)),
            availableHours: parseFloat(availableHours.toFixed(1)),
            utilizationRate: parseFloat(utilizationRate.toFixed(1)),
            bookingsCount: roomBookings.length
        })
    }

    return metrics.sort((a, b) => b.utilizationRate - a.utilizationRate)
}

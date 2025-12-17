"use server"

import { getPayloadClient } from "@/lib/payload"
import { Attendance } from "@/payload-types"
import { revalidatePath } from "next/cache"

export async function getLocations() {
    const payload = await getPayloadClient()
    const { docs } = await payload.find({
        collection: 'locations',
        pagination: false,
        sort: 'name',
    })
    return docs.map(doc => ({ id: doc.id, name: doc.name }))
}

export async function checkInStaff(staffId: string, locationId?: string) {
    const payload = await getPayloadClient()
    const now = new Date()
    const today = now.toISOString().split('T')[0]

    // Check if already checked in today
    const { docs: existing } = await payload.find({
        collection: 'attendance',
        where: {
            and: [
                { staff: { equals: staffId } },
                { date: { equals: today } }
            ]
        }
    })

    if (existing.length > 0) {
        // Already checked in, maybe return existing or error
        // If checked out, maybe allow re-check in? For now assume 1 shift per day.
        if (existing[0].checkOutTime) {
             throw new Error("Already completed shift for today.")
        }
        return { success: true, message: "Already checked in", attendance: existing[0] }
    }

    let finalLocationId = locationId
    if (!finalLocationId) {
        const user = await payload.findByID({ collection: 'users', id: staffId })
        finalLocationId = typeof user.location === 'string' ? user.location : user.location?.id
    }

    if (!finalLocationId) {
        throw new Error("Location is required for check-in.")
    }

    // Create new attendance
    const attendance = await payload.create({
        collection: 'attendance',
        data: {
            staff: staffId,
            location: finalLocationId,
            date: today,
            checkInTime: now.toISOString(),
            status: 'present', // Logic for 'late' could be added here based on roster
        }
    })

    revalidatePath('/webapp')
    return { success: true, attendance }
}

export async function checkOutStaff(staffId: string) {
    const payload = await getPayloadClient()
    const today = new Date().toISOString().split('T')[0]

    // Find active attendance
    const { docs: existing } = await payload.find({
        collection: 'attendance',
        where: {
            and: [
                { staff: { equals: staffId } },
                { date: { equals: today } },
                { checkOutTime: { exists: false } }
            ]
        }
    })

    if (existing.length === 0) {
        throw new Error("No active check-in found for today.")
    }

    const attendance = await payload.update({
        collection: 'attendance',
        id: existing[0].id,
        data: {
            checkOutTime: new Date().toISOString()
        }
    })

    revalidatePath('/webapp')
    return { success: true, attendance }
}

export async function getStaffAttendance(staffId: string, month: string) {
    // month format: 'YYYY-MM'
    const payload = await getPayloadClient()
    
    const { docs: attendance } = await payload.find({
        collection: 'attendance',
        where: {
            and: [
                { staff: { equals: staffId } },
                { date: { contains: month } }
            ]
        },
        sort: '-date'
    })

    return attendance as Attendance[]
}

export async function getTodayAttendanceStatus(staffId: string) {
    const payload = await getPayloadClient()
    const today = new Date().toISOString().split('T')[0]

    const { docs: existing } = await payload.find({
        collection: 'attendance',
        where: {
            and: [
                { staff: { equals: staffId } },
                { date: { equals: today } }
            ]
        }
    })

    if (existing.length === 0) return 'not-checked-in'
    if (existing[0].checkOutTime) return 'checked-out'
    return 'checked-in'
}

"use server"

import { getPayloadClient } from "@/lib/payload"
import { LeaveRequest } from "@/payload-types"
import { revalidatePath } from "next/cache"

export async function submitLeaveRequest(
    staffId: string, 
    data: { type: LeaveRequest['type'], startDate: string, endDate: string, reason: string }
) {
    const payload = await getPayloadClient()

    const request = await payload.create({
        collection: 'leave-requests',
        data: {
            staff: staffId,
            type: data.type,
            startDate: data.startDate,
            endDate: data.endDate,
            reason: data.reason,
            status: 'pending'
        }
    })

    revalidatePath('/webapp')
    return { success: true, request }
}

export async function getMyLeaveRequests(staffId: string) {
    const payload = await getPayloadClient()
    
    const { docs: requests } = await payload.find({
        collection: 'leave-requests',
        where: {
            staff: { equals: staffId }
        },
        sort: '-createdAt'
    })

    return requests as LeaveRequest[]
}

export async function getPendingLeaveRequests() {
    const payload = await getPayloadClient()
    
    const { docs: requests } = await payload.find({
        collection: 'leave-requests',
        where: {
            status: { equals: 'pending' }
        },
        depth: 1, // To get staff name
        sort: 'startDate'
    })

    return requests as LeaveRequest[]
}

export async function approveLeaveRequest(requestId: string, approverId: string, status: 'approved' | 'rejected', rejectionReason?: string) {
    const payload = await getPayloadClient()

    const request = await payload.update({
        collection: 'leave-requests',
        id: requestId,
        data: {
            status,
            approver: approverId,
            rejectionReason
        }
    })

    revalidatePath('/webapp')
    return { success: true, request }
}

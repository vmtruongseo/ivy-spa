"use server"

import { getPayloadClient } from "@/lib/payload"
import { revalidatePath } from "next/cache"

export async function getVouchers() {
    const payload = await getPayloadClient()
    const vouchers = await payload.find({
        collection: 'vouchers',
        sort: '-createdAt',
    })
    return vouchers.docs
}

export async function createVoucher(data: any) {
    const payload = await getPayloadClient()
    try {
        // Generate a random code if not provided
        const code = data.code || `GC-${Math.random().toString(36).substring(2, 8).toUpperCase()}`
        
        await payload.create({
            collection: 'vouchers',
            data: {
                ...data,
                code,
                balance: data.value, // Initial balance equals value
                status: 'active',
            }
        })
        revalidatePath('/webapp/marketing/vouchers')
        return { success: true, code }
    } catch (error) {
        console.error('Create voucher error:', error)
        return { success: false, error: 'Failed to create voucher' }
    }
}

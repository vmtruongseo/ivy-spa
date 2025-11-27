"use server"

import { getPayloadClient } from "@/lib/payload"
import { revalidatePath } from "next/cache"

export async function getCoupons() {
    const payload = await getPayloadClient()
    const coupons = await payload.find({
        collection: 'coupons',
        sort: '-createdAt',
    })
    return coupons.docs
}

export async function createCoupon(data: any) {
    const payload = await getPayloadClient()
    try {
        await payload.create({
            collection: 'coupons',
            data: {
                ...data,
                usedCount: 0,
            }
        })
        revalidatePath('/webapp/marketing/coupons')
        return { success: true }
    } catch (error) {
        console.error('Create coupon error:', error)
        return { success: false, error: 'Failed to create coupon' }
    }
}

export async function toggleCouponStatus(id: string, isActive: boolean) {
    const payload = await getPayloadClient()
    try {
        await payload.update({
            collection: 'coupons',
            id,
            data: { isActive }
        })
        revalidatePath('/webapp/marketing/coupons')
        return { success: true }
    } catch (error) {
        return { success: false, error: 'Failed to update status' }
    }
}

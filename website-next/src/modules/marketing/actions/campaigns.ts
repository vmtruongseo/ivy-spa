'use server'

import { getPayloadClient } from "@/lib/payload"
import { Campaign } from "@/payload-types"
import { revalidatePath } from "next/cache"

export async function getCampaigns() {
    const payload = await getPayloadClient()
    const campaigns = await payload.find({
        collection: 'campaigns',
        sort: '-createdAt',
    })
    return campaigns.docs
}

export async function createCampaign(data: Partial<Campaign>) {
    const payload = await getPayloadClient()
    try {
        await payload.create({
            collection: 'campaigns',
            data: data as any,
        })
        revalidatePath('/webapp/marketing/campaigns')
        return { success: true }
    } catch (error) {
        console.error('Error creating campaign:', error)
        return { success: false, error: 'Failed to create campaign' }
    }
}

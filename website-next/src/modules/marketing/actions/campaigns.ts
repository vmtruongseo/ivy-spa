'use server'

import { getPayloadClient } from "@/lib/payload"
import { Campaign } from "@/payload-types"
import { revalidatePath } from "next/cache"
import { SmsService } from "@/modules/core/services/SmsService"
import { NotificationService } from "@/modules/core/services/NotificationService"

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

interface CampaignData {
    title: string
    message: string
    channel: string
    targetAudience: string
}

export async function sendCampaign(data: CampaignData) {
    const payload = await getPayloadClient()

    // 1. Define Audience
    let where: any = {}
    
    if (data.targetAudience === 'vip') {
        // Assuming we have a way to identify VIPs, e.g., totalSpend > X or tag
        // For now, mock query
        // where = { 'tags': { contains: 'vip' } }
    } else if (data.targetAudience === 'inactive') {
        // Complex query needed for last visit, skipping for mock
    }

    // 2. Fetch Recipients
    const { docs: customers } = await payload.find({
        collection: 'customers',
        where: where,
        limit: 100 // Safety limit for demo
    })

    // 3. Send Messages
    let count = 0
    
    // In production, use a queue (BullMQ) for this!
    for (const customer of customers) {
        if (data.channel === 'sms' && customer.phone) {
            await SmsService.send(customer.phone, data.message)
            count++
        } else if (data.channel === 'email' && customer.email) {
            await payload.sendEmail({
                to: customer.email,
                subject: data.title,
                html: data.message,
                from: 'IVY Spa <no-reply@ivyspa.com>',
            })
            count++
        }
    }

    // 4. Log Campaign
    await payload.create({
        collection: 'campaigns',
        data: {
            name: data.title,
            type: data.channel as any,
            status: 'sent',
            // @ts-ignore
            sentCount: count,
            content: data.message,
            targetAudience: data.targetAudience as any
        }
    })

    revalidatePath('/webapp/marketing/campaigns')
    return { success: true, count }
}

"use server"
import { getPayloadClient } from "@/lib/payload"

export async function getIntegrationSettings() {
    const payload = await getPayloadClient()
    return await payload.findGlobal({ slug: 'integration-settings' })
}

export async function updateIntegrationSettings(data: any) {
    const payload = await getPayloadClient()
    return await payload.updateGlobal({ slug: 'integration-settings', data })
}

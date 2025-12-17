"use server"

import { getPayloadClient } from "@/lib/payload"

const COLLECTIONS_TO_BACKUP = [
    'users',
    'customers',
    'staff',
    'services',
    'products',
    'bookings',
    'orders',
    'transactions',
    'invoices',
    'locations',
    'categories',
    'promotions',
    'campaigns',
    'reviews',
    'pages',
    'blocks',
    'media'
]

export async function generateSystemBackup() {
    const payload = await getPayloadClient()
    const backupData: Record<string, any[]> = {}

    try {
        for (const slug of COLLECTIONS_TO_BACKUP) {
            const result = await payload.find({
                collection: slug as any,
                limit: 10000, // Reasonable limit for now
                depth: 0, // We want raw data references, not populated
            })
            backupData[slug] = result.docs
        }

        // Also fetch Globals
        const globals = ['finance-settings', 'general-settings', 'notification-settings']
        const globalsData: Record<string, any> = {}
        
        for (const slug of globals) {
            try {
                const result = await payload.findGlobal({
                    slug: slug as any,
                    depth: 0
                })
                globalsData[slug] = result
            } catch (e) {
                // Global might not exist or error
                console.warn(`Failed to fetch global ${slug}`, e)
            }
        }

        return {
            timestamp: new Date().toISOString(),
            version: '1.0',
            collections: backupData,
            globals: globalsData
        }

    } catch (error) {
        console.error("Backup generation failed:", error)
        throw new Error("Failed to generate backup")
    }
}

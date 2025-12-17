'use server'

import { getPayloadClient } from '@/lib/payload'

export interface NFCAnalyticsSummary {
    totalCards: number;
    activeCards: number;
    totalTransactions: number;
    transactionsToday: number;
    cardsIssuedThisMonth: number;
}

export async function getNFCAnalytics(): Promise<NFCAnalyticsSummary> {
    const payload = await getPayloadClient()

    // 1. Card Stats
    const cards = await payload.find({
        collection: 'nfc-cards',
        limit: 0, // Get count only if possible, but Payload doesn't support count-only efficiently yet without query
    })

    const totalCards = cards.totalDocs
    const activeCards = cards.docs.filter((c: any) => c.status === 'active').length
    
    // 2. Transaction Stats (Logs)
    const logs = await payload.find({
        collection: 'nfc-logs',
        limit: 0,
    })

    const totalTransactions = logs.totalDocs

    // 3. Today's Transactions
    const startOfDay = new Date()
    startOfDay.setHours(0, 0, 0, 0)
    
    const logsToday = await payload.find({
        collection: 'nfc-logs',
        where: {
            timestamp: {
                greater_than_equal: startOfDay.toISOString()
            }
        },
        limit: 0
    })

    const transactionsToday = logsToday.totalDocs

    // 4. Cards Issued This Month
    const startOfMonth = new Date()
    startOfMonth.setDate(1)
    startOfMonth.setHours(0, 0, 0, 0)

    const cardsThisMonth = await payload.find({
        collection: 'nfc-cards',
        where: {
            createdAt: {
                greater_than_equal: startOfMonth.toISOString()
            }
        },
        limit: 0
    })

    return {
        totalCards,
        activeCards,
        totalTransactions,
        transactionsToday,
        cardsIssuedThisMonth: cardsThisMonth.totalDocs
    }
}

export async function getNFCTransactions(params: {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
}) {
    const payload = await getPayloadClient()
    const { page = 1, limit = 10, search, status } = params

    const where: any = {}

    if (status && status !== 'all') {
        where.action = { equals: status } // Assuming 'action' maps to status roughly, or we need a status field in logs
    }

    // Note: Payload 'like' search might depend on DB adapter. 
    // For now, we'll just fetch logs. 
    // In a real scenario, we'd join with Users/Customers to search by name.
    
    const result = await payload.find({
        collection: 'nfc-logs',
        page,
        limit,
        sort: '-timestamp',
        where: Object.keys(where).length > 0 ? where : undefined
    })

    return {
        docs: result.docs.map((doc: any) => ({
            id: doc.id,
            timestamp: doc.timestamp,
            cardId: typeof doc.card === 'object' ? doc.card?.uid : doc.card,
            action: doc.action,
            details: doc.details,
            location: doc.location,
            deviceId: doc.deviceId
        })),
        totalPages: result.totalPages,
        page: result.page
    }
}


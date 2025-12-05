import { NextRequest, NextResponse } from 'next/server'
import { getPayloadClient } from '@/lib/payload'
import fs from 'fs/promises'
import path from 'path'

/**
 * GET /api/ai/sync-status
 * Get the status of the last knowledge base sync
 */
export async function GET(request: NextRequest) {
  try {
    const payload = await getPayloadClient()

    // Fetch sync status from ai-settings global
    let lastSyncAt: string | null = null
    let syncStatus: string = 'never'
    let syncMessage: string = 'No sync performed yet'
    
    try {
      const aiSettings = await payload.findGlobal({
        slug: 'ai-settings' as any,
      })
      
      lastSyncAt = aiSettings?.lastSyncedAt || null
      syncStatus = lastSyncAt ? 'success' : 'never'
      syncMessage = aiSettings?.syncStatus || 'No sync performed yet'
    } catch (settingsError) {
      console.warn('Could not fetch ai-settings:', settingsError)
    }

    // Get vector database stats
    let totalChunks = 0
    let vectorStoreSize = 0
    let collectionsData: any[] = []

    try {
      const vectorDbPath = path.join(process.cwd(), 'ivy-knowledge-base.json')
      const stats = await fs.stat(vectorDbPath)
      vectorStoreSize = stats.size

      // Read and parse to count chunks and collections
      const content = await fs.readFile(vectorDbPath, 'utf-8')
      const knowledgeBase = JSON.parse(content)
      totalChunks = knowledgeBase.data?.length || 0

      // Group by type to get collection breakdown
      const collectionCounts: Record<string, number> = {}
      knowledgeBase.data?.forEach((item: any) => {
        const type = item.type || 'unknown'
        collectionCounts[type] = (collectionCounts[type] || 0) + 1
      })

      collectionsData = Object.entries(collectionCounts).map(([name, count]) => ({
        name,
        count,
        lastSynced: knowledgeBase.generatedAt || null,
      }))
    } catch (fileError) {
      console.warn('Knowledge base file not found:', fileError)
    }

    return NextResponse.json({
      lastSyncAt,
      status: syncStatus,
      message: syncMessage,
      totalChunks,
      vectorStoreSize,
      collections: collectionsData,
    })
  } catch (error: any) {
    console.error('Error fetching sync status:', error)
    return NextResponse.json(
      { error: 'Failed to fetch sync status', message: error.message },
      { status: 500 }
    )
  }
}

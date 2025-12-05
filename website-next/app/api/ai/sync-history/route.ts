import { NextRequest, NextResponse } from 'next/server'
import { getPayloadClient } from '@/lib/payload'

/**
 * GET /api/ai/sync-history
 * Fetch all sync history records
 */
export async function GET(request: NextRequest) {
  try {
    const payload = await getPayloadClient()

    const { searchParams } = new URL(request.url)
    const limit = parseInt(searchParams.get('limit') || '50')
    const page = parseInt(searchParams.get('page') || '1')

    // Fetch sync history from assistant-sync-history collection
    const syncHistory = await payload.find({
      collection: 'assistant-sync-history' as any,
      limit,
      page,
      sort: '-syncedAt', // Most recent first
    })

    return NextResponse.json({
      success: true,
      history: syncHistory.docs,
      pagination: {
        totalDocs: syncHistory.totalDocs,
        totalPages: syncHistory.totalPages,
        page: syncHistory.page,
        limit: syncHistory.limit,
      },
    })
  } catch (error: any) {
    console.error('Error fetching sync history:', error)
    return NextResponse.json(
      {
        error: 'Failed to fetch sync history',
        message: error.message,
      },
      { status: 500 }
    )
  }
}

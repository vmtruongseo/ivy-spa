import { NextRequest, NextResponse } from 'next/server'
import { getCostStatistics } from '@/modules/support/services/AICostTrackingService'

/**
 * GET /api/ai/cost-stats
 * 
 * Fetch AI cost statistics for a date range
 * 
 * Query Params:
 * - startDate: YYYY-MM-DD (optional)
 * - endDate: YYYY-MM-DD (optional)
 * - provider: openai|gemini|custom-deepseek|... (optional)
 * - userLocation: Location filter (optional)
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    
    const startDate = searchParams.get('startDate') || undefined
    const endDate = searchParams.get('endDate') || undefined
    const provider = searchParams.get('provider') || undefined
    const userLocation = searchParams.get('userLocation') || undefined

    const stats = await getCostStatistics({
      startDate,
      endDate,
      provider,
      userLocation,
    })

    return NextResponse.json({
      success: true,
      stats,
    })
  } catch (error) {
    console.error('Cost stats API error:', error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch cost statistics',
      },
      { status: 500 }
    )
  }
}

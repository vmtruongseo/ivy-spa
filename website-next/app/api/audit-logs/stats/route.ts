/**
 * Audit Logs Stats API - Get aggregated statistics
 * 
 * GET /api/audit-logs/stats
 */

import { NextRequest, NextResponse } from 'next/server'
import { AuditLogService } from '@/modules/support/services/AuditLogService'

export async function GET(request: NextRequest) {
  try {
    // Get stats for last 30 days
    const endDate = new Date()
    const startDate = new Date()
    startDate.setDate(startDate.getDate() - 30)

    const stats = await AuditLogService.getAIUsageStats(startDate, endDate)

    if (!stats) {
      return NextResponse.json({
        success: false,
        error: 'Failed to calculate stats',
      }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      stats: {
        totalLogs: stats.totalQueries,
        aiQueries: stats.successfulQueries,
        errors: stats.errorQueries,
        avgResponseTime: Math.round(stats.avgResponseTime),
        totalTokens: stats.totalTokens,
        totalCost: stats.totalCost,
        byProvider: stats.byProvider,
        byAction: stats.byAction,
      },
    })
  } catch (error) {
    console.error('Failed to fetch audit log stats:', error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}

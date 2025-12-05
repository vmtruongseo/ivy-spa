/**
 * Audit Logs API - Fetch logs with filtering
 * 
 * GET /api/audit-logs?module=ai_assistant&status=error&limit=50
 */

import { NextRequest, NextResponse } from 'next/server'
import { AuditLogService } from '@/modules/support/services/AuditLogService'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)

    // Parse filters
    const module = searchParams.get('module')
    const status = searchParams.get('status')
    const action = searchParams.get('action')
    const userId = searchParams.get('userId')
    const limit = parseInt(searchParams.get('limit') || '50')
    const startDate = searchParams.get('startDate') 
      ? new Date(searchParams.get('startDate')!)
      : undefined
    const endDate = searchParams.get('endDate')
      ? new Date(searchParams.get('endDate')!)
      : undefined

    // Fetch logs
    const result = await AuditLogService.getRecentLogs(limit, {
      module: module || undefined,
      status: status || undefined,
      action: action || undefined,
      userId: userId || undefined,
      startDate,
      endDate,
    })

    return NextResponse.json({
      success: true,
      logs: result.docs,
      total: result.totalDocs,
    })
  } catch (error) {
    console.error('Failed to fetch audit logs:', error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}

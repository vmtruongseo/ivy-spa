/**
 * AI Performance Metrics API
 * 
 * GET /api/ai/performance?range=7d|30d|90d
 * 
 * Returns performance metrics for AI assistant:
 * - Response time trends
 * - Cost breakdown by provider
 * - Success rate trends
 * - Query volume analysis
 * 
 * Data sources:
 * - AICostMetrics collection (for cost data)
 * - AuditLog collection (for queries, response times, success rates)
 * 
 * Created: December 5, 2025
 */

import { NextRequest, NextResponse } from 'next/server'
import { getPayloadClient } from '@/lib/payload'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const range = searchParams.get('range') || '7d'

    // Calculate date range
    const endDate = new Date()
    const startDate = new Date()
    
    switch (range) {
      case '7d':
        startDate.setDate(startDate.getDate() - 7)
        break
      case '30d':
        startDate.setDate(startDate.getDate() - 30)
        break
      case '90d':
        startDate.setDate(startDate.getDate() - 90)
        break
      default:
        startDate.setDate(startDate.getDate() - 7)
    }

    const payload = await getPayloadClient()

    // Fetch audit logs for the period
    const auditLogs = await payload.find({
      collection: 'audit-logs',
      where: {
        and: [
          { module: { equals: 'ai_assistant' } },
          { timestamp: { greater_than_equal: startDate.toISOString() } },
          { timestamp: { less_than_equal: endDate.toISOString() } }
        ]
      },
      limit: 10000,
      sort: 'timestamp'
    })

    // Process logs (using any type since custom fields not in generated types)
    const logs: any[] = auditLogs.docs

    // Calculate metrics
    const metrics = {
      responseTime: calculateResponseTimeMetrics(logs, range),
      cost: calculateCostMetrics(logs, range),
      successRate: calculateSuccessRateMetrics(logs, range),
      volume: calculateVolumeMetrics(logs, range),
    }

    return NextResponse.json({
      success: true,
      metrics,
      period: { start: startDate.toISOString(), end: endDate.toISOString() },
      totalLogs: logs.length
    })

  } catch (error) {
    console.error('[AI Performance API] Error:', error)
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Internal server error'
      },
      { status: 500 }
    )
  }
}

// ===== Helper Functions =====

function calculateResponseTimeMetrics(logs: any[], range: string) {
  const logsWithResponseTime = logs.filter(log => log.aiResponseTime && log.status === 'success')
  
  if (logsWithResponseTime.length === 0) {
    return {
      trend: [],
      current: 0,
      change: 0
    }
  }

  // Group by date
  const byDate = groupByDate(logsWithResponseTime, range)
  const trend = Object.entries(byDate).map(([date, dayLogs]) => ({
    date,
    avgTime: Math.round(dayLogs.reduce((sum, log) => sum + (log.aiResponseTime || 0), 0) / dayLogs.length),
    count: dayLogs.length
  }))

  // Calculate current avg and change
  const currentAvg = Math.round(
    logsWithResponseTime.reduce((sum, log) => sum + log.aiResponseTime, 0) / logsWithResponseTime.length
  )

  const midpoint = Math.floor(logsWithResponseTime.length / 2)
  const firstHalf = logsWithResponseTime.slice(0, midpoint)
  const secondHalf = logsWithResponseTime.slice(midpoint)

  const firstAvg = firstHalf.length > 0
    ? firstHalf.reduce((sum, log) => sum + log.aiResponseTime, 0) / firstHalf.length
    : currentAvg

  const secondAvg = secondHalf.length > 0
    ? secondHalf.reduce((sum, log) => sum + log.aiResponseTime, 0) / secondHalf.length
    : currentAvg

  const change = firstAvg > 0 ? Math.round(((secondAvg - firstAvg) / firstAvg) * 100) : 0

  return {
    trend,
    current: currentAvg,
    change
  }
}

function calculateCostMetrics(logs: any[], range: string) {
  const logsWithCost = logs.filter(log => log.aiCost)

  if (logsWithCost.length === 0) {
    return {
      byProvider: [],
      total: 0,
      trend: []
    }
  }

  // Group by provider
  const byProvider: Record<string, { cost: number; queries: number }> = {}
  
  logsWithCost.forEach(log => {
    const provider = log.aiProvider || 'unknown'
    if (!byProvider[provider]) {
      byProvider[provider] = { cost: 0, queries: 0 }
    }
    byProvider[provider].cost += log.aiCost
    byProvider[provider].queries += 1
  })

  const byProviderArray = Object.entries(byProvider).map(([provider, data]) => ({
    provider,
    cost: data.cost,
    queries: data.queries
  }))

  // Group by date for trend
  const byDate = groupByDate(logsWithCost, range)
  const trend = Object.entries(byDate).map(([date, dayLogs]) => ({
    date,
    cost: dayLogs.reduce((sum, log) => sum + (log.aiCost || 0), 0)
  }))

  const total = logsWithCost.reduce((sum, log) => sum + log.aiCost, 0)

  return {
    byProvider: byProviderArray,
    total,
    trend
  }
}

function calculateSuccessRateMetrics(logs: any[], range: string) {
  if (logs.length === 0) {
    return {
      trend: [],
      current: 0,
      change: 0
    }
  }

  // Group by date
  const byDate = groupByDate(logs, range)
  const trend = Object.entries(byDate).map(([date, dayLogs]) => {
    const successful = dayLogs.filter(log => log.status === 'success').length
    const successRate = (successful / dayLogs.length) * 100
    return {
      date,
      successRate: Math.round(successRate * 10) / 10,
      total: dayLogs.length
    }
  })

  // Calculate current rate
  const successful = logs.filter(log => log.status === 'success').length
  const current = (successful / logs.length) * 100

  // Calculate change (compare first half vs second half)
  const midpoint = Math.floor(logs.length / 2)
  const firstHalf = logs.slice(0, midpoint)
  const secondHalf = logs.slice(midpoint)

  const firstRate = firstHalf.length > 0
    ? (firstHalf.filter(log => log.status === 'success').length / firstHalf.length) * 100
    : current

  const secondRate = secondHalf.length > 0
    ? (secondHalf.filter(log => log.status === 'success').length / secondHalf.length) * 100
    : current

  const change = firstRate > 0 ? Math.round(((secondRate - firstRate) / firstRate) * 100 * 10) / 10 : 0

  return {
    trend,
    current: Math.round(current * 10) / 10,
    change
  }
}

function calculateVolumeMetrics(logs: any[], range: string) {
  // Group by date
  const byDate = groupByDate(logs, range)
  const byDay = Object.entries(byDate).map(([date, dayLogs]) => ({
    day: date,
    queries: dayLogs.length
  }))

  // Group by hour (last 24 hours only)
  const last24h = new Date()
  last24h.setHours(last24h.getHours() - 24)
  
  const recentLogs = logs.filter(log => new Date(log.timestamp) >= last24h)
  const byHour: Record<string, number> = {}
  
  recentLogs.forEach(log => {
    const hour = new Date(log.timestamp).getHours()
    const hourKey = `${hour.toString().padStart(2, '0')}:00`
    byHour[hourKey] = (byHour[hourKey] || 0) + 1
  })

  const byHourArray = Object.entries(byHour).map(([hour, queries]) => ({
    hour,
    queries
  })).sort((a, b) => a.hour.localeCompare(b.hour))

  return {
    byHour: byHourArray,
    byDay,
    total: logs.length
  }
}

// Group logs by date (YYYY-MM-DD or MM-DD depending on range)
function groupByDate(logs: any[], range: string): Record<string, any[]> {
  const grouped: Record<string, any[]> = {}

  logs.forEach(log => {
    const date = new Date(log.timestamp)
    const dateKey = range === '90d'
      ? `${date.getMonth() + 1}/${date.getDate()}`
      : `${date.getMonth() + 1}/${date.getDate()}`

    if (!grouped[dateKey]) {
      grouped[dateKey] = []
    }
    grouped[dateKey].push(log)
  })

  return grouped
}

/**
 * AI Cost Tracking Service
 * 
 * Purpose: Record and analyze AI usage costs across all providers
 * Features:
 * - Automatic cost calculation per provider
 * - Token usage tracking
 * - Daily/monthly aggregations
 * - Budget alerts
 * 
 * @module Support/Services
 */

import { getPayloadClient } from '@/lib/payload'

/**
 * Pricing rates per provider (USD per 1K tokens)
 * Updated: Dec 2025
 */
const PRICING_RATES = {
  // OpenAI - GPT-5 Series (Latest Dec 2025)
  'gpt-5.2': { input: 0.005, output: 0.020, per1k: 0.010 }, // Best for coding & agents
  'gpt-5.2-pro': { input: 0.010, output: 0.040, per1k: 0.020 }, // High precision
  'gpt-5.1': { input: 0.003, output: 0.012, per1k: 0.006 }, // Reasoning
  'gpt-5': { input: 0.003, output: 0.012, per1k: 0.006 }, // Previous generation
  'gpt-5-mini': { input: 0.00015, output: 0.0006, per1k: 0.0004 }, // Cost efficient
  
  // OpenAI - GPT-4 Series
  'gpt-4.1': { input: 0.002, output: 0.008, per1k: 0.004 }, // Smartest non-reasoning
  'gpt-4o': { input: 0.0025, output: 0.010, per1k: 0.004 }, // Legacy flagship
  'gpt-4o-mini': { input: 0.00015, output: 0.0006, per1k: 0.0004 },
  
  // Reasoning Models
  'o1': { input: 0.015, output: 0.060, per1k: 0.025 }, 
  'o1-mini': { input: 0.003, output: 0.012, per1k: 0.006 },
  'o3-mini': { input: 0.0011, output: 0.0044, per1k: 0.002 },

  // Google Gemini
  'gemini-2.0-flash-exp': { input: 0, output: 0, per1k: 0 }, // Free tier
  'gemini-1.5-pro': { input: 0.00125, output: 0.005, per1k: 0.002 },
  'gemini-1.5-flash': { input: 0.000075, output: 0.0003, per1k: 0.0002 },

  // DeepSeek
  'deepseek-chat': { input: 0.00014, output: 0.00028, per1k: 0.00006 },
  'deepseek-reasoner': { input: 0.00055, output: 0.0022, per1k: 0.0008 },

  // Qwen (Alibaba)
  'qwen-max': { input: 0.0004, output: 0.0004, per1k: 0.0004 },
  'qwen-plus': { input: 0.00016, output: 0.00016, per1k: 0.00016 },
  'qwen-turbo': { input: 0.00006, output: 0.00006, per1k: 0.00006 },

  // Kimi (Moonshot)
  'moonshot-v1-8k': { input: 0.0002, output: 0.0002, per1k: 0.0002 },
  'moonshot-v1-32k': { input: 0.0002, output: 0.0002, per1k: 0.0002 },
  'moonshot-v1-128k': { input: 0.0002, output: 0.0002, per1k: 0.0002 },

  // Local LLM (Free)
  'local': { input: 0, output: 0, per1k: 0 },
  'custom': { input: 0, output: 0, per1k: 0 }, // Unknown custom API
}

/**
 * Calculate estimated cost for a query
 */
export function calculateCost(
  model: string,
  tokensInput: number = 0,
  tokensOutput: number = 0,
): { cost: number; pricingRate: string } {
  const rates = PRICING_RATES[model as keyof typeof PRICING_RATES] || PRICING_RATES['custom']

  // If we have separate input/output pricing, use it
  if (tokensInput > 0 && tokensOutput > 0 && rates.input > 0 && rates.output > 0) {
    const cost = (tokensInput / 1000) * rates.input + (tokensOutput / 1000) * rates.output
    return {
      cost: parseFloat(cost.toFixed(6)), // 6 decimal places for micro-cents
      pricingRate: `$${rates.input.toFixed(5)}/1K input, $${rates.output.toFixed(5)}/1K output`,
    }
  }

  // Otherwise use per1k rate on total tokens
  const totalTokens = tokensInput + tokensOutput
  const cost = (totalTokens / 1000) * rates.per1k
  return {
    cost: parseFloat(cost.toFixed(6)),
    pricingRate: `$${rates.per1k.toFixed(5)}/1K tokens`,
  }
}

/**
 * Categorize query based on content
 */
export function categorizeQuery(message: string): string {
  const msgLower = message.toLowerCase()

  if (msgLower.includes('booking') || msgLower.includes('appointment') || msgLower.includes('schedule')) {
    return 'bookings'
  }
  if (msgLower.includes('order') || msgLower.includes('purchase') || msgLower.includes('sale')) {
    return 'orders'
  }
  if (msgLower.includes('service') || msgLower.includes('treatment') || msgLower.includes('acne') || msgLower.includes('facial')) {
    return 'services'
  }
  if (msgLower.includes('product') || msgLower.includes('serum') || msgLower.includes('cream') || msgLower.includes('stock')) {
    return 'products'
  }
  if (msgLower.includes('customer') || msgLower.includes('client') || msgLower.includes('member')) {
    return 'customer'
  }
  if (msgLower.includes('report') || msgLower.includes('revenue') || msgLower.includes('analytics') || msgLower.includes('stats')) {
    return 'reports'
  }

  return 'other'
}

/**
 * Record AI query cost to database
 */
export async function recordAIQueryCost(params: {
  provider: string
  model: string
  thinkingMode: boolean
  tokensInput?: number
  tokensOutput?: number
  tokensTotal: number
  responseTime: number
  success: boolean
  errorMessage?: string
  userId?: string
  userRole?: string
  userLocation?: string
  message?: string
  wasFailover?: boolean
  primaryProviderFailed?: string
}): Promise<void> {
  try {
    const payload = await getPayloadClient()

    // Calculate cost
    const { cost, pricingRate } = calculateCost(
      params.model,
      params.tokensInput || 0,
      params.tokensOutput || 0,
    )

    // Categorize query
    const queryCategory = params.message ? categorizeQuery(params.message) : 'other'

    // Get current date in YYYY-MM-DD format
    const now = new Date()
    const date = now.toISOString().split('T')[0] // '2025-12-04'

    // Create cost metric record
    await payload.create({
      collection: 'ai-cost-metrics' as any, // Type will be generated after build
      data: {
        timestamp: now.toISOString(),
        provider: params.provider,
        model: params.model,
        thinkingMode: params.thinkingMode,
        tokensInput: params.tokensInput || 0,
        tokensOutput: params.tokensOutput || 0,
        tokensTotal: params.tokensTotal,
        estimatedCost: cost,
        pricingRate,
        responseTime: params.responseTime,
        success: params.success,
        errorMessage: params.errorMessage,
        userId: params.userId,
        userRole: params.userRole,
        userLocation: params.userLocation,
        queryLength: params.message?.length || 0,
        queryCategory,
        wasFailover: params.wasFailover || false,
        primaryProviderFailed: params.primaryProviderFailed,
        date,
      },
    })

    console.log(`✅ Cost recorded: ${params.provider}/${params.model} - $${cost.toFixed(6)}`)
  } catch (error) {
    console.error('❌ Failed to record AI cost:', error)
    // Don't throw - cost tracking failure shouldn't break AI queries
  }
}

/**
 * Get cost statistics for a date range
 */
export async function getCostStatistics(params: {
  startDate?: string // YYYY-MM-DD
  endDate?: string // YYYY-MM-DD
  provider?: string
  thinkingMode?: boolean
  userLocation?: string
}): Promise<{
  totalQueries: number
  totalCost: number
  avgCostPerQuery: number
  totalTokens: number
  thinkingModeQueries: number
  standardModeQueries: number
  byProvider: Record<string, { queries: number; cost: number; tokens: number }>
  byCategory: Record<string, { queries: number; cost: number }>
  byDate: Record<string, { queries: number; cost: number }>
}> {
  try {
    const payload = await getPayloadClient()

    // Build query
    const where: any = {}

    if (params.startDate || params.endDate) {
      where.date = {}
      if (params.startDate) where.date.greater_than_equal = params.startDate
      if (params.endDate) where.date.less_than_equal = params.endDate
    }

    if (params.provider) {
      where.provider = { equals: params.provider }
    }

    if (params.thinkingMode !== undefined) {
      where.thinkingMode = { equals: params.thinkingMode }
    }

    if (params.userLocation) {
      where.userLocation = { equals: params.userLocation }
    }

    // Fetch all matching records
    const results = await payload.find({
      collection: 'ai-cost-metrics' as any, // Type will be generated after build
      where,
      limit: 10000, // Fetch large dataset for aggregation
    })

    // Aggregate statistics
    const stats = {
      totalQueries: results.totalDocs,
      totalCost: 0,
      avgCostPerQuery: 0,
      totalTokens: 0,
      thinkingModeQueries: 0,
      standardModeQueries: 0,
      byProvider: {} as Record<string, { queries: number; cost: number; tokens: number }>,
      byCategory: {} as Record<string, { queries: number; cost: number }>,
      byDate: {} as Record<string, { queries: number; cost: number }>,
    }

    results.docs.forEach((doc: any) => {
      const cost = doc.estimatedCost || 0
      const tokens = doc.tokensTotal || 0

      // Total aggregation
      stats.totalCost += cost
      stats.totalTokens += tokens

      // Thinking mode split
      if (doc.thinkingMode) {
        stats.thinkingModeQueries += 1
      } else {
        stats.standardModeQueries += 1
      }

      // By provider
      if (!stats.byProvider[doc.provider]) {
        stats.byProvider[doc.provider] = { queries: 0, cost: 0, tokens: 0 }
      }
      stats.byProvider[doc.provider].queries += 1
      stats.byProvider[doc.provider].cost += cost
      stats.byProvider[doc.provider].tokens += tokens

      // By category
      if (doc.queryCategory) {
        if (!stats.byCategory[doc.queryCategory]) {
          stats.byCategory[doc.queryCategory] = { queries: 0, cost: 0 }
        }
        stats.byCategory[doc.queryCategory].queries += 1
        stats.byCategory[doc.queryCategory].cost += cost
      }

      // By date
      if (doc.date) {
        if (!stats.byDate[doc.date]) {
          stats.byDate[doc.date] = { queries: 0, cost: 0 }
        }
        stats.byDate[doc.date].queries += 1
        stats.byDate[doc.date].cost += cost
      }
    })

    // Calculate average
    stats.avgCostPerQuery = stats.totalQueries > 0 ? stats.totalCost / stats.totalQueries : 0

    return stats
  } catch (error) {
    console.error('❌ Failed to get cost statistics:', error)
    throw error
  }
}

/**
 * Check if monthly budget is exceeded
 */
export async function checkBudgetAlert(monthlyBudget: number): Promise<{
  exceeded: boolean
  currentCost: number
  budgetUtilization: number
  remainingBudget: number
}> {
  try {
    // Get stats for current month
    const now = new Date()
    const year = now.getFullYear()
    const month = String(now.getMonth() + 1).padStart(2, '0')
    const startDate = `${year}-${month}-01`
    const endDate = `${year}-${month}-31`

    const stats = await getCostStatistics({ startDate, endDate })

    const budgetUtilization = (stats.totalCost / monthlyBudget) * 100
    const remainingBudget = monthlyBudget - stats.totalCost

    return {
      exceeded: stats.totalCost > monthlyBudget,
      currentCost: stats.totalCost,
      budgetUtilization: parseFloat(budgetUtilization.toFixed(2)),
      remainingBudget: parseFloat(remainingBudget.toFixed(2)),
    }
  } catch (error) {
    console.error('❌ Failed to check budget alert:', error)
    throw error
  }
}

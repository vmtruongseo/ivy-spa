import { NextResponse } from 'next/server'

/**
 * AI Provider Health Check API
 * 
 * Returns health metrics for OpenAI and Gemini providers
 * Used by the provider dashboard for monitoring
 */

interface ProviderHealth {
  provider: string
  status: 'healthy' | 'degraded' | 'down'
  circuitState: 'CLOSED' | 'OPEN' | 'HALF_OPEN'
  successRate: number
  errorRate: number
  avgResponseTime: number
  lastError: string | null
  lastChecked: Date
}

interface HealthMetrics {
  openai: ProviderHealth
  gemini: ProviderHealth
}

// Mock data for now - In production, this would read from a monitoring service
// or circuit breaker state stored in Redis/memory
const mockHealthData: HealthMetrics = {
  openai: {
    provider: 'openai',
    status: 'healthy',
    circuitState: 'CLOSED',
    successRate: 0.985, // Decimal format (0-1) for consistency
    errorRate: 0.015,
    avgResponseTime: 850,
    lastError: null,
    lastChecked: new Date(),
  },
  gemini: {
    provider: 'gemini',
    status: 'healthy',
    circuitState: 'CLOSED',
    successRate: 0.992, // Decimal format (0-1) for consistency
    errorRate: 0.008,
    avgResponseTime: 520,
    lastError: null,
    lastChecked: new Date(),
  },
}

export async function GET() {
  try {
    // TODO: In production, fetch real metrics from:
    // 1. Circuit breaker state (Redis or in-memory store)
    // 2. Recent request logs (last 100 requests per provider)
    // 3. Error tracking system
    // 4. Response time monitoring

    // For now, return mock data with current timestamp
    const healthData: HealthMetrics = {
      openai: {
        ...mockHealthData.openai,
        lastChecked: new Date(),
      },
      gemini: {
        ...mockHealthData.gemini,
        lastChecked: new Date(),
      },
    }

    // Simulate occasional degraded state based on error rates
    if (healthData.openai.errorRate > 0.05) { // 5% threshold
      healthData.openai.status = 'degraded'
    }
    if (healthData.gemini.errorRate > 0.05) { // 5% threshold
      healthData.gemini.status = 'degraded'
    }

    // Simulate circuit breaker opening after too many failures
    if (healthData.openai.errorRate > 0.20) { // 20% threshold
      healthData.openai.circuitState = 'OPEN'
      healthData.openai.status = 'down'
    }
    if (healthData.gemini.errorRate > 0.20) { // 20% threshold
      healthData.gemini.circuitState = 'OPEN'
      healthData.gemini.status = 'down'
    }

    return NextResponse.json(healthData)
  } catch (error) {
    console.error('Error fetching health metrics:', error)

    // Return fallback data on error
    return NextResponse.json(
      {
        openai: {
          provider: 'openai',
          status: 'degraded',
          circuitState: 'CLOSED',
          successRate: 0,
          errorRate: 0,
          avgResponseTime: 0,
          lastError: 'Unable to fetch metrics',
          lastChecked: new Date(),
        },
        gemini: {
          provider: 'gemini',
          status: 'degraded',
          circuitState: 'CLOSED',
          successRate: 0,
          errorRate: 0,
          avgResponseTime: 0,
          lastError: 'Unable to fetch metrics',
          lastChecked: new Date(),
        },
      },
      { status: 200 } // Still return 200 with degraded status
    )
  }
}

'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import {
  Activity,
  AlertCircle,
  CheckCircle2,
  Clock,
  RefreshCw,
  TrendingUp,
  Zap,
} from 'lucide-react'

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

export default function ProviderDashboardPage() {
  const [metrics, setMetrics] = useState<HealthMetrics | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date())

  const fetchHealthMetrics = async () => {
    try {
      const response = await fetch('/api/ai-health')
      if (!response.ok) {
        throw new Error('Failed to fetch health metrics')
      }
      const data = await response.json()
      setMetrics(data)
      setLastUpdate(new Date())
    } catch (error) {
      console.error('Error fetching health metrics:', error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchHealthMetrics()

    // Auto-refresh every 30 seconds
    const interval = setInterval(fetchHealthMetrics, 30000)
    return () => clearInterval(interval)
  }, [])

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy':
        return 'text-green-600'
      case 'degraded':
        return 'text-yellow-600'
      case 'down':
        return 'text-red-600'
      default:
        return 'text-gray-600'
    }
  }

  const getCircuitStateColor = (state: string) => {
    switch (state) {
      case 'CLOSED':
        return 'bg-green-100 text-green-800'
      case 'HALF_OPEN':
        return 'bg-yellow-100 text-yellow-800'
      case 'OPEN':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'healthy':
        return <CheckCircle2 className="h-5 w-5 text-green-600" />
      case 'degraded':
        return <AlertCircle className="h-5 w-5 text-yellow-600" />
      case 'down':
        return <AlertCircle className="h-5 w-5 text-red-600" />
      default:
        return <Activity className="h-5 w-5 text-gray-600" />
    }
  }

  if (isLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="h-64 bg-gray-200 rounded"></div>
            <div className="h-64 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">AI Provider Health Dashboard</h1>
          <p className="text-muted-foreground">
            Monitor AI provider status and performance in real-time
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Clock className="h-4 w-4" />
            <span>Last updated: {lastUpdate.toLocaleTimeString()}</span>
          </div>
          <Button onClick={fetchHealthMetrics} variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Provider Cards */}
      {metrics && (
        <div className="grid gap-6 md:grid-cols-2">
          {/* OpenAI Card */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  {getStatusIcon(metrics.openai.status)}
                  OpenAI
                </CardTitle>
                <Badge className={getCircuitStateColor(metrics.openai.circuitState)}>
                  {metrics.openai.circuitState}
                </Badge>
              </div>
              <CardDescription>GPT-4o, GPT-4, GPT-3.5 Turbo</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Status */}
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Status</span>
                <span className={`text-sm font-semibold ${getStatusColor(metrics.openai.status)}`}>
                  {metrics.openai.status.toUpperCase()}
                </span>
              </div>

              {/* Success Rate */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Success Rate</span>
                  <span className="text-sm font-semibold text-green-600">
                    {(metrics.openai.successRate * 100).toFixed(1)}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-green-600 h-2 rounded-full"
                    style={{ width: `${metrics.openai.successRate * 100}%` }}
                  ></div>
                </div>
              </div>

              {/* Error Rate */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Error Rate</span>
                  <span className="text-sm font-semibold text-red-600">
                    {(metrics.openai.errorRate * 100).toFixed(1)}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-red-600 h-2 rounded-full"
                    style={{ width: `${metrics.openai.errorRate * 100}%` }}
                  ></div>
                </div>
              </div>

              {/* Avg Response Time */}
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Avg Response Time</span>
                <span className="text-sm font-semibold flex items-center gap-1">
                  <Zap className="h-4 w-4" />
                  {metrics.openai.avgResponseTime.toFixed(0)}ms
                </span>
              </div>

              {/* Last Error */}
              {metrics.openai.lastError && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Last Error</AlertTitle>
                  <AlertDescription className="text-xs">
                    {metrics.openai.lastError}
                  </AlertDescription>
                </Alert>
              )}

              {/* Last Checked */}
              <div className="text-xs text-muted-foreground">
                Last checked: {new Date(metrics.openai.lastChecked).toLocaleTimeString()}
              </div>
            </CardContent>
          </Card>

          {/* Gemini Card */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  {getStatusIcon(metrics.gemini.status)}
                  Google Gemini
                </CardTitle>
                <Badge className={getCircuitStateColor(metrics.gemini.circuitState)}>
                  {metrics.gemini.circuitState}
                </Badge>
              </div>
              <CardDescription>Gemini 2.5 Flash, Gemini 2.5 Pro, Gemini 3 Pro</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Status */}
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Status</span>
                <span className={`text-sm font-semibold ${getStatusColor(metrics.gemini.status)}`}>
                  {metrics.gemini.status.toUpperCase()}
                </span>
              </div>

              {/* Success Rate */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Success Rate</span>
                  <span className="text-sm font-semibold text-green-600">
                    {(metrics.gemini.successRate * 100).toFixed(1)}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-green-600 h-2 rounded-full"
                    style={{ width: `${metrics.gemini.successRate * 100}%` }}
                  ></div>
                </div>
              </div>

              {/* Error Rate */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Error Rate</span>
                  <span className="text-sm font-semibold text-red-600">
                    {(metrics.gemini.errorRate * 100).toFixed(1)}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-red-600 h-2 rounded-full"
                    style={{ width: `${metrics.gemini.errorRate * 100}%` }}
                  ></div>
                </div>
              </div>

              {/* Avg Response Time */}
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Avg Response Time</span>
                <span className="text-sm font-semibold flex items-center gap-1">
                  <Zap className="h-4 w-4" />
                  {metrics.gemini.avgResponseTime.toFixed(0)}ms
                </span>
              </div>

              {/* Last Error */}
              {metrics.gemini.lastError && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Last Error</AlertTitle>
                  <AlertDescription className="text-xs">
                    {metrics.gemini.lastError}
                  </AlertDescription>
                </Alert>
              )}

              {/* Last Checked */}
              <div className="text-xs text-muted-foreground">
                Last checked: {new Date(metrics.gemini.lastChecked).toLocaleTimeString()}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Performance Comparison */}
      {metrics && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Performance Comparison
            </CardTitle>
            <CardDescription>Compare metrics across providers</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <h3 className="text-sm font-medium text-muted-foreground">Success Rate Winner</h3>
                <p className="text-2xl font-bold">
                  {metrics.openai.successRate > metrics.gemini.successRate ? 'OpenAI' : 'Gemini'}
                </p>
                <p className="text-xs text-muted-foreground">
                  {Math.max(
                    metrics.openai.successRate,
                    metrics.gemini.successRate
                  ).toFixed(1)}%
                </p>
              </div>

              <div className="space-y-2">
                <h3 className="text-sm font-medium text-muted-foreground">Fastest Response</h3>
                <p className="text-2xl font-bold">
                  {metrics.openai.avgResponseTime < metrics.gemini.avgResponseTime
                    ? 'OpenAI'
                    : 'Gemini'}
                </p>
                <p className="text-xs text-muted-foreground">
                  {Math.min(
                    metrics.openai.avgResponseTime,
                    metrics.gemini.avgResponseTime
                  ).toFixed(0)}ms
                </p>
              </div>

              <div className="space-y-2">
                <h3 className="text-sm font-medium text-muted-foreground">Most Reliable</h3>
                <p className="text-2xl font-bold">
                  {metrics.openai.errorRate < metrics.gemini.errorRate ? 'OpenAI' : 'Gemini'}
                </p>
                <p className="text-xs text-muted-foreground">
                  {Math.min(
                    metrics.openai.errorRate,
                    metrics.gemini.errorRate
                  ).toFixed(1)}% error rate
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Circuit Breaker Info */}
      <Card>
        <CardHeader>
          <CardTitle>Circuit Breaker Status</CardTitle>
          <CardDescription>
            Automatic failover protection to prevent cascading failures
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert>
            <Activity className="h-4 w-4" />
            <AlertTitle>How It Works</AlertTitle>
            <AlertDescription className="text-sm space-y-2">
              <p>
                <strong>CLOSED:</strong> Normal operation. Requests pass through to the provider.
              </p>
              <p>
                <strong>OPEN:</strong> Too many failures detected. Requests blocked for 60 seconds.
              </p>
              <p>
                <strong>HALF_OPEN:</strong> Testing recovery. Limited requests allowed to check if
                provider is healthy again.
              </p>
            </AlertDescription>
          </Alert>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="p-4 border rounded-lg">
              <h4 className="font-medium mb-2">OpenAI Circuit</h4>
              <Badge className={getCircuitStateColor(metrics?.openai.circuitState || 'CLOSED')}>
                {metrics?.openai.circuitState || 'CLOSED'}
              </Badge>
            </div>
            <div className="p-4 border rounded-lg">
              <h4 className="font-medium mb-2">Gemini Circuit</h4>
              <Badge className={getCircuitStateColor(metrics?.gemini.circuitState || 'CLOSED')}>
                {metrics?.gemini.circuitState || 'CLOSED'}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

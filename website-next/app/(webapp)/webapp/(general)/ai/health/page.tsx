/**
 * AI Provider Health Monitor Dashboard
 * 
 * Real-time health monitoring for all AI providers
 * 
 * Created: December 4, 2025
 */

'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { RefreshCw, CheckCircle, AlertCircle, XCircle, Activity, Clock } from 'lucide-react'

interface ProviderHealth {
  provider: string
  model: string
  status: 'healthy' | 'degraded' | 'down'
  responseTime: number
  error?: string
  lastChecked: string
}

interface HealthResponse {
  success: boolean
  overallStatus: string
  providers: ProviderHealth[]
  totalChecks: number
  healthyProviders: number
  responseTime: number
}

export default function HealthMonitorPage() {
  const [health, setHealth] = useState<HealthResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [autoRefresh, setAutoRefresh] = useState(false)

  useEffect(() => {
    fetchHealth()
  }, [])

  useEffect(() => {
    if (autoRefresh) {
      const interval = setInterval(fetchHealth, 30000) // Every 30 seconds
      return () => clearInterval(interval)
    }
  }, [autoRefresh])

  const fetchHealth = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/ai/health')
      const data = await response.json()
      setHealth(data)
    } catch (error) {
      console.error('Failed to fetch health:', error)
    }
    setLoading(false)
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'healthy':
        return <CheckCircle className="h-5 w-5 text-green-500" />
      case 'degraded':
        return <AlertCircle className="h-5 w-5 text-yellow-500" />
      case 'down':
        return <XCircle className="h-5 w-5 text-red-500" />
      default:
        return <Activity className="h-5 w-5 text-gray-400" />
    }
  }

  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'default' | 'destructive' | 'outline' | 'secondary'> = {
      healthy: 'default',
      degraded: 'secondary',
      down: 'destructive',
    }
    return <Badge variant={variants[status] || 'default'}>{status.toUpperCase()}</Badge>
  }

  const getResponseTimeColor = (time: number) => {
    if (time < 1000) return 'text-green-600'
    if (time < 3000) return 'text-yellow-600'
    return 'text-red-600'
  }

  return (
    <div className="container mx-auto py-8 px-4 max-w-7xl">
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">AI Provider Health Monitor</h1>
            <p className="text-muted-foreground">
              Real-time monitoring of AI service availability and performance
            </p>
          </div>
          <div className="flex gap-4">
            <Button
              variant={autoRefresh ? 'default' : 'outline'}
              onClick={() => setAutoRefresh(!autoRefresh)}
            >
              <Activity className={`h-4 w-4 mr-2 ${autoRefresh ? 'animate-pulse' : ''}`} />
              {autoRefresh ? 'Auto-Refresh ON' : 'Auto-Refresh OFF'}
            </Button>
            <Button onClick={fetchHealth} disabled={loading}>
              <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>
        </div>
      </div>

      {/* Overall Status Alert */}
      {health && health.overallStatus !== 'healthy' && (
        <Alert variant="destructive" className="mb-6">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Service Degradation Detected</AlertTitle>
          <AlertDescription>
            {health.healthyProviders} of {health.totalChecks} providers are healthy. 
            Some AI features may be unavailable or slow.
          </AlertDescription>
        </Alert>
      )}

      {/* Overall Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overall Status</CardTitle>
            {health && getStatusIcon(health.overallStatus)}
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {health ? getStatusBadge(health.overallStatus) : 'Loading...'}
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Last checked: {health ? new Date().toLocaleTimeString() : '-'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Healthy Providers</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {health ? `${health.healthyProviders} / ${health.totalChecks}` : '-'}
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              {health && health.healthyProviders === health.totalChecks 
                ? '✅ All systems operational' 
                : '⚠️ Some services degraded'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Check Response Time</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {health ? `${health.responseTime}ms` : '-'}
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Time to check all providers
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Provider Details */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold mb-4">Provider Details</h2>
        
        {loading && !health ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4" />
              Running health checks...
            </CardContent>
          </Card>
        ) : health && health.providers.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              <AlertCircle className="h-8 w-8 mx-auto mb-4" />
              No AI providers configured
              <p className="text-sm mt-2">
                Configure providers in AI Settings to enable monitoring
              </p>
            </CardContent>
          </Card>
        ) : (
          health?.providers.map((provider, index) => (
            <Card key={index}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {getStatusIcon(provider.status)}
                    <div>
                      <CardTitle className="text-lg">{provider.provider}</CardTitle>
                      <CardDescription className="font-mono text-xs">
                        {provider.model}
                      </CardDescription>
                    </div>
                  </div>
                  {getStatusBadge(provider.status)}
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Response Time</p>
                    <p className={`text-2xl font-bold ${getResponseTimeColor(provider.responseTime)}`}>
                      {provider.responseTime}ms
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Last Checked</p>
                    <p className="text-sm font-mono">
                      {new Date(provider.lastChecked).toLocaleTimeString()}
                    </p>
                  </div>
                </div>

                {provider.error && (
                  <Alert variant="destructive" className="mt-4">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Error</AlertTitle>
                    <AlertDescription className="font-mono text-xs">
                      {provider.error}
                    </AlertDescription>
                  </Alert>
                )}

                {provider.status === 'degraded' && !provider.error && (
                  <Alert className="mt-4 border-yellow-500 bg-yellow-50">
                    <AlertCircle className="h-4 w-4 text-yellow-600" />
                    <AlertDescription className="text-yellow-800">
                      Response time exceeds recommended threshold ({provider.responseTime}ms &gt; 3000ms)
                    </AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Recommendations */}
      {health && health.healthyProviders < health.totalChecks && (
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Recommendations</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm">
              <li>• Check AI provider API keys and quotas</li>
              <li>• Verify network connectivity to provider endpoints</li>
              <li>• Enable automatic failover to backup providers</li>
              <li>• Consider switching to a healthier provider temporarily</li>
              <li>• Monitor provider status pages for ongoing incidents</li>
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

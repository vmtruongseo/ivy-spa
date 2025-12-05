'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import {
  Activity,
  AlertCircle,
  CheckCircle2,
  Clock,
  Zap,
  XCircle,
  RefreshCw,
  PlayCircle,
  AlertTriangle,
} from 'lucide-react'

interface FailoverTestResult {
  success: boolean
  primaryProvider: string
  fallbackProvider: string
  primaryAttempt: {
    success: boolean
    error?: string
    responseTime?: number
  }
  fallbackAttempt?: {
    success: boolean
    error?: string
    responseTime?: number
  }
  circuitBreakerState: {
    openai: 'CLOSED' | 'OPEN' | 'HALF_OPEN'
    gemini: 'CLOSED' | 'OPEN' | 'HALF_OPEN'
  }
  totalResponseTime: number
  message: string
}

export default function TestFailoverPage() {
  const [isLoading, setIsLoading] = useState(false)
  const [result, setResult] = useState<FailoverTestResult | null>(null)
  const [error, setError] = useState<string | null>(null)

  const runTest = async (forceFailure: boolean = false) => {
    setIsLoading(true)
    setError(null)
    setResult(null)

    try {
      const url = forceFailure 
        ? '/api/test-failover' 
        : '/api/test-failover'
      
      const options = forceFailure
        ? {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ forceFailure: true })
          }
        : { method: 'GET' }

      const response = await fetch(url, options)
      const data = await response.json()
      
      setResult(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error occurred')
    } finally {
      setIsLoading(false)
    }
  }

  const getStatusColor = (success: boolean) => {
    return success ? 'text-green-600' : 'text-red-600'
  }

  const getStatusIcon = (success: boolean) => {
    return success ? (
      <CheckCircle2 className="h-5 w-5 text-green-600" />
    ) : (
      <XCircle className="h-5 w-5 text-red-600" />
    )
  }

  const getCircuitStateColor = (state: string) => {
    switch (state) {
      case 'CLOSED':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
      case 'HALF_OPEN':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300'
      case 'OPEN':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-playfair font-bold text-gray-800 dark:text-gray-100">
          AI Failover Testing
        </h2>
        <p className="text-gray-500 dark:text-gray-400 mt-1">
          Test the AI provider failover mechanism and circuit breaker behavior
        </p>
      </div>

      {/* Test Controls */}
      <Card>
        <CardHeader>
          <CardTitle>Run Failover Tests</CardTitle>
          <CardDescription>
            Test how the system handles provider failures and automatic failover
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4">
            <Button
              onClick={() => runTest(false)}
              disabled={isLoading}
              className="flex items-center gap-2"
            >
              {isLoading ? (
                <RefreshCw className="h-4 w-4 animate-spin" />
              ) : (
                <PlayCircle className="h-4 w-4" />
              )}
              Run Normal Test
            </Button>
            
            <Button
              onClick={() => runTest(true)}
              disabled={isLoading}
              variant="outline"
              className="flex items-center gap-2"
            >
              {isLoading ? (
                <RefreshCw className="h-4 w-4 animate-spin" />
              ) : (
                <AlertTriangle className="h-4 w-4" />
              )}
              Simulate Failure
            </Button>
          </div>

          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Test Modes</AlertTitle>
            <AlertDescription>
              <ul className="list-disc list-inside space-y-1 mt-2">
                <li><strong>Normal Test:</strong> Tests current provider configuration</li>
                <li><strong>Simulate Failure:</strong> Forces primary provider to fail, testing fallback behavior</li>
              </ul>
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>

      {/* Error Display */}
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Test Results */}
      {result && (
        <div className="space-y-4">
          {/* Overall Status */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {getStatusIcon(result.success)}
                Test Result
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Alert variant={result.success ? "default" : "destructive"}>
                <AlertDescription className="text-base">
                  {result.message}
                </AlertDescription>
              </Alert>
              
              <div className="mt-4 grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500">Primary Provider</p>
                  <p className="text-lg font-semibold capitalize">{result.primaryProvider}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Fallback Provider</p>
                  <p className="text-lg font-semibold capitalize">{result.fallbackProvider}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Total Response Time</p>
                  <p className="text-lg font-semibold">{result.totalResponseTime}ms</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Overall Status</p>
                  <Badge variant={result.success ? "default" : "destructive"}>
                    {result.success ? 'Success' : 'Failed'}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Primary Attempt */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {getStatusIcon(result.primaryAttempt.success)}
                Primary Provider Attempt ({result.primaryProvider})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500">Status</span>
                  <Badge variant={result.primaryAttempt.success ? "default" : "destructive"}>
                    {result.primaryAttempt.success ? 'Success' : 'Failed'}
                  </Badge>
                </div>
                
                {result.primaryAttempt.responseTime && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500">Response Time</span>
                    <span className="font-semibold">{result.primaryAttempt.responseTime}ms</span>
                  </div>
                )}
                
                {result.primaryAttempt.error && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Error</AlertTitle>
                    <AlertDescription>{result.primaryAttempt.error}</AlertDescription>
                  </Alert>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Fallback Attempt */}
          {result.fallbackAttempt && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  {getStatusIcon(result.fallbackAttempt.success)}
                  Fallback Provider Attempt ({result.fallbackProvider})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500">Status</span>
                    <Badge variant={result.fallbackAttempt.success ? "default" : "destructive"}>
                      {result.fallbackAttempt.success ? 'Success' : 'Failed'}
                    </Badge>
                  </div>
                  
                  {result.fallbackAttempt.responseTime && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500">Response Time</span>
                      <span className="font-semibold">{result.fallbackAttempt.responseTime}ms</span>
                    </div>
                  )}
                  
                  {result.fallbackAttempt.error && (
                    <Alert variant="destructive">
                      <AlertCircle className="h-4 w-4" />
                      <AlertTitle>Error</AlertTitle>
                      <AlertDescription>{result.fallbackAttempt.error}</AlertDescription>
                    </Alert>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Circuit Breaker States */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5" />
                Circuit Breaker States
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500 mb-2">OpenAI</p>
                  <Badge className={getCircuitStateColor(result.circuitBreakerState.openai)}>
                    {result.circuitBreakerState.openai}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-2">Gemini</p>
                  <Badge className={getCircuitStateColor(result.circuitBreakerState.gemini)}>
                    {result.circuitBreakerState.gemini}
                  </Badge>
                </div>
              </div>

              <Alert className="mt-4">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Circuit Breaker States</AlertTitle>
                <AlertDescription>
                  <ul className="list-disc list-inside space-y-1 mt-2 text-sm">
                    <li><strong>CLOSED:</strong> Normal operation, requests flowing</li>
                    <li><strong>OPEN:</strong> Too many failures, blocking requests</li>
                    <li><strong>HALF_OPEN:</strong> Testing if provider recovered</li>
                  </ul>
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Documentation */}
      <Card>
        <CardHeader>
          <CardTitle>Documentation</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
          <p>
            <strong>API Endpoint:</strong> <code className="bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded">/api/test-failover</code>
          </p>
          <p>
            <strong>Related Pages:</strong>
          </p>
          <ul className="list-disc list-inside space-y-1 ml-4">
            <li>
              <a href="/webapp/ai/provider-dashboard" className="text-ivy-primary hover:underline">
                Provider Health Dashboard
              </a>
            </li>
            <li>
              <a href="/webapp/settings/ai-assistant" className="text-ivy-primary hover:underline">
                AI Settings
              </a>
            </li>
          </ul>
          <p>
            <strong>Documentation:</strong> See <code>docs/AI-FAILOVER-TESTING-GUIDE.md</code> for complete guide
          </p>
        </CardContent>
      </Card>
    </div>
  )
}

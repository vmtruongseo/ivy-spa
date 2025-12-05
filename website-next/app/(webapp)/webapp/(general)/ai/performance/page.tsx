'use client'

/**
 * AI Performance Dashboard
 * 
 * Visualizes AI assistant performance metrics:
 * - Response time trends over time
 * - Cost breakdown by provider
 * - Success rate trends
 * - Query volume analysis
 * 
 * Data source: AICostMetrics collection + AuditLog collection
 * 
 * Created: December 5, 2025
 */

import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { 
  LineChart, Line, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts'
import { RefreshCw, Download, TrendingUp, TrendingDown, Clock, DollarSign, CheckCircle, Activity } from 'lucide-react'

// Types
interface PerformanceMetrics {
  responseTime: {
    trend: Array<{ date: string; avgTime: number; count: number }>
    current: number
    change: number
  }
  cost: {
    byProvider: Array<{ provider: string; cost: number; queries: number }>
    total: number
    trend: Array<{ date: string; cost: number }>
  }
  successRate: {
    trend: Array<{ date: string; successRate: number; total: number }>
    current: number
    change: number
  }
  volume: {
    byHour: Array<{ hour: string; queries: number }>
    byDay: Array<{ day: string; queries: number }>
    total: number
  }
}

export default function AIPerformancePage() {
  const [metrics, setMetrics] = useState<PerformanceMetrics | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d'>('7d')

  // Fetch performance metrics
  const fetchMetrics = async () => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch(`/api/ai/performance?range=${timeRange}`)
      
      if (!response.ok) {
        throw new Error(`API error: ${response.status}`)
      }

      const data = await response.json()
      
      if (!data.success) {
        throw new Error(data.error || 'Failed to fetch metrics')
      }

      setMetrics(data.metrics)
    } catch (err) {
      console.error('Failed to fetch performance metrics:', err)
      setError(err instanceof Error ? err.message : 'Unknown error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchMetrics()
  }, [timeRange])

  // Export to PNG (chart screenshot)
  const handleExport = () => {
    // TODO: Implement chart export using html2canvas or similar
    alert('Export functionality coming soon!')
  }

  if (loading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center h-96">
          <div className="flex flex-col items-center gap-4">
            <RefreshCw className="h-8 w-8 animate-spin text-ivy-primary" />
            <p className="text-muted-foreground">Loading performance metrics...</p>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="container mx-auto p-6">
        <Alert variant="destructive">
          <AlertDescription>
            Failed to load performance metrics: {error}
          </AlertDescription>
        </Alert>
        <Button onClick={fetchMetrics} className="mt-4">
          <RefreshCw className="mr-2 h-4 w-4" />
          Retry
        </Button>
      </div>
    )
  }

  if (!metrics) {
    return (
      <div className="container mx-auto p-6">
        <Alert>
          <AlertDescription>No performance data available yet.</AlertDescription>
        </Alert>
      </div>
    )
  }

  // Chart colors
  const COLORS = {
    primary: '#0ABAB5',
    secondary: '#BF9850',
    success: '#10b981',
    warning: '#f59e0b',
    error: '#ef4444',
    gray: '#6b7280',
  }

  const PROVIDER_COLORS = ['#0ABAB5', '#BF9850', '#10b981', '#f59e0b', '#ef4444', '#6b7280']

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-playfair font-bold text-ink">AI Performance Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Analyze AI assistant performance metrics and trends
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Tabs value={timeRange} onValueChange={(v) => setTimeRange(v as any)}>
            <TabsList>
              <TabsTrigger value="7d">7 Days</TabsTrigger>
              <TabsTrigger value="30d">30 Days</TabsTrigger>
              <TabsTrigger value="90d">90 Days</TabsTrigger>
            </TabsList>
          </Tabs>
          <Button variant="outline" size="sm" onClick={fetchMetrics}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Refresh
          </Button>
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Response Time</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.responseTime.current}ms</div>
            <p className={`text-xs flex items-center gap-1 ${metrics.responseTime.change < 0 ? 'text-green-600' : 'text-red-600'}`}>
              {metrics.responseTime.change < 0 ? <TrendingDown className="h-3 w-3" /> : <TrendingUp className="h-3 w-3" />}
              {Math.abs(metrics.responseTime.change)}% from last period
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Cost</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${metrics.cost.total.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">
              Last {timeRange === '7d' ? '7' : timeRange === '30d' ? '30' : '90'} days
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.successRate.current.toFixed(1)}%</div>
            <p className={`text-xs flex items-center gap-1 ${metrics.successRate.change > 0 ? 'text-green-600' : 'text-red-600'}`}>
              {metrics.successRate.change > 0 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
              {Math.abs(metrics.successRate.change)}% from last period
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Queries</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.volume.total.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              Last {timeRange === '7d' ? '7' : timeRange === '30d' ? '30' : '90'} days
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Response Time Trend */}
        <Card>
          <CardHeader>
            <CardTitle>Response Time Trend</CardTitle>
            <CardDescription>Average response time over time (ms)</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={metrics.responseTime.trend}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="avgTime" stroke={COLORS.primary} strokeWidth={2} name="Avg Time (ms)" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Cost Breakdown by Provider */}
        <Card>
          <CardHeader>
            <CardTitle>Cost by Provider</CardTitle>
            <CardDescription>Total cost breakdown by AI provider</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={metrics.cost.byProvider}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(entry: any) => `${entry.provider}: $${entry.cost.toFixed(2)}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="cost"
                >
                  {metrics.cost.byProvider.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={PROVIDER_COLORS[index % PROVIDER_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number) => `$${value.toFixed(2)}`} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Success Rate Trend */}
        <Card>
          <CardHeader>
            <CardTitle>Success Rate Trend</CardTitle>
            <CardDescription>Query success rate over time (%)</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={metrics.successRate.trend}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Legend />
                <Area 
                  type="monotone" 
                  dataKey="successRate" 
                  stroke={COLORS.success} 
                  fill={COLORS.success} 
                  fillOpacity={0.3}
                  name="Success Rate (%)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Query Volume by Day */}
        <Card>
          <CardHeader>
            <CardTitle>Query Volume</CardTitle>
            <CardDescription>Daily query volume over time</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={metrics.volume.byDay}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="queries" fill={COLORS.secondary} name="Queries" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Cost Trend (Full Width) */}
      <Card>
        <CardHeader>
          <CardTitle>Cost Trend</CardTitle>
          <CardDescription>Daily AI costs over time ($)</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={metrics.cost.trend}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip formatter={(value: number) => `$${value.toFixed(3)}`} />
              <Legend />
              <Area 
                type="monotone" 
                dataKey="cost" 
                stroke={COLORS.warning} 
                fill={COLORS.warning} 
                fillOpacity={0.3}
                name="Cost ($)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  )
}

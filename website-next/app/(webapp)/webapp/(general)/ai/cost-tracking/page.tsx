'use client'

/**
 * AI Cost Tracking Dashboard
 * 
 * Purpose: Monitor AI usage costs across all providers
 * Features:
 * - Real-time cost statistics
 * - Provider comparison charts
 * - Budget alerts
 * - Daily/monthly trends
 * - CSV export for accounting
 * 
 * @module Support/AI
 */

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { 
  DollarSign, 
  TrendingUp, 
  Activity, 
  AlertCircle, 
  Download,
  Zap,
  Brain,
  Sparkles
} from 'lucide-react'

interface CostStats {
  totalQueries: number
  totalCost: number
  avgCostPerQuery: number
  totalTokens: number
  thinkingModeQueries: number
  standardModeQueries: number
  byProvider: Record<string, { queries: number; cost: number; tokens: number }>
  byCategory: Record<string, { queries: number; cost: number }>
  byDate: Record<string, { queries: number; cost: number }>
}

interface BudgetAlert {
  exceeded: boolean
  currentCost: number
  budgetUtilization: number
  remainingBudget: number
}

export default function CostTrackingPage() {
  const [stats, setStats] = useState<CostStats | null>(null)
  const [budgetAlert, setBudgetAlert] = useState<BudgetAlert | null>(null)
  const [loading, setLoading] = useState(true)
  const [timeRange, setTimeRange] = useState<'today' | 'week' | 'month'>('today')
  const [monthlyBudget] = useState(50) // $50 default budget

  useEffect(() => {
    fetchCostStats()
    fetchBudgetAlert()
  }, [timeRange])

  const fetchCostStats = async () => {
    try {
      setLoading(true)
      
      // Calculate date range
      const now = new Date()
      let startDate = ''
      let endDate = now.toISOString().split('T')[0] // Today

      if (timeRange === 'today') {
        startDate = endDate
      } else if (timeRange === 'week') {
        const weekAgo = new Date(now)
        weekAgo.setDate(weekAgo.getDate() - 7)
        startDate = weekAgo.toISOString().split('T')[0]
      } else if (timeRange === 'month') {
        const monthAgo = new Date(now)
        monthAgo.setMonth(monthAgo.getMonth() - 1)
        startDate = monthAgo.toISOString().split('T')[0]
      }

      const response = await fetch(`/api/ai/cost-stats?startDate=${startDate}&endDate=${endDate}`)
      const data = await response.json()
      
      if (data.success) {
        setStats(data.stats)
      }
    } catch (error) {
      console.error('Failed to fetch cost stats:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchBudgetAlert = async () => {
    try {
      const response = await fetch(`/api/ai/budget-alert?budget=${monthlyBudget}`)
      const data = await response.json()
      
      if (data.success) {
        setBudgetAlert(data.alert)
      }
    } catch (error) {
      console.error('Failed to fetch budget alert:', error)
    }
  }

  const exportToCSV = () => {
    if (!stats) return

    // Build CSV content
    let csv = 'Date,Provider,Queries,Cost,Tokens\n'
    
    Object.entries(stats.byProvider).forEach(([provider, data]) => {
      csv += `${new Date().toISOString().split('T')[0]},${provider},${data.queries},$${data.cost.toFixed(4)},${data.tokens}\n`
    })

    // Create download link
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `ai-costs-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  // Calculate cost savings vs GPT-4
  const calculateSavings = (): { savings: number; savingsPercent: number } => {
    if (!stats) return { savings: 0, savingsPercent: 0 }
    
    const gpt4Cost = stats.totalQueries * 0.004 // $0.004 per query
    const savings = gpt4Cost - stats.totalCost
    const savingsPercent = stats.totalCost > 0 ? ((savings / gpt4Cost) * 100) : 0
    
    return { savings, savingsPercent }
  }

  if (loading) {
    return (
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-6">AI Cost Tracking</h1>
        <p className="text-gray-500">Loading cost statistics...</p>
      </div>
    )
  }

  const { savings, savingsPercent } = calculateSavings()

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">💰 AI Cost Tracking Dashboard</h1>
        <p className="text-gray-600">Monitor AI usage costs and optimize spending across providers</p>
      </div>

      {/* Time Range Selector */}
      <div className="mb-6 flex gap-2">
        <Button 
          variant={timeRange === 'today' ? 'default' : 'outline'}
          onClick={() => setTimeRange('today')}
        >
          Today
        </Button>
        <Button 
          variant={timeRange === 'week' ? 'default' : 'outline'}
          onClick={() => setTimeRange('week')}
        >
          Last 7 Days
        </Button>
        <Button 
          variant={timeRange === 'month' ? 'default' : 'outline'}
          onClick={() => setTimeRange('month')}
        >
          Last 30 Days
        </Button>
        <div className="ml-auto">
          <Button onClick={exportToCSV} variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Export CSV
          </Button>
        </div>
      </div>

      {/* Budget Alert */}
      {budgetAlert && budgetAlert.budgetUtilization > 80 && (
        <Alert className="mb-6" variant={budgetAlert.exceeded ? 'destructive' : 'default'}>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            {budgetAlert.exceeded ? (
              <>
                <strong>Budget Exceeded!</strong> You've spent ${budgetAlert.currentCost.toFixed(2)} this month 
                (${(budgetAlert.currentCost - monthlyBudget).toFixed(2)} over budget).
              </>
            ) : (
              <>
                <strong>Budget Warning:</strong> You've used {budgetAlert.budgetUtilization.toFixed(0)}% of your 
                ${monthlyBudget} monthly budget. ${budgetAlert.remainingBudget.toFixed(2)} remaining.
              </>
            )}
          </AlertDescription>
        </Alert>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {/* Total Cost */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
              <DollarSign className="w-4 h-4" />
              Total Cost
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${stats?.totalCost.toFixed(4) || '0.0000'}
            </div>
            <p className="text-xs text-gray-500 mt-1">
              {timeRange === 'today' ? 'Today' : timeRange === 'week' ? 'Last 7 days' : 'Last 30 days'}
            </p>
          </CardContent>
        </Card>

        {/* Total Queries */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
              <Activity className="w-4 h-4" />
              Total Queries
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats?.totalQueries || 0}
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Avg ${stats?.avgCostPerQuery.toFixed(6) || '0.000000'} per query
            </p>
          </CardContent>
        </Card>

        {/* Thinking Mode Usage */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
              <Brain className="w-4 h-4" />
              Thinking Mode
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats?.thinkingModeQueries || 0}
            </div>
            <p className="text-xs text-gray-500 mt-1">
              {stats?.totalQueries 
                ? `${((stats.thinkingModeQueries / stats.totalQueries) * 100).toFixed(0)}% of queries`
                : '0% of queries'
              }
            </p>
          </CardContent>
        </Card>

        {/* Cost Savings */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Savings vs GPT-4
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              ${savings.toFixed(4)}
            </div>
            <p className="text-xs text-gray-500 mt-1">
              {savingsPercent.toFixed(0)}% cost reduction
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Provider Breakdown */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Cost by Provider</CardTitle>
          <CardDescription>
            Compare costs and usage across AI providers
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {stats && Object.entries(stats.byProvider).map(([provider, data]) => {
              const percentage = (data.cost / stats.totalCost) * 100
              const avgCost = data.queries > 0 ? data.cost / data.queries : 0

              return (
                <div key={provider} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Sparkles className="w-4 h-4 text-blue-500" />
                      <span className="font-medium capitalize">{provider.replace('custom-', '')}</span>
                    </div>
                    <div className="text-right">
                      <div className="font-bold">${data.cost.toFixed(6)}</div>
                      <div className="text-xs text-gray-500">{data.queries} queries</div>
                    </div>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-500 h-2 rounded-full" 
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  <div className="text-xs text-gray-500">
                    Avg: ${avgCost.toFixed(6)}/query • {data.tokens.toLocaleString()} tokens
                  </div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Query Category Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle>Cost by Query Category</CardTitle>
          <CardDescription>
            See which features consume the most AI resources
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {stats && Object.entries(stats.byCategory).map(([category, data]) => {
              const percentage = (data.cost / stats.totalCost) * 100

              return (
                <div key={category} className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex justify-between mb-1">
                      <span className="text-sm font-medium capitalize">{category}</span>
                      <span className="text-sm text-gray-600">${data.cost.toFixed(6)}</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-1.5">
                      <div 
                        className="bg-green-500 h-1.5 rounded-full" 
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                  <span className="text-xs text-gray-500 ml-4">{data.queries} queries</span>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Tips */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-yellow-500" />
            Cost Optimization Tips
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <div className="flex items-start gap-2">
            <span className="text-green-600 font-bold">✓</span>
            <p>
              <strong>Use DeepSeek for cost savings:</strong> 98.5% cheaper than GPT-4 
              (~$0.06 vs $4.00 per 1000 queries)
            </p>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-green-600 font-bold">✓</span>
            <p>
              <strong>Optimize thinking mode usage:</strong> Reserve o1-preview for complex queries only 
              (5x more expensive than standard mode)
            </p>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-green-600 font-bold">✓</span>
            <p>
              <strong>Use local LLM for development:</strong> Test with local models (LM Studio/Ollama) 
              to avoid API costs during development
            </p>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-green-600 font-bold">✓</span>
            <p>
              <strong>Set budget alerts:</strong> Configure budget limits in AI Settings to get notified 
              at 80% usage
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

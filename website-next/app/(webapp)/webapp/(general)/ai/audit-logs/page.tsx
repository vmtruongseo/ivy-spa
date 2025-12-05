/**
 * Audit Log Dashboard - Admin view for system audit trail
 * 
 * Features:
 * - View all audit logs with filtering
 * - Real-time log streaming
 * - Export logs to CSV
 * - AI usage analytics
 * - Security alerts
 * 
 * Created: December 4, 2025
 */

'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Download, Filter, RefreshCw, Search, AlertTriangle, TrendingUp, Users, Zap } from 'lucide-react'

interface AuditLog {
  id: string
  timestamp: string
  action: string
  module: string
  status: 'success' | 'warning' | 'error' | 'denied'
  user?: {
    id: string
    email: string
  }
  userEmail?: string
  userRole?: string
  ipAddress?: string
  aiQuery?: string
  aiResponse?: string
  aiProvider?: string
  aiFunctionCalled?: string
  aiTokensUsed?: number
  aiCost?: number
  aiResponseTime?: number
  errorMessage?: string
  tags?: Array<{ tag: string }>
}

export default function AuditLogPage() {
  const [logs, setLogs] = useState<AuditLog[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState({
    module: 'all',
    status: 'all',
    action: 'all',
    search: '',
  })
  const [stats, setStats] = useState({
    totalLogs: 0,
    aiQueries: 0,
    errors: 0,
    avgResponseTime: 0,
  })

  useEffect(() => {
    fetchLogs()
    fetchStats()
  }, [filter])

  const fetchLogs = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (filter.module !== 'all') params.append('module', filter.module)
      if (filter.status !== 'all') params.append('status', filter.status)
      if (filter.action !== 'all') params.append('action', filter.action)
      if (filter.search) params.append('search', filter.search)

      const response = await fetch(`/api/audit-logs?${params}`)
      const data = await response.json()
      setLogs(data.logs || [])
    } catch (error) {
      console.error('Failed to fetch audit logs:', error)
    }
    setLoading(false)
  }

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/audit-logs/stats')
      const data = await response.json()
      setStats(data.stats || stats)
    } catch (error) {
      console.error('Failed to fetch stats:', error)
    }
  }

  const exportToCSV = () => {
    const headers = ['Timestamp', 'Module', 'Action', 'Status', 'User', 'Details']
    const rows = logs.map(log => [
      new Date(log.timestamp).toLocaleString(),
      log.module,
      log.action,
      log.status,
      log.userEmail || 'Anonymous',
      log.aiQuery || log.errorMessage || '-',
    ])

    const csv = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(',')),
    ].join('\n')

    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `audit-logs-${new Date().toISOString()}.csv`
    a.click()
  }

  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'default' | 'destructive' | 'outline' | 'secondary'> = {
      success: 'default',
      warning: 'secondary',
      error: 'destructive',
      denied: 'outline',
    }
    return <Badge variant={variants[status] || 'default'}>{status}</Badge>
  }

  const getActionColor = (action: string) => {
    if (action.includes('error')) return 'text-red-600'
    if (action.includes('delete')) return 'text-orange-600'
    if (action.includes('create')) return 'text-green-600'
    if (action.includes('ai_')) return 'text-blue-600'
    return 'text-gray-600'
  }

  return (
    <div className="container mx-auto py-8 px-4 max-w-7xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Audit Log Dashboard</h1>
        <p className="text-muted-foreground">
          System audit trail for compliance, debugging, and security monitoring
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Logs</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalLogs.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Last 30 days</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">AI Queries</CardTitle>
            <Zap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.aiQueries.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Today</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Errors</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats.errors}</div>
            <p className="text-xs text-muted-foreground">Last 24 hours</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Response Time</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.avgResponseTime.toFixed(0)}ms</div>
            <p className="text-xs text-muted-foreground">AI queries</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Module</label>
              <Select value={filter.module} onValueChange={(value) => setFilter({ ...filter, module: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="All Modules" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Modules</SelectItem>
                  <SelectItem value="ai_assistant">AI Assistant</SelectItem>
                  <SelectItem value="service_ops">Service Operations</SelectItem>
                  <SelectItem value="sales">Sales</SelectItem>
                  <SelectItem value="crm">CRM</SelectItem>
                  <SelectItem value="auth">Auth</SelectItem>
                  <SelectItem value="settings">Settings</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Status</label>
              <Select value={filter.status} onValueChange={(value) => setFilter({ ...filter, status: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="All Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="success">✅ Success</SelectItem>
                  <SelectItem value="warning">⚠️ Warning</SelectItem>
                  <SelectItem value="error">❌ Error</SelectItem>
                  <SelectItem value="denied">🔒 Denied</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Action</label>
              <Select value={filter.action} onValueChange={(value) => setFilter({ ...filter, action: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="All Actions" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Actions</SelectItem>
                  <SelectItem value="ai_chat_query">AI Chat Query</SelectItem>
                  <SelectItem value="ai_function_call">AI Function Call</SelectItem>
                  <SelectItem value="user_login">User Login</SelectItem>
                  <SelectItem value="booking_create">Booking Create</SelectItem>
                  <SelectItem value="order_create">Order Create</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Search</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search logs..."
                  value={filter.search}
                  onChange={(e) => setFilter({ ...filter, search: e.target.value })}
                  className="pl-10"
                />
              </div>
            </div>
          </div>

          <div className="flex gap-4 mt-4">
            <Button onClick={fetchLogs} disabled={loading}>
              <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Button variant="outline" onClick={exportToCSV}>
              <Download className="h-4 w-4 mr-2" />
              Export CSV
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Logs Table */}
      <Card>
        <CardHeader>
          <CardTitle>Audit Logs ({logs.length})</CardTitle>
          <CardDescription>
            Real-time system activity and AI assistant interactions
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border overflow-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Timestamp</TableHead>
                  <TableHead>Module</TableHead>
                  <TableHead>Action</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>User</TableHead>
                  <TableHead>Details</TableHead>
                  <TableHead className="text-right">Metrics</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      Loading logs...
                    </TableCell>
                  </TableRow>
                ) : logs.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      No logs found matching your filters
                    </TableCell>
                  </TableRow>
                ) : (
                  logs.map((log) => (
                    <TableRow key={log.id}>
                      <TableCell className="font-mono text-xs">
                        {new Date(log.timestamp).toLocaleString()}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{log.module}</Badge>
                      </TableCell>
                      <TableCell>
                        <span className={getActionColor(log.action)}>
                          {log.action.replace(/_/g, ' ')}
                        </span>
                      </TableCell>
                      <TableCell>{getStatusBadge(log.status)}</TableCell>
                      <TableCell className="font-medium">
                        {log.userEmail || log.user?.email || 'Anonymous'}
                        {log.userRole && (
                          <Badge variant="secondary" className="ml-2 text-xs">
                            {log.userRole}
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="max-w-md truncate">
                        {log.aiQuery && (
                          <span className="text-sm text-blue-600">"{log.aiQuery}"</span>
                        )}
                        {log.aiFunctionCalled && (
                          <span className="text-sm text-green-600">
                            {log.aiFunctionCalled}()
                          </span>
                        )}
                        {log.errorMessage && (
                          <span className="text-sm text-red-600">{log.errorMessage}</span>
                        )}
                        {log.tags && log.tags.length > 0 && (
                          <div className="flex gap-1 mt-1">
                            {log.tags.slice(0, 3).map((t, i) => (
                              <Badge key={i} variant="outline" className="text-xs">
                                {t.tag}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="text-right text-xs text-muted-foreground">
                        {log.aiResponseTime && <div>{log.aiResponseTime}ms</div>}
                        {log.aiTokensUsed && <div>{log.aiTokensUsed} tokens</div>}
                        {log.aiCost && <div>${log.aiCost.toFixed(4)}</div>}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

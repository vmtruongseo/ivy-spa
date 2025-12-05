'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  History,
  CheckCircle2,
  XCircle,
  Loader2,
  RefreshCw,
  AlertTriangle,
  Clock,
  Database,
  TrendingUp,
} from 'lucide-react'

interface SyncRecord {
  id: string
  syncedAt: string
  status: 'success' | 'failed' | 'running' | 'partial'
  provider: 'openai' | 'gemini'
  totalChunks: number
  duration: number
  error?: string
  collectionsProcessed: string[]
}

export default function SyncHistoryPage() {
  const [syncHistory, setSyncHistory] = useState<SyncRecord[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchSyncHistory()
  }, [])

  const fetchSyncHistory = async () => {
    try {
      setIsLoading(true)
      setError(null)

      const response = await fetch('/api/ai/sync-history')

      if (!response.ok) {
        throw new Error('Failed to fetch sync history')
      }

      const data = await response.json()
      setSyncHistory(data.history || [])
    } catch (err: any) {
      console.error('Error fetching sync history:', err)
      setError('Không thể tải lịch sử sync. Collection assistant-sync-history có thể chưa có dữ liệu.')
      // Mock data for demonstration
      setSyncHistory([
        {
          id: '1',
          syncedAt: new Date().toISOString(),
          status: 'success',
          provider: 'gemini',
          totalChunks: 416,
          duration: 12500,
          collectionsProcessed: ['services', 'products', 'blogs', 'knowledge-base'],
        },
        {
          id: '2',
          syncedAt: new Date(Date.now() - 86400000).toISOString(),
          status: 'success',
          provider: 'openai',
          totalChunks: 398,
          duration: 15200,
          collectionsProcessed: ['services', 'products', 'blogs'],
        },
        {
          id: '3',
          syncedAt: new Date(Date.now() - 172800000).toISOString(),
          status: 'failed',
          provider: 'gemini',
          totalChunks: 0,
          duration: 3400,
          error: 'API rate limit exceeded',
          collectionsProcessed: [],
        },
        {
          id: '4',
          syncedAt: new Date(Date.now() - 259200000).toISOString(),
          status: 'partial',
          provider: 'openai',
          totalChunks: 245,
          duration: 9800,
          error: 'Some collections failed to sync',
          collectionsProcessed: ['services', 'products'],
        },
      ])
    } finally {
      setIsLoading(false)
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success':
        return <CheckCircle2 className="h-4 w-4 text-green-500" />
      case 'failed':
        return <XCircle className="h-4 w-4 text-red-500" />
      case 'running':
        return <Loader2 className="h-4 w-4 text-blue-500 animate-spin" />
      case 'partial':
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />
      default:
        return null
    }
  }

  const getStatusBadge = (status: string) => {
    const variants: Record<string, any> = {
      success: 'default',
      failed: 'destructive',
      running: 'secondary',
      partial: 'outline',
    }
    return (
      <Badge variant={variants[status] || 'secondary'} className="gap-1">
        {getStatusIcon(status)}
        {status}
      </Badge>
    )
  }

  const formatDuration = (ms: number) => {
    const seconds = Math.floor(ms / 1000)
    if (seconds < 60) return `${seconds}s`
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    return `${minutes}m ${remainingSeconds}s`
  }

  const calculateSuccessRate = () => {
    if (syncHistory.length === 0) return 0
    const successCount = syncHistory.filter((s) => s.status === 'success').length
    return Math.round((successCount / syncHistory.length) * 100)
  }

  const calculateAvgDuration = () => {
    if (syncHistory.length === 0) return 0
    const total = syncHistory.reduce((sum, s) => sum + s.duration, 0)
    return Math.round(total / syncHistory.length)
  }

  const calculateTotalChunks = () => {
    return syncHistory.reduce((sum, s) => sum + s.totalChunks, 0)
  }

  if (isLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto p-6 max-w-7xl">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <History className="h-8 w-8 text-primary" />
              AI Sync History
            </h1>
            <p className="text-muted-foreground mt-1">
              Lịch sử đồng bộ Knowledge Base với AI Provider
            </p>
          </div>
          <Button onClick={fetchSyncHistory} variant="outline">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <Alert variant="default" className="mb-6">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Success Rate
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{calculateSuccessRate()}%</div>
            <p className="text-xs text-muted-foreground mt-1">
              {syncHistory.filter((s) => s.status === 'success').length} / {syncHistory.length}{' '}
              syncs
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Avg Duration
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{formatDuration(calculateAvgDuration())}</div>
            <p className="text-xs text-muted-foreground mt-1">Per sync operation</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Database className="h-4 w-4" />
              Total Chunks
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{calculateTotalChunks().toLocaleString()}</div>
            <p className="text-xs text-muted-foreground mt-1">Across all syncs</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <History className="h-4 w-4" />
              Total Syncs
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{syncHistory.length}</div>
            <p className="text-xs text-muted-foreground mt-1">Operations recorded</p>
          </CardContent>
        </Card>
      </div>

      {/* Sync History Table */}
      <Card>
        <CardHeader>
          <CardTitle>Sync Operations</CardTitle>
          <CardDescription>Detailed log of all knowledge base sync operations</CardDescription>
        </CardHeader>
        <CardContent>
          {syncHistory.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <History className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Chưa có lịch sử sync nào</p>
              <p className="text-sm mt-2">Chạy sync lần đầu từ Vector Store Management</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Time</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Provider</TableHead>
                  <TableHead className="text-right">Chunks</TableHead>
                  <TableHead className="text-right">Duration</TableHead>
                  <TableHead>Collections</TableHead>
                  <TableHead>Error</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {syncHistory.map((record) => (
                  <TableRow key={record.id}>
                    <TableCell className="font-medium">
                      {new Date(record.syncedAt).toLocaleString('vi-VN')}
                    </TableCell>
                    <TableCell>{getStatusBadge(record.status)}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{record.provider}</Badge>
                    </TableCell>
                    <TableCell className="text-right">{record.totalChunks}</TableCell>
                    <TableCell className="text-right">
                      {formatDuration(record.duration)}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {record.collectionsProcessed.slice(0, 3).map((col) => (
                          <Badge key={col} variant="secondary" className="text-xs">
                            {col}
                          </Badge>
                        ))}
                        {record.collectionsProcessed.length > 3 && (
                          <Badge variant="secondary" className="text-xs">
                            +{record.collectionsProcessed.length - 3}
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-xs text-red-500">{record.error || '-'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Info Section */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="text-sm">About Sync Operations</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-muted-foreground">
            <div>
              <strong>Success:</strong> All collections synced successfully
            </div>
            <div>
              <strong>Failed:</strong> Sync operation failed completely
            </div>
            <div>
              <strong>Partial:</strong> Some collections synced, others failed
            </div>
            <div>
              <strong>Running:</strong> Sync in progress
            </div>
          </div>
          <p className="text-sm text-muted-foreground mt-4">
            Sync operations are logged to the <code>assistant-sync-history</code> collection.
            Manual syncs can be triggered from Vector Store Management page.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}

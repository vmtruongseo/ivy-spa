'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import {
  Database,
  RefreshCw,
  Search,
  CheckCircle2,
  XCircle,
  Loader2,
  FileText,
  Package,
  Newspaper,
  MapPin,
  Users,
  BookOpen,
  AlertCircle,
  Power,
  PowerOff,
} from 'lucide-react'

interface VectorStoreStats {
  totalChunks: number
  vectorStoreSize: number
  lastSyncAt: string | null
  status: string
  collections: {
    name: string
    icon: any
    count: number
    lastSynced: string | null
    enabled?: boolean // For toggle state
  }[]
}

interface CollectionConfig {
  name: string
  label: string
  icon: any
  enabled: boolean
  hasInternalData?: boolean // Warning: Contains internal/sensitive data
  warningMessage?: string
}

export default function VectorStorePage() {
  const [stats, setStats] = useState<VectorStoreStats | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSyncing, setIsSyncing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<any[]>([])
  const [allCollections, setAllCollections] = useState<CollectionConfig[]>([])
  const [isSavingConfig, setIsSavingConfig] = useState(false)

  const collectionIcons: Record<string, any> = {
    service: FileText,
    services: FileText,
    product: Package,
    products: Package,
    blog: Newspaper,
    blogs: Newspaper,
    page: FileText,
    pages: FileText,
    location: MapPin,
    locations: MapPin,
    staff: Users,
    promotion: Package,
    promotions: Package,
    'knowledge-base': BookOpen,
  }

  // All available collections (from AISettings schema)
  const ALL_AVAILABLE_COLLECTIONS: CollectionConfig[] = [
    { 
      name: 'services', 
      label: 'Services', 
      icon: FileText, 
      enabled: true,
      hasInternalData: false,
    },
    { 
      name: 'products', 
      label: 'Products', 
      icon: Package, 
      enabled: true,
      hasInternalData: false,
    },
    { 
      name: 'blogs', 
      label: 'Blogs', 
      icon: Newspaper, 
      enabled: true,
      hasInternalData: false,
    },
    { 
      name: 'pages', 
      label: 'Pages', 
      icon: FileText, 
      enabled: true,
      hasInternalData: true,
      warningMessage: '⚠️ Pages có thể chứa thông tin nội bộ (pricing, policies). Chỉ bật nếu cần thiết.',
    },
    { 
      name: 'locations', 
      label: 'Locations', 
      icon: MapPin, 
      enabled: true,
      hasInternalData: true,
      warningMessage: '⚠️ Locations chứa địa chỉ, số điện thoại nội bộ. Cân nhắc trước khi bật.',
    },
    { 
      name: 'staff', 
      label: 'Staff', 
      icon: Users, 
      enabled: true,
      hasInternalData: true,
      warningMessage: '🔒 CẢNH BÁO: Staff chứa thông tin nhân viên (SĐT, email cá nhân). Không nên bật!',
    },
    { 
      name: 'promotions', 
      label: 'Promotions', 
      icon: Package, 
      enabled: true,
      hasInternalData: false,
    },
    { 
      name: 'knowledge-base', 
      label: 'Policies (Knowledge Base)', 
      icon: BookOpen, 
      enabled: true,
      hasInternalData: true,
      warningMessage: '⚠️ Knowledge Base có thể chứa chính sách nội bộ, quy trình vận hành.',
    },
  ]

  useEffect(() => {
    fetchStats()
    fetchCollectionConfig()
  }, [])

  const fetchStats = async () => {
    try {
      setIsLoading(true)
      const response = await fetch('/api/ai/sync-status', {
        headers: {
          'Cache-Control': 'no-cache',
        },
      })
      if (!response.ok) throw new Error('Failed to fetch stats')

      const data = await response.json()

      // Use real collections data from API
      const realCollections = data.collections || []

      setStats({
        totalChunks: data.totalChunks || 0,
        vectorStoreSize: data.vectorStoreSize || 0,
        lastSyncAt: data.lastSyncAt,
        status: data.status,
        collections: realCollections.map((col: any) => ({
          ...col,
          icon: collectionIcons[col.name] || FileText,
        })),
      })
    } catch (err: any) {
      console.error('Error fetching stats:', err)
      setError('Không thể tải thông tin Vector Store')
    } finally {
      setIsLoading(false)
    }
  }

  const fetchCollectionConfig = async () => {
    try {
      const response = await fetch('/api/ai/settings', {
        headers: { 'Cache-Control': 'no-cache' },
      })
      if (!response.ok) throw new Error('Failed to fetch config')

      const data = await response.json()
      const enabledCollections = data.includedCollections || []

      // Merge with all available collections
      const configuredCollections = ALL_AVAILABLE_COLLECTIONS.map(col => ({
        ...col,
        enabled: enabledCollections.includes(col.name),
      }))

      setAllCollections(configuredCollections)
    } catch (err: any) {
      console.error('Error fetching collection config:', err)
      // Fallback to default
      setAllCollections(ALL_AVAILABLE_COLLECTIONS)
    }
  }

  const handleToggleCollection = async (collectionName: string) => {
    try {
      const collection = allCollections.find(c => c.name === collectionName)
      const isEnabling = !collection?.enabled

      // Show warning if enabling collection with internal data
      if (isEnabling && collection?.hasInternalData && collection?.warningMessage) {
        const confirmed = window.confirm(
          `${collection.warningMessage}\n\n` +
          `Bạn có chắc chắn muốn BẬT collection "${collection.label}"?\n\n` +
          `AI sẽ có thể truy cập và trả lời câu hỏi dựa trên dữ liệu này.`
        )
        if (!confirmed) {
          return // User cancelled
        }
      }

      setIsSavingConfig(true)

      // Update local state
      const updatedCollections = allCollections.map(col =>
        col.name === collectionName ? { ...col, enabled: !col.enabled } : col
      )
      setAllCollections(updatedCollections)

      // Save to database
      const enabledCollections = updatedCollections
        .filter(col => col.enabled)
        .map(col => col.name)

      const response = await fetch('/api/ai/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'no-cache',
        },
        body: JSON.stringify({
          includedCollections: enabledCollections,
        }),
      })

      if (!response.ok) throw new Error('Failed to save config')

      // Show success message
      alert(`✅ Đã ${updatedCollections.find(c => c.name === collectionName)?.enabled ? 'bật' : 'tắt'} collection "${collectionName}"`)
    } catch (err: any) {
      console.error('Error toggling collection:', err)
      alert('❌ Không thể cập nhật cấu hình')
      // Revert local state
      await fetchCollectionConfig()
    } finally {
      setIsSavingConfig(false)
    }
  }

  const handleManualSync = async () => {
    try {
      setIsSyncing(true)
      setError(null)

      const response = await fetch('/api/ai/sync', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'no-cache',
        },
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.error || `HTTP ${response.status}`)
      }

      const data = await response.json()
      alert(`✅ Sync thành công!\n\n📊 Total: ${data.totalChunks} chunks\n📁 Collections: ${data.collections?.join(', ') || 'N/A'}`)
      await fetchStats() // Refresh stats
    } catch (err: any) {
      console.error('Sync error:', err)
      setError(`Sync thất bại: ${err.message}`)
    } finally {
      setIsSyncing(false)
    }
  }

  const handleSearch = async () => {
    if (!searchQuery.trim()) return

    try {
      setIsLoading(true)
      // TODO: Implement vector search API
      // For now, show placeholder
      setSearchResults([
        {
          collection: 'services',
          title: 'Điều Trị Mụn Chuyên Sâu',
          similarity: 0.95,
          preview: 'Liệu trình điều trị mụn với công nghệ tiên tiến...',
        },
        {
          collection: 'knowledge-base',
          title: 'Chính Sách Hoàn Tiền',
          similarity: 0.87,
          preview: 'Khách hàng được hoàn 100% trong vòng 7 ngày...',
        },
      ])
    } catch (err: any) {
      setError('Tìm kiếm thất bại')
    } finally {
      setIsLoading(false)
    }
  }

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
  }

  if (isLoading && !stats) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto p-6 max-w-6xl">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Database className="h-8 w-8 text-primary" />
              Vector Store Management
            </h1>
            <p className="text-muted-foreground mt-1">
              Quản lý Knowledge Base và Vector Database cho AI Assistant
            </p>
          </div>
          <Button
            onClick={handleManualSync}
            disabled={isSyncing}
            size="lg"
          >
            {isSyncing ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Đang Sync...
              </>
            ) : (
              <>
                <RefreshCw className="h-4 w-4 mr-2" />
                Manual Sync
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <Alert variant="destructive" className="mb-6">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Chunks
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats?.totalChunks.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground mt-1">Vector embeddings</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Database Size
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {formatBytes(stats?.vectorStoreSize || 0)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">JSON file size</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Last Sync
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold">
              {stats?.lastSyncAt
                ? new Date(stats.lastSyncAt).toLocaleString('vi-VN')
                : 'Chưa sync'}
            </div>
            <Badge
              variant={stats?.status === 'success' ? 'default' : 'secondary'}
              className="mt-2"
            >
              {stats?.status === 'success' ? (
                <CheckCircle2 className="h-3 w-3 mr-1" />
              ) : (
                <XCircle className="h-3 w-3 mr-1" />
              )}
              {stats?.status}
            </Badge>
          </CardContent>
        </Card>
      </div>

      {/* Search Interface */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            Vector Search
          </CardTitle>
          <CardDescription>
            Tìm kiếm trong knowledge base bằng semantic search
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-3">
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Nhập từ khóa để tìm kiếm (ví dụ: điều trị mụn, chính sách hoàn tiền)"
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            />
            <Button onClick={handleSearch} disabled={!searchQuery.trim()}>
              <Search className="h-4 w-4 mr-2" />
              Tìm Kiếm
            </Button>
          </div>

          {searchResults.length > 0 && (
            <div className="mt-4 space-y-3">
              {searchResults.map((result, index) => (
                <div key={index} className="border rounded-lg p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <Badge variant="outline" className="mb-2">
                        {result.collection}
                      </Badge>
                      <h4 className="font-semibold">{result.title}</h4>
                      <p className="text-sm text-muted-foreground mt-1">
                        {result.preview}
                      </p>
                    </div>
                    <Badge variant="secondary">
                      {Math.round(result.similarity * 100)}% match
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Collections Configuration - ALL Collections */}
      <Card>
        <CardHeader>
          <CardTitle>Collection Configuration</CardTitle>
          <CardDescription>
            Quản lý các collection được đưa vào Knowledge Base (Admin/Support Manager)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {allCollections.map((collection) => {
              const Icon = collection.icon
              const syncedCollection = stats?.collections.find(c => c.name === collection.name)
              const isIndexed = !!syncedCollection
              const chunkCount = syncedCollection?.count || 0

              return (
                <div
                  key={collection.name}
                  className={`flex items-center justify-between p-4 border rounded-lg transition-all ${
                    collection.enabled ? 'bg-primary/5 border-primary/20' : 'bg-muted/30 opacity-60'
                  }`}
                >
                  <div className="flex items-center gap-3 flex-1">
                    <div className={`p-2 rounded-lg ${
                      collection.enabled ? 'bg-primary/10' : 'bg-muted'
                    }`}>
                      <Icon className={`h-5 w-5 ${
                        collection.enabled ? 'text-primary' : 'text-muted-foreground'
                      }`} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-semibold">
                          {collection.label}
                        </h4>
                        {collection.hasInternalData && (
                          <Badge variant="destructive" className="text-xs">
                            🔒 Internal Data
                          </Badge>
                        )}
                        {isIndexed && (
                          <Badge variant="secondary" className="text-xs">
                            {chunkCount} chunks
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {collection.enabled
                          ? isIndexed
                            ? `Indexed • Last sync: ${syncedCollection.lastSynced ? new Date(syncedCollection.lastSynced).toLocaleDateString('vi-VN') : 'N/A'}`
                            : 'Enabled • Not yet synced'
                          : 'Disabled • Will be skipped in next sync'}
                      </p>
                    </div>
                  </div>
                  <Button
                    variant={collection.enabled ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => handleToggleCollection(collection.name)}
                    disabled={isSavingConfig}
                    className="ml-3"
                  >
                    {isSavingConfig ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : collection.enabled ? (
                      <>
                        <Power className="h-4 w-4 mr-2" />
                        Enabled
                      </>
                    ) : (
                      <>
                        <PowerOff className="h-4 w-4 mr-2" />
                        Disabled
                      </>
                    )}
                  </Button>
                </div>
              )
            })}
          </div>
          <Alert className="mt-4">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              💡 Tip: Disable collections you don't need to reduce sync time and vector store size. Changes take effect on the next manual sync.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>

      {/* Info Section */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="text-sm">Technical Details</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <strong>Vector Database:</strong> Local JSON (ivy-vectors-gemini.json)
            </div>
            <div>
              <strong>Embedding Model:</strong> text-embedding-004 (Gemini)
            </div>
            <div>
              <strong>Chunking Strategy:</strong> Recursive Character Split (1000 chars)
            </div>
            <div>
              <strong>Sync Frequency:</strong> Manual / On-Demand
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

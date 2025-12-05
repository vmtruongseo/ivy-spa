'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Activity,
  AlertCircle,
  Bot,
  Database,
  FileSearch,
  RefreshCw,
  Save,
  Settings,
  Zap,
  CheckCircle2,
} from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { useToast } from '@/hooks/use-toast'

interface AISettings {
  // Provider Configuration
  primaryProvider: 'openai' | 'gemini'
  fallbackProvider: 'openai' | 'gemini' | 'none'
  enableFallback: boolean

  // OpenAI Settings
  openaiModel: string
  openaiAssistantId: string
  openaiVectorStoreId: string
  openaiTemperature: number
  openaiMaxTokens: number

  // Gemini Settings
  geminiModel: string
  geminiTemperature: number
  geminiMaxTokens: number

  // RAG Settings
  ragEnabled: boolean
  ragTopK: number
  ragMinSimilarity: number
  ragContextWindow: number

  // Sync Settings
  autoSync: boolean
  syncInterval: number // minutes
  syncOnContentChange: boolean
  syncDebounceDelay: number // seconds

  // Advanced Settings
  systemPrompt: string
  enableCaching: boolean
  cacheExpiry: number // hours
  enableLogging: boolean
  logLevel: 'debug' | 'info' | 'warn' | 'error'
}

interface SyncStatus {
  lastSyncAt: Date | null
  status: 'success' | 'failed' | 'running' | 'never'
  message: string
  totalChunks: number
  vectorStoreSize: number
}

export default function AIAssistantSettingsPage() {
  const { toast } = useToast()
  const [settings, setSettings] = useState<AISettings>({
    primaryProvider: 'openai',
    fallbackProvider: 'gemini',
    enableFallback: true,
    openaiModel: 'gpt-4o',
    openaiAssistantId: '',
    openaiVectorStoreId: '',
    openaiTemperature: 0.7,
    openaiMaxTokens: 1500,
    geminiModel: 'gemini-2.5-flash',
    geminiTemperature: 0.7,
    geminiMaxTokens: 1500,
    ragEnabled: true,
    ragTopK: 5,
    ragMinSimilarity: 0.5,
    ragContextWindow: 3,
    autoSync: false,
    syncInterval: 60,
    syncOnContentChange: true,
    syncDebounceDelay: 300,
    systemPrompt:
      'Bạn là trợ lý AI chuyên nghiệp của IVY Beauty & Spa. Hãy trả lời câu hỏi một cách thân thiện, chuyên nghiệp và chính xác dựa trên thông tin được cung cấp.',
    enableCaching: true,
    cacheExpiry: 24,
    enableLogging: true,
    logLevel: 'info',
  })

  const [syncStatus, setSyncStatus] = useState<SyncStatus>({
    lastSyncAt: null,
    status: 'never',
    message: 'No sync performed yet',
    totalChunks: 0,
    vectorStoreSize: 0,
  })

  const [isSaving, setIsSaving] = useState(false)
  const [isSyncing, setIsSyncing] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  // Load settings from API
  useEffect(() => {
    fetchSettings()
    fetchSyncStatus()
  }, [])

  const fetchSettings = async () => {
    try {
      const response = await fetch('/api/ai/settings')
      if (!response.ok) throw new Error('Failed to fetch settings')
      const data = await response.json()
      setSettings(data)
      setIsLoading(false)
    } catch (error) {
      console.error('Error fetching settings:', error)
      setIsLoading(false)
      toast({
        title: 'Error',
        description: 'Failed to load AI settings',
        variant: 'destructive',
      })
    }
  }

  const fetchSyncStatus = async () => {
    try {
      const response = await fetch('/api/ai/sync-status')
      if (!response.ok) throw new Error('Failed to fetch sync status')
      const data = await response.json()
      setSyncStatus({
        ...data,
        lastSyncAt: data.lastSyncAt ? new Date(data.lastSyncAt) : null,
      })
    } catch (error) {
      console.error('Error fetching sync status:', error)
    }
  }

  const handleSaveSettings = async () => {
    setIsSaving(true)
    try {
      // Save ALL settings fields (now that database schema is expanded)
      const dataToSave = {
        // Provider Configuration
        primaryProvider: settings.primaryProvider,
        fallbackProvider: settings.fallbackProvider,
        enableFallback: settings.enableFallback,
        openaiModel: settings.openaiModel,
        geminiModel: settings.geminiModel,
        openaiTemperature: settings.openaiTemperature,
        openaiMaxTokens: settings.openaiMaxTokens,
        geminiTemperature: settings.geminiTemperature,
        geminiMaxTokens: settings.geminiMaxTokens,
        
        // RAG Settings
        ragEnabled: settings.ragEnabled,
        ragTopK: settings.ragTopK,
        ragMinSimilarity: settings.ragMinSimilarity,
        ragContextWindow: settings.ragContextWindow,
        
        // System Prompt
        systemPrompt: settings.systemPrompt,
        
        // Performance & Logging
        enableCaching: settings.enableCaching,
        cacheExpiry: settings.cacheExpiry,
        enableLogging: settings.enableLogging,
        logLevel: settings.logLevel,
        
        // Note: Sync settings (autoSync, syncInterval, etc.) are not in DB schema yet
        // They will be added in next phase if needed
      }
      
      console.log('Saving AI settings:', dataToSave)
      
      const response = await fetch('/api/ai/settings', {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Cache-Control': 'no-cache',
        },
        body: JSON.stringify(dataToSave),
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.error || `HTTP ${response.status}`)
      }

      const result = await response.json()
      console.log('Settings saved successfully:', result)

      toast({
        title: '✅ Lưu thành công',
        description: `Đã lưu ${Object.keys(dataToSave).length} cấu hình. Provider: ${settings.primaryProvider}, Model: ${settings.primaryProvider === 'openai' ? settings.openaiModel : settings.geminiModel}, RAG: ${settings.ragEnabled ? 'Bật' : 'Tắt'}`,
      })
      
      // Refresh settings from server to ensure sync
      await fetchSettings()
    } catch (error: any) {
      console.error('Error saving settings:', error)
      toast({
        title: '❌ Lỗi lưu cấu hình',
        description: error.message || 'Không thể lưu cấu hình AI',
        variant: 'destructive',
      })
    } finally {
      setIsSaving(false)
    }
  }

  const handleManualSync = async () => {
    setIsSyncing(true)
    try {
      const response = await fetch('/api/ai/sync', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'no-cache',
        },
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`)
      }

      const result = await response.json()

      toast({
        title: 'Success',
        description: `Knowledge base synced successfully. ${result.totalChunks} chunks processed from ${result.collections?.length || 0} collections.`,
      })

      await fetchSyncStatus()
    } catch (error) {
      console.error('Error syncing:', error)
      toast({
        title: 'Error',
        description: 'Failed to sync knowledge base',
        variant: 'destructive',
      })
    } finally {
      setIsSyncing(false)
    }
  }

  const updateSettings = (key: keyof AISettings, value: any) => {
    setSettings((prev) => ({ ...prev, [key]: value }))
  }

  const formatTimestamp = (date: Date | null) => {
    if (!date) return 'Never'
    return new Intl.DateTimeFormat('vi-VN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(date)
  }

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
  }

  const getSyncStatusBadge = () => {
    switch (syncStatus.status) {
      case 'success':
        return <Badge className="bg-green-500">Success</Badge>
      case 'failed':
        return <Badge variant="destructive">Failed</Badge>
      case 'running':
        return <Badge className="bg-blue-500">Running</Badge>
      default:
        return <Badge variant="outline">Never</Badge>
    }
  }

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <RefreshCw className="mx-auto h-8 w-8 animate-spin text-ivy-primary" />
          <p className="mt-2 text-sm text-muted-foreground">Loading settings...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-playfair text-3xl font-bold text-ivy-ink">
            AI Assistant Settings
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Configure AI providers, RAG, and knowledge base synchronization
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={handleManualSync} disabled={isSyncing} variant="outline">
            <RefreshCw className={`mr-2 h-4 w-4 ${isSyncing ? 'animate-spin' : ''}`} />
            Sync Knowledge Base
          </Button>
          <Button onClick={handleSaveSettings} disabled={isSaving}>
            <Save className="mr-2 h-4 w-4" />
            {isSaving ? 'Saving...' : 'Save Settings'}
          </Button>
        </div>
      </div>

      {/* Sync Status Alert */}
      <Alert>
        <Activity className="h-4 w-4" />
        <AlertTitle className="flex items-center gap-2">
          Last Sync Status
          {getSyncStatusBadge()}
        </AlertTitle>
        <AlertDescription>
          <div className="mt-2 grid gap-2 text-sm">
            <div className="flex justify-between">
              <span>Last synced:</span>
              <span className="font-medium">{formatTimestamp(syncStatus.lastSyncAt)}</span>
            </div>
            <div className="flex justify-between">
              <span>Total chunks:</span>
              <span className="font-medium">{syncStatus.totalChunks.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span>Vector store size:</span>
              <span className="font-medium">{formatBytes(syncStatus.vectorStoreSize)}</span>
            </div>
            {syncStatus.message && (
              <div className="mt-2 text-xs text-muted-foreground">{syncStatus.message}</div>
            )}
          </div>
        </AlertDescription>
      </Alert>

      {/* Settings Tabs */}
      <Tabs defaultValue="provider" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="provider">
            <Bot className="mr-2 h-4 w-4" />
            Providers
          </TabsTrigger>
          <TabsTrigger value="rag">
            <FileSearch className="mr-2 h-4 w-4" />
            RAG Settings
          </TabsTrigger>
          <TabsTrigger value="sync">
            <Database className="mr-2 h-4 w-4" />
            Sync Settings
          </TabsTrigger>
          <TabsTrigger value="advanced">
            <Settings className="mr-2 h-4 w-4" />
            Advanced
          </TabsTrigger>
        </TabsList>

        {/* Provider Configuration */}
        <TabsContent value="provider" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Primary Provider</CardTitle>
              <CardDescription>Select the main AI provider for chat responses</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Provider</Label>
                <Select
                  value={settings.primaryProvider}
                  onValueChange={(value) =>
                    updateSettings('primaryProvider', value as 'openai' | 'gemini')
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="openai">OpenAI (o1, GPT-4o)</SelectItem>
                    <SelectItem value="gemini">Google Gemini</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {settings.primaryProvider === 'openai' && (
                <>
                  <div className="space-y-2">
                    <Label>OpenAI Model</Label>
                    <Select
                      value={settings.openaiModel}
                      onValueChange={(value) => updateSettings('openaiModel', value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="o1">🧠 o1 (Advanced Reasoning)</SelectItem>
                        <SelectItem value="o1-mini">o1-mini (Faster Reasoning)</SelectItem>
                        <SelectItem value="o3-mini">🆕 o3-mini (Latest Reasoning)</SelectItem>
                        <SelectItem value="gpt-4o">GPT-4o (Multimodal)</SelectItem>
                        <SelectItem value="gpt-4o-2024-11-20">GPT-4o (Nov 2024 Snapshot)</SelectItem>
                        <SelectItem value="gpt-4o-mini">GPT-4o Mini (Faster & Cheaper)</SelectItem>
                        <SelectItem value="gpt-4-turbo">GPT-4 Turbo (Legacy)</SelectItem>
                        <SelectItem value="gpt-4">GPT-4 (Legacy)</SelectItem>
                        <SelectItem value="gpt-3.5-turbo">GPT-3.5 Turbo (Cheapest)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Assistant ID</Label>
                    <Input
                      value={settings.openaiAssistantId}
                      onChange={(e) => updateSettings('openaiAssistantId', e.target.value)}
                      placeholder="asst_..."
                    />
                    <p className="text-xs text-muted-foreground">
                      Leave empty to create automatically on first sync
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label>Vector Store ID</Label>
                    <Input
                      value={settings.openaiVectorStoreId}
                      onChange={(e) => updateSettings('openaiVectorStoreId', e.target.value)}
                      placeholder="vs_..."
                    />
                  </div>
                </>
              )}

              {settings.primaryProvider === 'gemini' && (
                <div className="space-y-2">
                  <Label>Gemini Model</Label>
                  <Select
                    value={settings.geminiModel}
                    onValueChange={(value) => updateSettings('geminiModel', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="gemini-3-pro-preview">🆕 Gemini 3 Pro (Most Intelligent)</SelectItem>
                      <SelectItem value="gemini-2.5-pro">Gemini 2.5 Pro (Advanced Thinking)</SelectItem>
                      <SelectItem value="gemini-2.5-flash">Gemini 2.5 Flash (Best Price/Performance)</SelectItem>
                      <SelectItem value="gemini-2.5-flash-lite">Gemini 2.5 Flash-Lite (Ultra Fast)</SelectItem>
                      <SelectItem value="gemini-2.0-flash">Gemini 2.0 Flash (1M Context)</SelectItem>
                      <SelectItem value="gemini-flash-latest">Gemini Flash Latest (Auto-Update)</SelectItem>
                      <SelectItem value="gemini-1.5-pro">Gemini 1.5 Pro (Legacy)</SelectItem>
                      <SelectItem value="gemini-1.5-flash">Gemini 1.5 Flash (Legacy)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Fallback Provider</CardTitle>
              <CardDescription>
                Automatic failover when primary provider fails or rate-limited
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Enable Fallback</Label>
                  <p className="text-xs text-muted-foreground">
                    Automatically switch to secondary provider on failure
                  </p>
                </div>
                <Switch
                  checked={settings.enableFallback}
                  onCheckedChange={(checked) => updateSettings('enableFallback', checked)}
                />
              </div>

              {settings.enableFallback && (
                <div className="space-y-2">
                  <Label>Fallback Provider</Label>
                  <Select
                    value={settings.fallbackProvider}
                    onValueChange={(value) =>
                      updateSettings('fallbackProvider', value as 'openai' | 'gemini' | 'none')
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="openai">OpenAI</SelectItem>
                      <SelectItem value="gemini">Google Gemini</SelectItem>
                      <SelectItem value="none">None</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Model Parameters</CardTitle>
              <CardDescription>Fine-tune response generation</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Temperature</Label>
                  <span className="text-sm text-muted-foreground">
                    {settings.primaryProvider === 'openai'
                      ? settings.openaiTemperature
                      : settings.geminiTemperature}
                  </span>
                </div>
                <Input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={
                    settings.primaryProvider === 'openai'
                      ? settings.openaiTemperature
                      : settings.geminiTemperature
                  }
                  onChange={(e) =>
                    updateSettings(
                      settings.primaryProvider === 'openai'
                        ? 'openaiTemperature'
                        : 'geminiTemperature',
                      parseFloat(e.target.value)
                    )
                  }
                />
                <p className="text-xs text-muted-foreground">
                  0 = Focused, 1 = Creative
                </p>
              </div>

              <div className="space-y-2">
                <Label>Max Tokens</Label>
                <Input
                  type="number"
                  value={
                    settings.primaryProvider === 'openai'
                      ? settings.openaiMaxTokens
                      : settings.geminiMaxTokens
                  }
                  onChange={(e) =>
                    updateSettings(
                      settings.primaryProvider === 'openai'
                        ? 'openaiMaxTokens'
                        : 'geminiMaxTokens',
                      parseInt(e.target.value)
                    )
                  }
                  min="100"
                  max="4000"
                  step="100"
                />
                <p className="text-xs text-muted-foreground">
                  Maximum response length (100-4000)
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* RAG Settings */}
        <TabsContent value="rag" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>RAG Configuration</CardTitle>
              <CardDescription>
                Retrieval-Augmented Generation for knowledge base search
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Enable RAG</Label>
                  <p className="text-xs text-muted-foreground">
                    Use knowledge base for contextual responses
                  </p>
                </div>
                <Switch
                  checked={settings.ragEnabled}
                  onCheckedChange={(checked) => updateSettings('ragEnabled', checked)}
                />
              </div>

              {settings.ragEnabled && (
                <>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label>Top-K Results</Label>
                      <span className="text-sm text-muted-foreground">{settings.ragTopK}</span>
                    </div>
                    <Input
                      type="range"
                      min="1"
                      max="10"
                      step="1"
                      value={settings.ragTopK}
                      onChange={(e) => updateSettings('ragTopK', parseInt(e.target.value))}
                    />
                    <p className="text-xs text-muted-foreground">
                      Number of most relevant chunks to retrieve (1-10)
                    </p>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label>Minimum Similarity</Label>
                      <span className="text-sm text-muted-foreground">
                        {settings.ragMinSimilarity}
                      </span>
                    </div>
                    <Input
                      type="range"
                      min="0"
                      max="1"
                      step="0.05"
                      value={settings.ragMinSimilarity}
                      onChange={(e) =>
                        updateSettings('ragMinSimilarity', parseFloat(e.target.value))
                      }
                    />
                    <p className="text-xs text-muted-foreground">
                      Cosine similarity threshold (0-1)
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label>Context Window</Label>
                    <Input
                      type="number"
                      value={settings.ragContextWindow}
                      onChange={(e) =>
                        updateSettings('ragContextWindow', parseInt(e.target.value))
                      }
                      min="1"
                      max="10"
                    />
                    <p className="text-xs text-muted-foreground">
                      Number of recent messages to include (1-10)
                    </p>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          <Alert>
            <FileSearch className="h-4 w-4" />
            <AlertTitle>RAG Performance</AlertTitle>
            <AlertDescription className="text-xs">
              <div className="mt-2 space-y-1">
                <p>• OpenAI File Search: ~2.0s avg response, 95% accuracy</p>
                <p>• Gemini RAG: ~3.2s avg response, 88% accuracy, 70% cheaper</p>
                <p>• Higher Top-K = More context but slower responses</p>
                <p>• Higher Similarity = More precise but fewer results</p>
              </div>
            </AlertDescription>
          </Alert>
        </TabsContent>

        {/* Sync Settings */}
        <TabsContent value="sync" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Automatic Sync</CardTitle>
              <CardDescription>
                Automatically sync knowledge base when content changes
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Enable Auto-Sync</Label>
                  <p className="text-xs text-muted-foreground">
                    Sync knowledge base on schedule (cron job)
                  </p>
                </div>
                <Switch
                  checked={settings.autoSync}
                  onCheckedChange={(checked) => updateSettings('autoSync', checked)}
                />
              </div>

              {settings.autoSync && (
                <div className="space-y-2">
                  <Label>Sync Interval (minutes)</Label>
                  <Input
                    type="number"
                    value={settings.syncInterval}
                    onChange={(e) => updateSettings('syncInterval', parseInt(e.target.value))}
                    min="15"
                    max="1440"
                    step="15"
                  />
                  <p className="text-xs text-muted-foreground">
                    How often to sync (15 min - 24 hours)
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Content Change Detection</CardTitle>
              <CardDescription>Trigger sync when CMS content is updated</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Sync on Content Change</Label>
                  <p className="text-xs text-muted-foreground">
                    Auto-sync when services/products are modified
                  </p>
                </div>
                <Switch
                  checked={settings.syncOnContentChange}
                  onCheckedChange={(checked) => updateSettings('syncOnContentChange', checked)}
                />
              </div>

              {settings.syncOnContentChange && (
                <div className="space-y-2">
                  <Label>Debounce Delay (seconds)</Label>
                  <Input
                    type="number"
                    value={settings.syncDebounceDelay}
                    onChange={(e) =>
                      updateSettings('syncDebounceDelay', parseInt(e.target.value))
                    }
                    min="60"
                    max="600"
                    step="30"
                  />
                  <p className="text-xs text-muted-foreground">
                    Wait time before syncing (60s - 10min)
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Sync Best Practices</AlertTitle>
            <AlertDescription className="text-xs">
              <div className="mt-2 space-y-1">
                <p>• Manual sync recommended after bulk content updates</p>
                <p>• Debounce delay prevents excessive syncs during editing</p>
                <p>• Sync typically takes 5-10 seconds</p>
                <p>• Check sync history in AI Assistant module docs</p>
              </div>
            </AlertDescription>
          </Alert>
        </TabsContent>

        {/* Advanced Settings */}
        <TabsContent value="advanced" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>System Prompt</CardTitle>
              <CardDescription>
                Default instructions for AI assistant behavior
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Prompt Template</Label>
                <Textarea
                  value={settings.systemPrompt}
                  onChange={(e) => updateSettings('systemPrompt', e.target.value)}
                  rows={6}
                  className="font-mono text-sm"
                />
                <p className="text-xs text-muted-foreground">
                  This prompt is added to every chat conversation
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Caching</CardTitle>
              <CardDescription>Cache embeddings and responses for better performance</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Enable Caching</Label>
                  <p className="text-xs text-muted-foreground">
                    Cache query embeddings and similar responses
                  </p>
                </div>
                <Switch
                  checked={settings.enableCaching}
                  onCheckedChange={(checked) => updateSettings('enableCaching', checked)}
                />
              </div>

              {settings.enableCaching && (
                <div className="space-y-2">
                  <Label>Cache Expiry (hours)</Label>
                  <Input
                    type="number"
                    value={settings.cacheExpiry}
                    onChange={(e) => updateSettings('cacheExpiry', parseInt(e.target.value))}
                    min="1"
                    max="168"
                  />
                  <p className="text-xs text-muted-foreground">
                    How long to keep cached data (1h - 7 days)
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Logging</CardTitle>
              <CardDescription>Debug and monitor AI assistant operations</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Enable Logging</Label>
                  <p className="text-xs text-muted-foreground">
                    Log AI requests, responses, and errors
                  </p>
                </div>
                <Switch
                  checked={settings.enableLogging}
                  onCheckedChange={(checked) => updateSettings('enableLogging', checked)}
                />
              </div>

              {settings.enableLogging && (
                <div className="space-y-2">
                  <Label>Log Level</Label>
                  <Select
                    value={settings.logLevel}
                    onValueChange={(value) =>
                      updateSettings('logLevel', value as 'debug' | 'info' | 'warn' | 'error')
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="debug">Debug (Verbose)</SelectItem>
                      <SelectItem value="info">Info (Normal)</SelectItem>
                      <SelectItem value="warn">Warn (Important)</SelectItem>
                      <SelectItem value="error">Error (Critical Only)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5" />
            Quick Actions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <Button
              variant="outline"
              className="justify-start"
              onClick={() => (window.location.href = '/webapp/ai/provider-dashboard')}
            >
              <Activity className="mr-2 h-4 w-4" />
              Provider Health Dashboard
            </Button>
            <Button
              variant="outline"
              className="justify-start"
              onClick={() => (window.location.href = '/api/test-failover')}
            >
              <CheckCircle2 className="mr-2 h-4 w-4" />
              Test Failover
            </Button>
            <Button
              variant="outline"
              className="justify-start"
              onClick={() => (window.location.href = '/docs/DOCS_MODULE_AI_ASSISTANT.md')}
            >
              <FileSearch className="mr-2 h-4 w-4" />
              View Documentation
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

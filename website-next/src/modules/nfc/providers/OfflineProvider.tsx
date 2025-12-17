'use client'

import React, { useState, useEffect, createContext, useContext, useCallback } from 'react'
import { Wifi, WifiOff, CloudOff, Cloud, RefreshCw, AlertTriangle } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

export interface SyncQueueItem {
    id: string
    type: 'create' | 'update' | 'delete'
    collection: string
    data: any
    timestamp: string
    retryCount: number
    maxRetries: number
    status: 'pending' | 'syncing' | 'failed' | 'completed'
    error?: string
}

export interface OfflineData {
    [collection: string]: {
        [id: string]: {
            data: any
            lastModified: string
            isLocal: boolean
        }
    }
}

interface OfflineContextType {
    isOnline: boolean
    isOfflineMode: boolean
    syncQueue: SyncQueueItem[]
    offlineData: OfflineData
    setOfflineMode: (enabled: boolean) => void
    addToSyncQueue: (item: Omit<SyncQueueItem, 'id' | 'timestamp' | 'retryCount' | 'status' | 'maxRetries'>) => void
    syncData: () => Promise<void>
    getOfflineData: (collection: string, id?: string) => any
    setOfflineDataState: (collection: string, id: string, data: any) => void
    clearOfflineData: (collection?: string) => void
    syncStatus: 'idle' | 'syncing' | 'error'
    lastSyncTime: string | null
    pendingChanges: number
}

const OfflineContext = createContext<OfflineContextType | undefined>(undefined)

export const useOffline = () => {
    const context = useContext(OfflineContext)
    if (!context) {
        throw new Error('useOffline must be used within OfflineProvider')
    }
    return context
}

interface OfflineProviderProps {
    children: React.ReactNode
    syncInterval?: number // minutes
    maxRetries?: number
}

export const OfflineProvider: React.FC<OfflineProviderProps> = ({
    children,
    syncInterval = 5,
    maxRetries = 3
}) => {
    const [isOnline, setIsOnline] = useState(true)
    const [isOfflineMode, setIsOfflineMode] = useState(false)
    const [syncQueue, setSyncQueue] = useState<SyncQueueItem[]>([])
    const [offlineData, setOfflineData] = useState<OfflineData>({})
    const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'error'>('idle')
    const [lastSyncTime, setLastSyncTime] = useState<string | null>(null)
    const { toast } = useToast()

    // Initialize state from localStorage and listeners
    useEffect(() => {
        if (typeof window === 'undefined') return

        setIsOnline(navigator.onLine)

        const handleOnline = () => setIsOnline(true)
        const handleOffline = () => setIsOnline(false)

        window.addEventListener('online', handleOnline)
        window.addEventListener('offline', handleOffline)

        try {
            const storedOfflineData = localStorage.getItem('nfc_offline_data')
            if (storedOfflineData) setOfflineData(JSON.parse(storedOfflineData))

            const storedSyncQueue = localStorage.getItem('nfc_sync_queue')
            if (storedSyncQueue) setSyncQueue(JSON.parse(storedSyncQueue))

            const storedLastSync = localStorage.getItem('nfc_last_sync')
            if (storedLastSync) setLastSyncTime(storedLastSync)

            const storedOfflineMode = localStorage.getItem('nfc_offline_mode')
            if (storedOfflineMode === 'true') setIsOfflineMode(true)
        } catch (error) {
            console.error('Error loading offline data:', error)
        }

        return () => {
            window.removeEventListener('online', handleOnline)
            window.removeEventListener('offline', handleOffline)
        }
    }, [])

    // Persist state to localStorage
    useEffect(() => {
        if (typeof window === 'undefined') return
        localStorage.setItem('nfc_offline_data', JSON.stringify(offlineData))
        localStorage.setItem('nfc_sync_queue', JSON.stringify(syncQueue))
        if (lastSyncTime) localStorage.setItem('nfc_last_sync', lastSyncTime)
        localStorage.setItem('nfc_offline_mode', String(isOfflineMode))
    }, [offlineData, syncQueue, lastSyncTime, isOfflineMode])

    const addToSyncQueue = useCallback((item: Omit<SyncQueueItem, 'id' | 'timestamp' | 'retryCount' | 'status' | 'maxRetries'>) => {
        const newItem: SyncQueueItem = {
            ...item,
            id: crypto.randomUUID(),
            timestamp: new Date().toISOString(),
            retryCount: 0,
            maxRetries: maxRetries,
            status: 'pending'
        }
        setSyncQueue(prev => [...prev, newItem])
    }, [maxRetries])

    const syncData = useCallback(async () => {
        if (!isOnline && !isOfflineMode) return
        if (syncQueue.length === 0) return

        setSyncStatus('syncing')
        
        // Process queue
        // TODO: Implement actual API calls based on item.collection and item.type
        // For now, we'll just simulate success for demonstration
        
        const newQueue = [...syncQueue]
        let hasError = false

        for (let i = 0; i < newQueue.length; i++) {
            const item = newQueue[i]
            if (item.status === 'completed') continue

            try {
                // Simulate API call
                await new Promise(resolve => setTimeout(resolve, 500))
                
                // Mark as completed
                newQueue[i] = { ...item, status: 'completed' }
            } catch (error: any) {
                console.error('Sync error:', error)
                newQueue[i] = { 
                    ...item, 
                    status: 'failed', 
                    retryCount: item.retryCount + 1,
                    error: error.message 
                }
                hasError = true
            }
        }

        setSyncQueue(newQueue.filter(item => item.status !== 'completed'))
        setSyncStatus(hasError ? 'error' : 'idle')
        setLastSyncTime(new Date().toISOString())

        if (!hasError) {
            toast({
                title: "Sync Completed",
                description: "All offline changes have been synchronized.",
            })
        } else {
            toast({
                variant: "destructive",
                title: "Sync Failed",
                description: "Some changes could not be synchronized.",
            })
        }
    }, [isOnline, isOfflineMode, syncQueue, toast])

    // Auto-sync
    useEffect(() => {
        if (isOnline && !isOfflineMode && syncQueue.length > 0 && syncStatus === 'idle') {
            const timer = setTimeout(() => {
                syncData()
            }, 5000) // Debounce sync
            return () => clearTimeout(timer)
        }
    }, [isOnline, isOfflineMode, syncQueue, syncStatus, syncData])

    const getOfflineData = useCallback((collection: string, id?: string) => {
        if (id) {
            return offlineData[collection]?.[id]?.data || null
        }
        return Object.values(offlineData[collection] || {}).map(item => item.data)
    }, [offlineData])

    const setOfflineDataState = useCallback((collection: string, id: string, data: any) => {
        setOfflineData(prev => ({
            ...prev,
            [collection]: {
                ...(prev[collection] || {}),
                [id]: {
                    data,
                    lastModified: new Date().toISOString(),
                    isLocal: true
                }
            }
        }))
    }, [])

    const clearOfflineData = useCallback((collection?: string) => {
        if (collection) {
            setOfflineData(prev => {
                const newState = { ...prev }
                delete newState[collection]
                return newState
            })
        } else {
            setOfflineData({})
        }
    }, [])

    return (
        <OfflineContext.Provider value={{
            isOnline,
            isOfflineMode,
            syncQueue,
            offlineData,
            setOfflineMode: setIsOfflineMode,
            addToSyncQueue,
            syncData,
            getOfflineData,
            setOfflineDataState,
            clearOfflineData,
            syncStatus,
            lastSyncTime,
            pendingChanges: syncQueue.length
        }}>
            {children}
            {/* Offline Indicator */}
            {(!isOnline || isOfflineMode) && (
                <div className="fixed bottom-4 right-4 bg-yellow-500 text-white px-4 py-2 rounded-full shadow-lg flex items-center gap-2 z-50">
                    {isOfflineMode ? <CloudOff className="h-4 w-4" /> : <WifiOff className="h-4 w-4" />}
                    <span className="text-sm font-medium">
                        {isOfflineMode ? 'Offline Mode' : 'No Connection'}
                    </span>
                    {syncQueue.length > 0 && (
                        <span className="bg-white text-yellow-600 text-xs font-bold px-2 py-0.5 rounded-full">
                            {syncQueue.length}
                        </span>
                    )}
                </div>
            )}
        </OfflineContext.Provider>
    )
}


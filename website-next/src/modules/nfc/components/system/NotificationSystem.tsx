'use client'

import React, { useState, useEffect, createContext, useContext, useCallback } from 'react'
import { Bell, X, CheckCircle, AlertCircle, AlertTriangle, Info, CreditCard, Shield } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet'
import { Badge } from '@/components/ui/badge'

export type NotificationType = 'success' | 'error' | 'warning' | 'info'
export type NotificationCategory = 'nfc' | 'payment' | 'security' | 'system' | 'card' | 'general'

export interface NFCNotification {
    id: string
    type: NotificationType
    category: NotificationCategory
    title: string
    message: string
    timestamp: string
    read: boolean
    data?: any
}

interface NotificationContextType {
    notifications: NFCNotification[]
    addNotification: (notification: Omit<NFCNotification, 'id' | 'timestamp' | 'read'>) => string
    removeNotification: (id: string) => void
    markAsRead: (id: string) => void
    clearAll: () => void
    unreadCount: number
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined)

export const useNFCNotifications = () => {
    const context = useContext(NotificationContext)
    if (!context) {
        throw new Error('useNFCNotifications must be used within NotificationProvider')
    }
    return context
}

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [notifications, setNotifications] = useState<NFCNotification[]>([])
    const { toast } = useToast()

    useEffect(() => {
        const stored = localStorage.getItem('nfc_notifications')
        if (stored) {
            try {
                setNotifications(JSON.parse(stored))
            } catch (e) {
                console.error('Failed to parse notifications', e)
            }
        }
    }, [])

    useEffect(() => {
        localStorage.setItem('nfc_notifications', JSON.stringify(notifications))
    }, [notifications])

    const addNotification = useCallback((notification: Omit<NFCNotification, 'id' | 'timestamp' | 'read'>) => {
        const id = crypto.randomUUID()
        const newNotification: NFCNotification = {
            ...notification,
            id,
            timestamp: new Date().toISOString(),
            read: false
        }

        setNotifications(prev => [newNotification, ...prev].slice(0, 50))

        // Also show toast
        toast({
            variant: notification.type === 'error' ? 'destructive' : 'default',
            title: notification.title,
            description: notification.message,
        })

        return id
    }, [toast])

    const removeNotification = useCallback((id: string) => {
        setNotifications(prev => prev.filter(n => n.id !== id))
    }, [])

    const markAsRead = useCallback((id: string) => {
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n))
    }, [])

    const clearAll = useCallback(() => {
        setNotifications([])
    }, [])

    const unreadCount = notifications.filter(n => !n.read).length

    return (
        <NotificationContext.Provider value={{
            notifications,
            addNotification,
            removeNotification,
            markAsRead,
            clearAll,
            unreadCount
        }}>
            {children}
            <NotificationCenter />
        </NotificationContext.Provider>
    )
}

function NotificationCenter() {
    const { notifications, markAsRead, clearAll, unreadCount, removeNotification } = useNFCNotifications()
    const [isOpen, setIsOpen] = useState(false)

    const getIcon = (type: NotificationType) => {
        switch (type) {
            case 'success': return <CheckCircle className="h-4 w-4 text-green-500" />
            case 'error': return <AlertCircle className="h-4 w-4 text-red-500" />
            case 'warning': return <AlertTriangle className="h-4 w-4 text-yellow-500" />
            default: return <Info className="h-4 w-4 text-blue-500" />
        }
    }

    return (
        <div className="fixed bottom-4 left-4 z-50">
            <Sheet open={isOpen} onOpenChange={setIsOpen}>
                <SheetTrigger asChild>
                    <Button variant="outline" size="icon" className="relative rounded-full h-12 w-12 shadow-lg bg-background">
                        <Bell className="h-5 w-5" />
                        {unreadCount > 0 && (
                            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold px-1.5 py-0.5 rounded-full min-w-[18px] h-[18px] flex items-center justify-center">
                                {unreadCount}
                            </span>
                        )}
                    </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-[400px] sm:w-[540px]">
                    <SheetHeader className="mb-4">
                        <SheetTitle className="flex justify-between items-center">
                            <span>Notifications</span>
                            {notifications.length > 0 && (
                                <Button variant="ghost" size="sm" onClick={clearAll}>
                                    Clear All
                                </Button>
                            )}
                        </SheetTitle>
                    </SheetHeader>
                    <ScrollArea className="h-[calc(100vh-100px)] pr-4">
                        <div className="space-y-4">
                            {notifications.length === 0 ? (
                                <div className="text-center text-muted-foreground py-8">
                                    No notifications
                                </div>
                            ) : (
                                notifications.map(notification => (
                                    <div 
                                        key={notification.id} 
                                        className={`relative p-4 rounded-lg border ${notification.read ? 'bg-background' : 'bg-muted/50'}`}
                                        onClick={() => markAsRead(notification.id)}
                                    >
                                        <div className="flex gap-3">
                                            <div className="mt-1">
                                                {getIcon(notification.type)}
                                            </div>
                                            <div className="flex-1 space-y-1">
                                                <div className="flex justify-between items-start">
                                                    <h4 className={`text-sm font-medium ${!notification.read && 'font-bold'}`}>
                                                        {notification.title}
                                                    </h4>
                                                    <span className="text-xs text-muted-foreground whitespace-nowrap ml-2">
                                                        {new Date(notification.timestamp).toLocaleTimeString()}
                                                    </span>
                                                </div>
                                                <p className="text-sm text-muted-foreground">
                                                    {notification.message}
                                                </p>
                                                <div className="flex gap-2 mt-2">
                                                    <Badge variant="outline" className="text-[10px] px-1 py-0 h-5">
                                                        {notification.category}
                                                    </Badge>
                                                </div>
                                            </div>
                                            <Button 
                                                variant="ghost" 
                                                size="icon" 
                                                className="h-6 w-6 -mt-1 -mr-2 text-muted-foreground hover:text-foreground"
                                                onClick={(e) => {
                                                    e.stopPropagation()
                                                    removeNotification(notification.id)
                                                }}
                                            >
                                                <X className="h-3 w-3" />
                                            </Button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </ScrollArea>
                </SheetContent>
            </Sheet>
        </div>
    )
}


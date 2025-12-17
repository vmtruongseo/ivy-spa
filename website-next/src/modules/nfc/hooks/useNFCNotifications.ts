import { useState, useEffect, useCallback } from 'react'
import { toast } from 'sonner'

export interface NFCNotification {
    id: string
    title: string
    message: string
    type: 'info' | 'success' | 'warning' | 'error'
    timestamp: number
    read: boolean
}

export function useNFCNotifications() {
    const [notifications, setNotifications] = useState<NFCNotification[]>([])
    const [unreadCount, setUnreadCount] = useState(0)

    useEffect(() => {
        // Load from local storage on mount
        const stored = localStorage.getItem('nfc_notifications')
        if (stored) {
            try {
                const parsed = JSON.parse(stored)
                setNotifications(parsed)
                setUnreadCount(parsed.filter((n: NFCNotification) => !n.read).length)
            } catch (e) {
                console.error('Failed to parse notifications', e)
            }
        }
    }, [])

    useEffect(() => {
        // Persist to local storage
        localStorage.setItem('nfc_notifications', JSON.stringify(notifications))
        setUnreadCount(notifications.filter(n => !n.read).length)
    }, [notifications])

    const addNotification = useCallback((notification: Omit<NFCNotification, 'id' | 'timestamp' | 'read'>) => {
        const newNotification: NFCNotification = {
            ...notification,
            id: crypto.randomUUID(),
            timestamp: Date.now(),
            read: false
        }

        setNotifications(prev => [newNotification, ...prev])
        
        // Also show toast
        switch (notification.type) {
            case 'success':
                toast.success(notification.title, { description: notification.message })
                break
            case 'error':
                toast.error(notification.title, { description: notification.message })
                break
            case 'warning':
                toast.warning(notification.title, { description: notification.message })
                break
            default:
                toast.info(notification.title, { description: notification.message })
        }
    }, [])

    const markAsRead = useCallback((id: string) => {
        setNotifications(prev => prev.map(n => 
            n.id === id ? { ...n, read: true } : n
        ))
    }, [])

    const markAllAsRead = useCallback(() => {
        setNotifications(prev => prev.map(n => ({ ...n, read: true })))
    }, [])

    const clearAll = useCallback(() => {
        setNotifications([])
    }, [])

    return {
        notifications,
        unreadCount,
        addNotification,
        markAsRead,
        markAllAsRead,
        clearAll
    }
}


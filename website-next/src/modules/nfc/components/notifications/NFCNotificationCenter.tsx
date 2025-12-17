'use client'

import React from 'react'
import { Bell, Check, Trash2, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Badge } from '@/components/ui/badge'
import { useNFCNotifications, NFCNotification } from '../../hooks/useNFCNotifications'
import { formatDistanceToNow } from 'date-fns'
import { cn } from '@/lib/utils'

export function NFCNotificationCenter() {
    const { 
        notifications, 
        unreadCount, 
        markAsRead, 
        markAllAsRead, 
        clearAll 
    } = useNFCNotifications()

    return (
        <Popover>
            <PopoverTrigger asChild>
                <Button variant="ghost" size="icon" className="relative">
                    <Bell className="h-5 w-5" />
                    {unreadCount > 0 && (
                        <Badge 
                            variant="destructive" 
                            className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-[10px]"
                        >
                            {unreadCount > 9 ? '9+' : unreadCount}
                        </Badge>
                    )}
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80 p-0" align="end">
                <div className="flex items-center justify-between p-4 border-b">
                    <h4 className="font-semibold">Notifications</h4>
                    <div className="flex gap-1">
                        <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8" 
                            title="Mark all as read"
                            onClick={markAllAsRead}
                            disabled={unreadCount === 0}
                        >
                            <Check className="h-4 w-4" />
                        </Button>
                        <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 text-destructive" 
                            title="Clear all"
                            onClick={clearAll}
                            disabled={notifications.length === 0}
                        >
                            <Trash2 className="h-4 w-4" />
                        </Button>
                    </div>
                </div>
                <ScrollArea className="h-[300px]">
                    {notifications.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full p-8 text-center text-muted-foreground">
                            <Bell className="h-8 w-8 mb-2 opacity-20" />
                            <p className="text-sm">No notifications</p>
                        </div>
                    ) : (
                        <div className="divide-y">
                            {notifications.map((notification) => (
                                <NotificationItem 
                                    key={notification.id} 
                                    notification={notification} 
                                    onRead={() => markAsRead(notification.id)}
                                />
                            ))}
                        </div>
                    )}
                </ScrollArea>
            </PopoverContent>
        </Popover>
    )
}

function NotificationItem({ 
    notification, 
    onRead 
}: { 
    notification: NFCNotification
    onRead: () => void 
}) {
    return (
        <div 
            className={cn(
                "p-4 hover:bg-muted/50 transition-colors relative group",
                !notification.read && "bg-muted/20"
            )}
        >
            <div className="flex gap-3">
                <div className={cn(
                    "mt-1 h-2 w-2 rounded-full shrink-0",
                    notification.type === 'success' && "bg-green-500",
                    notification.type === 'error' && "bg-red-500",
                    notification.type === 'warning' && "bg-yellow-500",
                    notification.type === 'info' && "bg-blue-500",
                )} />
                <div className="flex-1 space-y-1">
                    <p className={cn("text-sm font-medium leading-none", !notification.read && "font-semibold")}>
                        {notification.title}
                    </p>
                    <p className="text-xs text-muted-foreground">
                        {notification.message}
                    </p>
                    <p className="text-[10px] text-muted-foreground pt-1">
                        {formatDistanceToNow(notification.timestamp, { addSuffix: true })}
                    </p>
                </div>
                {!notification.read && (
                    <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity absolute right-2 top-2"
                        onClick={(e) => {
                            e.stopPropagation()
                            onRead()
                        }}
                    >
                        <X className="h-3 w-3" />
                    </Button>
                )}
            </div>
        </div>
    )
}


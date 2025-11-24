'use client';

import { useEffect, useState, useRef } from 'react';
import { Bell, X, Loader2, CheckCheck, Settings } from 'lucide-react';
import { toast } from 'sonner';
import Link from 'next/link';

interface Notification {
  id: string;
  title: string;
  body: string;
  type: 'system' | 'marketing' | 'transactional';
  sentAt: string;
  read?: boolean; // Local state only for now
}

const urlBase64ToUint8Array = (base64String: string) => {
  const padding = '='.repeat((4 - base64String.length % 4) % 4);
  const base64 = (base64String + padding)
    .replace(/\-/g, '+')
    .replace(/_/g, '/');

  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);

  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
};

export default function PushNotificationManager() {
  const [isSupported, setIsSupported] = useState(false);
  const [subscription, setSubscription] = useState<PushSubscription | null>(null);
  const [showInbox, setShowInbox] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);
  const inboxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if ('serviceWorker' in navigator && 'PushManager' in window) {
      setIsSupported(true);
      registerServiceWorker();
    }

    // Close inbox when clicking outside
    const handleClickOutside = (event: MouseEvent) => {
      if (inboxRef.current && !inboxRef.current.contains(event.target as Node)) {
        setShowInbox(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  useEffect(() => {
    // Check for notification click tracking
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      const notificationId = urlParams.get('notification_id');

      if (notificationId) {
        // Track click
        fetch('/api/notifications/track', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ notificationId }),
        }).catch(err => console.error('Failed to track notification click', err));

        // Optional: Remove param from URL to clean up
        const newUrl = window.location.href.replace(/[?&]notification_id=[^&]+/, '');
        window.history.replaceState({}, '', newUrl);
      }
    }
  }, []);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/notifications');
      if (res.ok) {
        const data = await res.json();
        setNotifications(data.notifications);
      }
    } catch (error) {
      console.error('Failed to fetch notifications', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleInbox = () => {
    if (!showInbox) {
      fetchNotifications();
    }
    setShowInbox(!showInbox);
  };

  const registerServiceWorker = async () => {
    try {
      const registration = await navigator.serviceWorker.register('/sw.js', {
        scope: '/',
        updateViaCache: 'none',
      });
      console.log('Service Worker registered:', registration);

      const sub = await registration.pushManager.getSubscription();
      setSubscription(sub);
    } catch (error) {
      console.error('Service Worker registration failed:', error);
    }
  };

  const subscribeToPush = async () => {
    try {
      const registration = await navigator.serviceWorker.ready;
      const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;

      if (!vapidPublicKey) {
        console.error('VAPID public key not found');
        return;
      }

      const sub = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(vapidPublicKey),
      });

      setSubscription(sub);

      // Send subscription to backend
      await fetch('/api/push/subscribe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          subscription: sub,
          userAgent: navigator.userAgent,
          platform: navigator.platform,
        }),
      });

      console.log('Subscribed to push notifications');
      toast.success('Notifications enabled!');
    } catch (error) {
      console.error('Failed to subscribe to push:', error);
      toast.error('Failed to enable notifications');
    }
  };

  const handleBellClick = () => {
    if (!subscription) {
      subscribeToPush();
    } else {
      toggleInbox();
    }
  };

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    toast.success('All notifications marked as read');
  };

  const handleNotificationClick = (notif: Notification) => {
    // In future: Navigate to specific link based on notification data
    setNotifications(prev => prev.map(n => n.id === notif.id ? { ...n, read: true } : n));
    // toast.info(`Clicked: ${notif.title}`);
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="fixed bottom-4 right-4 z-50" ref={inboxRef}>
      {showInbox && (
        <div className="absolute bottom-16 right-0 w-96 bg-white rounded-xl shadow-2xl border border-gray-200 overflow-hidden flex flex-col max-h-[600px] animate-in slide-in-from-bottom-5 duration-200">
          <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-white sticky top-0 z-10">
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-gray-900 text-lg">Inbox</h3>
              {unreadCount > 0 && (
                <span className="bg-ivy-primary text-white text-xs px-2 py-0.5 rounded-full font-medium">
                  {unreadCount} new
                </span>
              )}
            </div>
            <div className="flex items-center gap-1">
              <button 
                onClick={markAllAsRead}
                className="p-2 text-gray-400 hover:text-ivy-primary hover:bg-gray-50 rounded-full transition-colors"
                title="Mark all as read"
              >
                <CheckCheck className="w-4 h-4" />
              </button>
              <button 
                onClick={() => setShowInbox(false)} 
                className="p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-50 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
          
          <div className="overflow-y-auto flex-1 bg-gray-50/50">
            {loading ? (
              <div className="flex flex-col justify-center items-center p-12 text-gray-400 gap-3">
                <Loader2 className="w-8 h-8 animate-spin text-ivy-primary" />
                <span className="text-sm">Loading updates...</span>
              </div>
            ) : notifications.length === 0 ? (
              <div className="flex flex-col justify-center items-center p-12 text-center text-gray-500 gap-4">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
                  <Bell className="w-8 h-8 text-gray-300" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">No notifications</p>
                  <p className="text-sm mt-1">You're all caught up!</p>
                </div>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {notifications.map((notif) => (
                  <div 
                    key={notif.id} 
                    onClick={() => handleNotificationClick(notif)}
                    className={`p-4 hover:bg-white transition-colors cursor-pointer group relative ${
                      !notif.read ? 'bg-blue-50/30' : ''
                    }`}
                  >
                    {!notif.read && (
                      <div className="absolute left-0 top-4 w-1 h-8 bg-ivy-primary rounded-r-full" />
                    )}
                    <div className="flex justify-between items-start mb-2">
                      <span className={`text-[10px] uppercase tracking-wider font-bold px-2 py-1 rounded-md ${
                        notif.type === 'transactional' ? 'bg-blue-100 text-blue-700' :
                        notif.type === 'marketing' ? 'bg-purple-100 text-purple-700' :
                        'bg-gray-200 text-gray-700'
                      }`}>
                        {notif.type}
                      </span>
                      <span className="text-xs text-gray-400 whitespace-nowrap ml-2">
                        {new Date(notif.sentAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                      </span>
                    </div>
                    <h4 className={`text-sm mb-1 ${!notif.read ? 'font-bold text-gray-900' : 'font-medium text-gray-700'}`}>
                      {notif.title}
                    </h4>
                    <p className={`text-sm line-clamp-2 ${!notif.read ? 'text-gray-800' : 'text-gray-500'}`}>
                      {notif.body}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="p-3 border-t border-gray-100 bg-white flex justify-between items-center">
             <Link href="/account/notifications" className="text-xs font-medium text-ivy-primary hover:underline">
               View All History
             </Link>
             <button className="text-gray-400 hover:text-gray-600">
               <Settings className="w-4 h-4" />
             </button>
          </div>
        </div>
      )}

      <button
        onClick={handleBellClick}
        className="bg-white text-ivy-primary p-3 rounded-full shadow-lg hover:bg-gray-50 transition-all hover:scale-105 active:scale-95 relative border border-gray-200 group"
        aria-label="Notifications"
      >
        <Bell className={`w-6 h-6 ${unreadCount > 0 ? 'animate-swing' : ''}`} />
        {!subscription ? (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold w-5 h-5 flex items-center justify-center rounded-full animate-pulse shadow-sm border-2 border-white">
            !
          </span>
        ) : (
          <span className={`absolute -top-1 -right-1 text-white text-xs font-bold w-5 h-5 flex items-center justify-center rounded-full shadow-sm border-2 border-white transition-all ${
            unreadCount > 0 ? 'bg-ivy-primary scale-100' : 'bg-gray-300 scale-0'
          }`}>
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>
    </div>
  );
}

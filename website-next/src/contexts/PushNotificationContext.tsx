'use client';

import React, { createContext, useContext, useEffect, useState, useRef, ReactNode } from 'react';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';

interface Notification {
  id: string;
  title: string;
  body: string;
  type: 'system' | 'marketing' | 'transactional';
  sentAt: string;
  read?: boolean;
  url?: string;
  context?: any;
}

interface PushNotificationContextType {
  isSupported: boolean;
  subscription: PushSubscription | null;
  notifications: Notification[];
  unreadCount: number;
  loading: boolean;
  showInbox: boolean;
  setShowInbox: (show: boolean) => void;
  toggleInbox: () => void;
  subscribeToPush: () => Promise<void>;
  markAllAsRead: () => void;
  handleNotificationClick: (notif: Notification) => void;
  fetchNotifications: () => Promise<void>;
  soundSettings: {
    enabled: boolean;
    file: string;
  };
  updateSoundSettings: (settings: { enabled: boolean; file: string }) => void;
  playTestSound: (file: string) => void;
}

const PushNotificationContext = createContext<PushNotificationContextType | undefined>(undefined);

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

export function PushNotificationProvider({ children }: { children: ReactNode }) {
  const [isSupported, setIsSupported] = useState(false);
  const [subscription, setSubscription] = useState<PushSubscription | null>(null);
  const [showInbox, setShowInbox] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);
  const [soundSettings, setSoundSettings] = useState({ enabled: true, file: 'notification.mp3' });
  const notificationsRef = useRef<Notification[]>([]);
  const isInitializedRef = useRef(false);
  const router = useRouter();

  useEffect(() => {
    // Load sound settings
    const savedSettings = localStorage.getItem('notification_sound_settings');
    if (savedSettings) {
      try {
        setSoundSettings(JSON.parse(savedSettings));
      } catch (e) {
        console.error('Failed to parse sound settings', e);
      }
    }
  }, []);

  const updateSoundSettings = (settings: { enabled: boolean; file: string }) => {
    setSoundSettings(settings);
    localStorage.setItem('notification_sound_settings', JSON.stringify(settings));
  };

  useEffect(() => {
    notificationsRef.current = notifications;
  }, [notifications]);

  useEffect(() => {
    if ('serviceWorker' in navigator && 'PushManager' in window) {
      setIsSupported(true);
      registerServiceWorker();
    }

    // Initial fetch
    fetchNotifications();

    // Polling every 5 minutes (reduced from 30s to prevent server overload)
    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') {
        fetchNotifications(true);
      }
    }, 300000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      const notificationId = urlParams.get('notification_id');

      if (notificationId) {
        fetch('/api/notifications/track', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ notificationId }),
        }).catch(err => console.error('Failed to track notification click', err));

        const newUrl = window.location.href.replace(/[?&]notification_id=[^&]+/, '');
        window.history.replaceState({}, '', newUrl);
      }
    }
  }, []);

  const registerServiceWorker = async () => {
    try {
      const registration = await navigator.serviceWorker.register('/sw.js', {
        scope: '/',
        updateViaCache: 'none',
      });
      const sub = await registration.pushManager.getSubscription();
      setSubscription(sub);
    } catch (error) {
      console.error('Service Worker registration failed:', error);
      // Check if error is related to SSL/Security
      if (window.location.protocol === 'https:' && (error as Error).message?.includes('SSL')) {
        toast.error('Service Worker failed: SSL Certificate not trusted. Please use "Insecure origins treated as secure" flag in chrome://flags');
      }
    }
  };

  const playNotificationSound = (file?: string) => {
    try {
      if (!soundSettings.enabled && !file) return;

      const soundFile = file || soundSettings.file;
      const audio = new Audio(`/assets/sounds/${soundFile}`);
      audio.play().catch(e => console.log('Audio play failed', e));
    } catch (e) {
      console.error('Error playing sound', e);
    }
  };

  const playTestSound = (file: string) => {
    playNotificationSound(file);
  };

  const fetchNotifications = React.useCallback(async (isAuto = false) => {
    if (!isAuto) setLoading(true);
    try {
      const res = await fetch('/api/notifications');
      if (res.ok) {
        const data = await res.json();
        const newNotifs = data.notifications || [];

        if (isInitializedRef.current && isAuto) {
          const oldIds = new Set(notificationsRef.current.map(n => n.id));
          const brandNew = newNotifs.filter((n: Notification) => !oldIds.has(n.id));

          if (brandNew.length > 0) {
            playNotificationSound();
            brandNew.forEach((n: Notification) => {
              toast.info(n.title, { description: n.body });
            });
          }
        }

        setNotifications(newNotifs);
        if (!isInitializedRef.current) isInitializedRef.current = true;
      }
    } catch (error) {
      console.error('Failed to fetch notifications', error);
    } finally {
      if (!isAuto) setLoading(false);
    }
  }, []);

  const toggleInbox = () => {
    if (!showInbox) {
      fetchNotifications();
    }
    setShowInbox(!showInbox);
  };

  const subscribeToPush = async () => {
    try {
      if (!('serviceWorker' in navigator)) {
        console.error('Service Worker not supported');
        return;
      }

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

      await fetch('/api/push/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subscription: sub,
          userAgent: navigator.userAgent,
          platform: navigator.platform,
        }),
      });

      toast.success('Notifications enabled!');
    } catch (error) {
      console.error('Failed to subscribe to push:', error);
      toast.error('Failed to enable notifications');
    }
  };

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    toast.success('All notifications marked as read');
  };

  const handleNotificationClick = (notif: Notification) => {
    setNotifications(prev => prev.map(n => n.id === notif.id ? { ...n, read: true } : n));

    if (notif.url) {
      setShowInbox(false);
      router.push(notif.url);
    }
  };

  const unreadCount = Array.isArray(notifications) ? notifications.filter(n => !n.read).length : 0;

  return (
    <PushNotificationContext.Provider value={{
      isSupported,
      subscription,
      notifications,
      unreadCount,
      loading,
      showInbox,
      setShowInbox,
      toggleInbox,
      subscribeToPush,
      markAllAsRead,
      handleNotificationClick,
      fetchNotifications,
      soundSettings,
      updateSoundSettings,
      playTestSound
    }}>
      {children}
    </PushNotificationContext.Provider>
  );
}

export function usePushNotification() {
  const context = useContext(PushNotificationContext);
  if (context === undefined) {
    throw new Error('usePushNotification must be used within a PushNotificationProvider');
  }
  return context;
}

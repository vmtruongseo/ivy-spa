# IVY Beauty & Spa - WebApp PWA Architecture

**Date:** November 24, 2025 (Updated)
**Purpose:** Progressive Web App architecture for management system (POS & Staff Dashboard)
**Tech Stack:** Next.js 15 (App Router) + Payload CMS + MongoDB + Tailwind CSS
**Status:** Implementation Phase

---

## 📋 PWA OVERVIEW

**Context:**
The PWA implementation is integrated directly into the `website-next` Modular Monolith. It primarily serves the **Staff** and **POS** modules to ensure business continuity during internet outages.

**Core Goals:**
1.  **Offline POS:** Allow creating orders and checking in customers without internet.
2.  **Performance:** Instant loading for Staff Dashboard.
3.  **Device Agnostic:** Installable on iPad (Reception), Mobile (Therapists), and Desktop (Admin).
4.  **Sync:** Automatic background synchronization when connection is restored.

---

## 🏗️ ARCHITECTURE OVERVIEW (Next.js Modular Monolith)

```
┌─────────────────────────────────────────────────────────────┐
│                      USER DEVICES                            │
│  iPad (POS)    Mobile (Staff)    Desktop (Admin)            │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                    NEXT.JS PWA LAYER                         │
│  ┌───────────────────────────────────────────────────────┐  │
│  │              SERVICE WORKER (next-pwa)                 │  │
│  │  • Asset Caching (JS, CSS, Images)                    │  │
│  │  • API Response Caching (Stale-while-revalidate)      │  │
│  │  • Offline Fallback Pages                             │  │
│  └───────────────────────────────────────────────────────┘  │
│                         │                                    │
│  ┌──────────────────────┼──────────────────────────────┐   │
│  │                      ▼                               │   │
│  │  ┌─────────────────────────────────────────────┐    │   │
│  │  │         CLIENT COMPONENTS (React)           │    │   │
│  │  │  • POS Interface                            │    │   │
│  │  │  • SWR / TanStack Query (Data Fetching)     │    │   │
│  │  │  • IDB (IndexedDB Wrapper)                  │    │   │
│  │  └─────────────────────────────────────────────┘    │   │
│  │                      │                               │   │
│  │                      ▼                               │   │
│  │  ┌─────────────────────────────────────────────┐    │   │
│  │  │         OFFLINE STORAGE (IndexedDB)         │    │   │
│  │  │  • Products (Catalog Cache)                 │    │   │
│  │  │  • Pending Orders (Sync Queue)              │    │   │
│  │  │  • Customers (Lite Cache)                   │    │   │
│  │  └─────────────────────────────────────────────┘    │   │
│  └──────────────────────────────────────────────────────┘   │
└────────────────────────┬────────────────────────────────────┘
                         │ (Online Only)
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                   SERVER SIDE (Payload CMS)                  │
│  • Next.js Server Actions / API Routes                       │
│  • Payload Local API (Direct DB Access)                      │
│  • MongoDB (Atlas)                                           │
└─────────────────────────────────────────────────────────────┘
```

---

## 📱 APP MANIFEST

**File:** `public/manifest.json`

```json
{
    "name": "IVY Beauty & Spa Management",
    "short_name": "IVY Spa",
    "description": "Spa management system for staff and admins",
    "start_url": "/",
    "display": "standalone",
    "background_color": "#FFFAFB",
    "theme_color": "#0ABAB5",
    "orientation": "portrait-primary",
    "icons": [
        {
            "src": "/icons/icon-72x72.png",
            "sizes": "72x72",
            "type": "image/png"
        },
        {
            "src": "/icons/icon-96x96.png",
            "sizes": "96x96",
            "type": "image/png"
        },
        {
            "src": "/icons/icon-128x128.png",
            "sizes": "128x128",
            "type": "image/png"
        },
        {
            "src": "/icons/icon-144x144.png",
            "sizes": "144x144",
            "type": "image/png"
        },
        {
            "src": "/icons/icon-152x152.png",
            "sizes": "152x152",
            "type": "image/png"
        },
        {
            "src": "/icons/icon-192x192.png",
            "sizes": "192x192",
            "type": "image/png",
            "purpose": "any maskable"
        },
        {
            "src": "/icons/icon-384x384.png",
            "sizes": "384x384",
            "type": "image/png"
        },
        {
            "src": "/icons/icon-512x512.png",
            "sizes": "512x512",
            "type": "image/png"
        }
    ],
    "categories": ["business", "productivity"],
    "screenshots": [
        {
            "src": "/screenshots/dashboard.png",
            "sizes": "540x720",
            "type": "image/png"
        },
        {
            "src": "/screenshots/bookings.png",
            "sizes": "540x720",
            "type": "image/png"
        }
    ]
}
```

**Key Properties:**
- `display: "standalone"`: Hides browser UI (looks like native app)
- `start_url: "/"`: URL to load when app launches
- `theme_color`: Tiffany Blue (#0ABAB5) for status bar on Android
- `icons`: Multiple sizes for all devices (minimum 192x192 and 512x512 required)
- `screenshots`: For install prompt on desktop

**HTML Integration:**
```html
<link rel="manifest" href="/manifest.json">
<meta name="theme-color" content="#0ABAB5">
<link rel="apple-touch-icon" href="/icons/icon-192x192.png">
```

---

## ⚙️ SERVICE WORKER STRATEGY (Official Next.js Guide)

**Reference:** [Next.js PWA Guide](https://nextjs.org/docs/app/guides/progressive-web-apps)

### 1. Web App Manifest (Native)
Instead of a static `public/manifest.json`, we use the Next.js Metadata API.

**File:** `app/manifest.ts`

```typescript
import { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'IVY Beauty & Spa',
    short_name: 'IVY Spa',
    description: 'Spa management system',
    start_url: '/',
    display: 'standalone',
    background_color: '#FFFAFB',
    theme_color: '#0ABAB5',
    icons: [
      {
        src: '/icons/icon-192x192.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/icons/icon-512x512.png',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
  }
}
```

### 2. Service Worker (Manual Implementation)
We implement a manual `public/sw.js` to handle Push Notifications and basic caching, as recommended by the official guide for maximum control and reliability.

**File:** `public/sw.js`

```javascript
self.addEventListener('push', function (event) {
  if (event.data) {
    const data = event.data.json()
    const options = {
      body: data.body,
      icon: data.icon || '/icons/icon-192x192.png',
      badge: '/icons/badge-72x72.png',
      vibrate: [100, 50, 100],
      data: {
        dateOfArrival: Date.now(),
        primaryKey: '2',
        url: data.url || '/'
      },
    }
    event.waitUntil(self.registration.showNotification(data.title, options))
  }
})

self.addEventListener('notificationclick', function (event) {
  event.notification.close()
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (clientList) {
      if (clientList.length > 0) {
        let client = clientList[0]
        for (let i = 0; i < clientList.length; i++) {
          if (clientList[i].focused) {
            client = clientList[i]
          }
        }
        return client.focus()
      }
      return clients.openWindow(event.notification.data.url)
    })
  )
})
```

### 3. Service Worker Registration
Register the service worker in a client component (e.g., `app/PWAInit.tsx`).

```tsx
'use client'
import { useEffect } from 'react'

export function PWAInit() {
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('/sw.js')
        .then((registration) => console.log('Scope: ', registration.scope))
        .catch((err) => console.error('SW Registration Failed: ', err))
    }
  }, [])
  return null
}
```

### 4. Offline Support (Serwist)
For advanced offline caching (Stale-While-Revalidate), the official docs mention **Serwist**.
*Note: Requires Webpack configuration.*

**File:** `next.config.ts` (if using Serwist)

```typescript
const withSerwist = require("@serwist/next").default({
  swSrc: "app/sw.ts",
  swDest: "public/sw.js",
});

export default withSerwist(nextConfig);
```

---

## 🔔 PUSH NOTIFICATIONS (Advanced Modular System)

**Strategy:** [Detailed Analysis](/Project_Plan/analysis/PWA-PUSH-NOTIFICATION-STRATEGY.md)

We are implementing a **Modular Notification System** that supports multiple channels (Email, Push, In-App) and granular targeting.

### 1. Architecture

```
[Trigger Event] -> [Notification Service] -> [Channel Dispatcher] -> [User Device]
(e.g., Booking)    (Payload CMS)             (Web Push / Email)      (Browser SW)
```

### 2. Data Model (Payload CMS)

*   **PushSubscriptions:** Stores VAPID tokens linked to Users.
*   **Notifications:** Stores history of sent messages (Title, Body, Target, Status).

### 3. Server-Side: Sending Logic

**File:** `src/modules/core/tasks/sendPushNotification.ts`

```typescript
import webpush from 'web-push';

export const sendPushNotification = async (subscription, payload) => {
  webpush.setVapidDetails(
    'mailto:admin@ivybeautyandspa.ca',
    process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!,
    process.env.VAPID_PRIVATE_KEY!
  );

  try {
    await webpush.sendNotification(subscription, JSON.stringify(payload));
  } catch (error) {
    console.error('Push failed:', error);
  }
};
```

### 4. Targeting Capabilities

*   **Broadcast:** Send to all subscribed users.
*   **Role-Based:** Send to all 'staff' or 'admin'.
*   **Group-Based:** Send to 'VIP Customers'.
*   **Individual:** Send to specific `userId`.

---

## 🚀 ADVANCED PWA FEATURES

To enhance the "App-like" feel, we implement:

### 1. App Shortcuts (Quick Actions)
Long-press app icon to access quick links.
**File:** `app/manifest.ts`
```typescript
shortcuts: [
  {
    name: "New Booking",
    short_name: "Booking",
    description: "Create a new appointment",
    url: "/bookings/new",
    icons: [{ src: "/icons/shortcut-booking.png", sizes: "192x192" }]
  },
  {
    name: "Check-in",
    short_name: "Check-in",
    description: "POS Check-in",
    url: "/pos",
    icons: [{ src: "/icons/shortcut-pos.png", sizes: "192x192" }]
  }
]
```

### 2. App Badging
Show unread count on app icon.
```javascript
// In Service Worker or Client Component
if ('setAppBadge' in navigator) {
    navigator.setAppBadge(unreadCount);
}
```

### 3. Custom Install Prompt
Suppress default browser prompt and show custom UI.
```javascript
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  setInstallPrompt(e); // Save event to trigger later via UI button
});
```

### Client-Side: Subscription Hook

**File:** `src/hooks/usePushNotifications.ts`

```typescript
export function usePushNotifications() {
  const subscribe = async () => {
    const registration = await navigator.serviceWorker.ready;
    const sub = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!)
    });
    
    // Save subscription to User profile in Payload
    await saveSubscriptionToUser(sub);
  };

  return { subscribe };
}
```

### Notification Use Cases

**1. New Booking Alert (Receptionist/Manager)**
```javascript
{
    "title": "New Booking",
    "body": "Trần Thị B booked Facial Treatment at 14:00 on Nov 20",
    "data": { "booking_id": "uuid", "url": "/bookings/uuid" }
}
```

**2. Booking Reminder (Therapist)**
```javascript
{
    "title": "Upcoming Appointment",
    "body": "Your next appointment with Nguyễn Văn C starts in 15 minutes",
    "data": { "booking_id": "uuid", "url": "/schedule" }
}
```

**3. Low Stock Alert (Manager)**
```javascript
{
    "title": "Low Stock Alert",
    "body": "Vitamin C Serum is running low (5 units remaining)",
    "data": { "product_id": "uuid", "url": "/inventory" }
}
```

---

## 💾 OFFLINE DATA MANAGEMENT

### Strategy: Hybrid Cache

We use a two-tier caching strategy:
1.  **SWR / React Query Cache:** In-memory cache for fast UI switching.
2.  **IndexedDB (idb):** Persistent storage for "Offline Mode" (POS Catalog, Pending Orders).

### IndexedDB Schema (POS)

**Database:** `ivy-pos-db`
**Version:** 1

```javascript
import { openDB } from 'idb';

export const initDB = async () => {
  return openDB('ivy-pos-db', 1, {
    upgrade(db) {
      // Store for Products (Read-heavy)
      if (!db.objectStoreNames.contains('products')) {
        const store = db.createObjectStore('products', { keyPath: 'id' });
        store.createIndex('category', 'category');
      }
      
      // Store for Pending Orders (Write-heavy)
      if (!db.objectStoreNames.contains('pending_orders')) {
        db.createObjectStore('pending_orders', { keyPath: 'tempId' });
      }
    },
  });
};
```

### Offline Operations

**1. Create Order (Offline)**

```typescript
export const createOrderOffline = async (orderData) => {
  const db = await initDB();
  const tempId = `offline_${Date.now()}`;
  
  const offlineOrder = {
    ...orderData,
    tempId,
    status: 'pending_sync',
    createdAt: new Date().toISOString(),
  };

  await db.put('pending_orders', offlineOrder);
  
  // Register Background Sync (if supported)
  if ('serviceWorker' in navigator && 'SyncManager' in window) {
    const sw = await navigator.serviceWorker.ready;
    await sw.sync.register('sync-orders');
  }
  
  return offlineOrder;
};
```

**2. Sync Logic (Hook)**

```typescript
export function useOfflineSync() {
  const { isOnline } = useNetworkStatus();

  useEffect(() => {
    if (isOnline) {
      syncPendingOrders();
    }
  }, [isOnline]);

  const syncPendingOrders = async () => {
    const db = await initDB();
    const orders = await db.getAll('pending_orders');
    
    for (const order of orders) {
      try {
        await fetch('/api/orders', {
          method: 'POST',
          body: JSON.stringify(order)
        });
        await db.delete('pending_orders', order.tempId);
      } catch (err) {
        console.error('Sync failed for order:', order.tempId);
      }
    }
  };
}
```

---

## 🔄 UPDATE STRATEGY

**Manual Updates:**
Since we are using a manual Service Worker, we handle the lifecycle events directly.

1.  **Skip Waiting:** The Service Worker calls `self.skipWaiting()` on install to activate immediately.
2.  **Clients Claim:** The Service Worker calls `self.clients.claim()` on activate to control open tabs.

**User Prompt:**
We use a global toast notification when a new version is detected.

```typescript
// src/components/PWAUpdateToast.tsx
'use client';
import { useEffect } from 'react';

export function PWAUpdateToast() {
  useEffect(() => {
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      window.addEventListener('controllerchange', () => {
        // Show Toast: "New version available. Refreshing..."
        window.location.reload();
      });
    }
  }, []);
  
  return null;
}
```

---

## 📊 PERFORMANCE & SECURITY

### Performance Targets
- **Lighthouse PWA Score:** > 90
- **First Contentful Paint:** < 1.5s (Static Shell)
- **Time to Interactive:** < 3.0s (POS Load)

### Security
- **HTTPS Only:** Required for Service Worker.
- **Manifest:** `start_url` must be within scope.
- **Data:** Sensitive customer data in IndexedDB should be minimized or encrypted if shared device.

---

## 📚 IMPLEMENTATION CHECKLIST

- [ ] **Step 1:** Create `app/manifest.ts` (Native Metadata API).
- [ ] **Step 2:** Create `public/sw.js` (Manual Service Worker).
- [ ] **Step 3:** Create `src/components/ServiceWorkerRegister.tsx` (Client Component).
- [ ] **Step 4:** Add `<ServiceWorkerRegister />` to `app/layout.tsx`.
- [ ] **Step 5:** Implement `initDB` utility for POS (IndexedDB).
- [ ] **Step 6:** Test Offline Mode (Network Throttling).

---

**Last Updated:** November 24, 2025
**Status:** Ready for Implementation

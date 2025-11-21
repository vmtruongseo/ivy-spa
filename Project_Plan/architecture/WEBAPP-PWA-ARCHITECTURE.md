# IVY Beauty & Spa - WebApp PWA Architecture

**Date:** November 17, 2025  
**Purpose:** Progressive Web App architecture for management system  
**Tech Stack:** React/Vue.js + Service Workers + IndexedDB  
**Status:** Planning - Pending implementation

---

## 📋 PWA OVERVIEW

**What is PWA?**
Progressive Web App combines the best of web and native apps:
- **Installable:** Add to home screen like native app
- **Offline-capable:** Works without internet connection
- **Fast:** Instant loading with caching strategies
- **Engaging:** Push notifications and background sync
- **Responsive:** Works on any device (desktop, tablet, mobile)

**IVY Spa PWA Goals:**
1. Enable staff to work offline during internet outages
2. Reduce load times to < 2 seconds
3. Send push notifications for new bookings
4. Provide app-like experience without app store
5. Auto-update without user intervention

---

## 🏗️ ARCHITECTURE OVERVIEW

```
┌─────────────────────────────────────────────────────────────┐
│                      USER DEVICES                            │
│  Desktop Browser   Tablet   Mobile Browser   Android/iOS    │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                    PWA APPLICATION                           │
│  ┌───────────────────────────────────────────────────────┐  │
│  │              SERVICE WORKER LAYER                      │  │
│  │  • Request interception                               │  │
│  │  • Cache management                                   │  │
│  │  • Background sync                                    │  │
│  │  • Push notification handling                         │  │
│  └───────────────────────────────────────────────────────┘  │
│                         │                                    │
│  ┌──────────────────────┼──────────────────────────────┐   │
│  │                      ▼                               │   │
│  │  ┌─────────────────────────────────────────────┐    │   │
│  │  │         FRONTEND (React/Vue.js)             │    │   │
│  │  │  • Component-based UI                       │    │   │
│  │  │  • State management (Redux/Pinia)           │    │   │
│  │  │  • Router (React Router/Vue Router)         │    │   │
│  │  │  • UI Library (Material-UI/Tailwind)        │    │   │
│  │  └─────────────────────────────────────────────┘    │   │
│  │                      │                               │   │
│  │                      ▼                               │   │
│  │  ┌─────────────────────────────────────────────┐    │   │
│  │  │         LOCAL STORAGE LAYER                 │    │   │
│  │  │  • IndexedDB (offline data)                 │    │   │
│  │  │  • LocalStorage (user preferences)          │    │   │
│  │  │  • SessionStorage (temp data)               │    │   │
│  │  └─────────────────────────────────────────────┘    │   │
│  └──────────────────────────────────────────────────────┘   │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                    API GATEWAY                               │
│  • Authentication (JWT)                                      │
│  • Rate limiting                                             │
│  • Request validation                                        │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                   BACKEND API (REST)                         │
│  • Node.js + Express OR Laravel                              │
│  • PostgreSQL database                                       │
│  • Redis cache                                               │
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

## ⚙️ SERVICE WORKER

**File:** `public/service-worker.js`

### Service Worker Lifecycle

```javascript
// 1. INSTALL - Cache static assets
self.addEventListener('install', (event) => {
    console.log('[SW] Installing Service Worker...');
    
    event.waitUntil(
        caches.open('ivy-spa-v1-static').then((cache) => {
            console.log('[SW] Precaching App Shell');
            return cache.addAll([
                '/',
                '/index.html',
                '/static/css/main.css',
                '/static/js/main.js',
                '/icons/icon-192x192.png',
                '/offline.html'
            ]);
        })
    );
    
    // Force new SW to take control immediately
    self.skipWaiting();
});

// 2. ACTIVATE - Clean up old caches
self.addEventListener('activate', (event) => {
    console.log('[SW] Activating Service Worker...');
    
    const cacheWhitelist = ['ivy-spa-v1-static', 'ivy-spa-v1-dynamic'];
    
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cacheName) => {
                    if (!cacheWhitelist.includes(cacheName)) {
                        console.log('[SW] Deleting old cache:', cacheName);
                        return caches.delete(cacheName);
                    }
                })
            );
        })
    );
    
    // Take control of all clients immediately
    return self.clients.claim();
});

// 3. FETCH - Handle network requests
self.addEventListener('fetch', (event) => {
    const { request } = event;
    const url = new URL(request.url);
    
    // API requests: Network First strategy
    if (url.origin === 'https://api.ivybeautyandspa.ca') {
        event.respondWith(networkFirstStrategy(request));
    }
    // Static assets: Cache First strategy
    else if (request.destination === 'image' || 
             request.destination === 'style' || 
             request.destination === 'script') {
        event.respondWith(cacheFirstStrategy(request));
    }
    // HTML pages: Network First with cache fallback
    else {
        event.respondWith(networkFirstStrategy(request));
    }
});
```

### Caching Strategies

**1. Cache First (Static Assets)**
```javascript
async function cacheFirstStrategy(request) {
    const cache = await caches.open('ivy-spa-v1-static');
    const cachedResponse = await cache.match(request);
    
    if (cachedResponse) {
        console.log('[SW] Serving from cache:', request.url);
        return cachedResponse;
    }
    
    console.log('[SW] Fetching from network:', request.url);
    const networkResponse = await fetch(request);
    
    // Cache the new response
    cache.put(request, networkResponse.clone());
    
    return networkResponse;
}
```

**2. Network First (API Calls)**
```javascript
async function networkFirstStrategy(request) {
    try {
        const networkResponse = await fetch(request);
        
        // Cache successful API responses
        if (networkResponse.ok) {
            const cache = await caches.open('ivy-spa-v1-dynamic');
            cache.put(request, networkResponse.clone());
        }
        
        return networkResponse;
    } catch (error) {
        console.log('[SW] Network failed, trying cache:', request.url);
        
        const cachedResponse = await caches.match(request);
        
        if (cachedResponse) {
            return cachedResponse;
        }
        
        // Return offline page for navigation requests
        if (request.mode === 'navigate') {
            return caches.match('/offline.html');
        }
        
        // Return offline JSON for API requests
        return new Response(
            JSON.stringify({ 
                error: 'Offline', 
                message: 'No network connection' 
            }),
            { 
                status: 503, 
                headers: { 'Content-Type': 'application/json' } 
            }
        );
    }
}
```

**3. Stale While Revalidate (Dashboard Data)**
```javascript
async function staleWhileRevalidate(request) {
    const cache = await caches.open('ivy-spa-v1-dynamic');
    const cachedResponse = await cache.match(request);
    
    const fetchPromise = fetch(request).then((networkResponse) => {
        cache.put(request, networkResponse.clone());
        return networkResponse;
    });
    
    // Return cached response immediately, update in background
    return cachedResponse || fetchPromise;
}
```

---

## 🔔 PUSH NOTIFICATIONS

### Server-Side: Send Push Notification

**Endpoint:** `POST /notifications/push`

```javascript
// Backend (Node.js + web-push library)
const webpush = require('web-push');

// VAPID keys (generate once, store securely)
const vapidKeys = {
    publicKey: 'BKxK...',
    privateKey: 'f3a...'
};

webpush.setVapidDetails(
    'mailto:admin@ivybeautyandspa.ca',
    vapidKeys.publicKey,
    vapidKeys.privateKey
);

// Send notification to subscribed clients
async function sendPushNotification(subscription, payload) {
    try {
        await webpush.sendNotification(subscription, JSON.stringify(payload));
        console.log('Push notification sent');
    } catch (error) {
        console.error('Push notification failed:', error);
    }
}

// Example: New booking notification
const payload = {
    title: 'New Booking',
    body: 'Trần Thị B booked Facial Treatment at 14:00',
    icon: '/icons/icon-192x192.png',
    badge: '/icons/badge-72x72.png',
    data: {
        booking_id: 'uuid',
        url: '/bookings/uuid'
    }
};

sendPushNotification(userSubscription, payload);
```

### Client-Side: Subscribe to Push

**File:** `src/utils/pushNotifications.js`

```javascript
// Request notification permission
async function requestNotificationPermission() {
    const permission = await Notification.requestPermission();
    
    if (permission === 'granted') {
        console.log('Notification permission granted');
        await subscribeToPush();
    } else {
        console.log('Notification permission denied');
    }
}

// Subscribe to push notifications
async function subscribeToPush() {
    const registration = await navigator.serviceWorker.ready;
    
    const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY)
    });
    
    // Send subscription to backend
    await fetch('/api/v1/notifications/subscribe', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`
        },
        body: JSON.stringify(subscription)
    });
    
    console.log('Subscribed to push notifications');
}

// Helper function
function urlBase64ToUint8Array(base64String) {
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
}
```

### Service Worker: Handle Push Events

```javascript
// Service Worker: Receive push notification
self.addEventListener('push', (event) => {
    console.log('[SW] Push notification received');
    
    const data = event.data.json();
    
    const options = {
        body: data.body,
        icon: data.icon,
        badge: data.badge,
        vibrate: [200, 100, 200],
        data: data.data,
        actions: [
            {
                action: 'view',
                title: 'View'
            },
            {
                action: 'dismiss',
                title: 'Dismiss'
            }
        ]
    };
    
    event.waitUntil(
        self.registration.showNotification(data.title, options)
    );
});

// Handle notification click
self.addEventListener('notificationclick', (event) => {
    console.log('[SW] Notification clicked');
    
    event.notification.close();
    
    if (event.action === 'view') {
        const url = event.notification.data.url;
        event.waitUntil(
            clients.openWindow(url)
        );
    }
});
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

### IndexedDB Schema

**Database:** `ivy-spa-db`  
**Version:** 1

```javascript
// Initialize IndexedDB
const dbPromise = idb.openDB('ivy-spa-db', 1, {
    upgrade(db) {
        // Bookings store
        if (!db.objectStoreNames.contains('bookings')) {
            const bookingStore = db.createObjectStore('bookings', { 
                keyPath: 'id' 
            });
            bookingStore.createIndex('date', 'booking_date');
            bookingStore.createIndex('status', 'status');
            bookingStore.createIndex('branch', 'branch_id');
        }
        
        // Customers store
        if (!db.objectStoreNames.contains('customers')) {
            const customerStore = db.createObjectStore('customers', { 
                keyPath: 'id' 
            });
            customerStore.createIndex('phone', 'phone', { unique: true });
            customerStore.createIndex('email', 'email');
        }
        
        // Services store (read-only cache)
        if (!db.objectStoreNames.contains('services')) {
            db.createObjectStore('services', { keyPath: 'id' });
        }
        
        // Pending sync queue
        if (!db.objectStoreNames.contains('sync-queue')) {
            const syncStore = db.createObjectStore('sync-queue', { 
                keyPath: 'id', 
                autoIncrement: true 
            });
            syncStore.createIndex('timestamp', 'timestamp');
        }
    }
});
```

### Offline Operations

**1. Create Booking Offline**
```javascript
async function createBookingOffline(bookingData) {
    const db = await dbPromise;
    
    // Generate temporary ID
    const tempId = `temp-${Date.now()}`;
    const booking = {
        ...bookingData,
        id: tempId,
        _offline: true,
        _createdAt: new Date().toISOString()
    };
    
    // Save to IndexedDB
    await db.add('bookings', booking);
    
    // Add to sync queue
    await db.add('sync-queue', {
        action: 'create',
        resource: 'bookings',
        data: booking,
        timestamp: Date.now()
    });
    
    console.log('Booking saved offline, will sync when online');
    
    return booking;
}
```

**2. Sync When Online**
```javascript
// Register background sync
navigator.serviceWorker.ready.then((registration) => {
    return registration.sync.register('sync-bookings');
});

// Service Worker: Handle background sync
self.addEventListener('sync', (event) => {
    if (event.tag === 'sync-bookings') {
        event.waitUntil(syncOfflineData());
    }
});

async function syncOfflineData() {
    const db = await idb.openDB('ivy-spa-db', 1);
    const syncQueue = await db.getAll('sync-queue');
    
    for (const item of syncQueue) {
        try {
            if (item.action === 'create') {
                // Send to API
                const response = await fetch(`/api/v1/${item.resource}`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${accessToken}`
                    },
                    body: JSON.stringify(item.data)
                });
                
                if (response.ok) {
                    const serverData = await response.json();
                    
                    // Update IndexedDB with server ID
                    await db.delete('bookings', item.data.id); // Remove temp ID
                    await db.add('bookings', serverData.data); // Add with real ID
                    
                    // Remove from sync queue
                    await db.delete('sync-queue', item.id);
                    
                    console.log('[SW] Synced offline booking:', item.data.id);
                }
            }
        } catch (error) {
            console.error('[SW] Sync failed:', error);
            // Will retry on next sync event
        }
    }
}
```

---

## 🔄 UPDATE STRATEGY

### Automatic Updates

**Service Worker Update Flow:**
```javascript
// Check for updates every hour
setInterval(() => {
    navigator.serviceWorker.register('/service-worker.js');
}, 60 * 60 * 1000);

// Listen for new service worker
navigator.serviceWorker.addEventListener('controllerchange', () => {
    console.log('New service worker activated, reloading...');
    window.location.reload();
});

// Notify user of available update
let refreshing = false;

navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (refreshing) return;
    refreshing = true;
    
    // Show update notification
    showUpdateNotification('New version available. Reloading...');
    
    setTimeout(() => {
        window.location.reload();
    }, 1000);
});
```

**Service Worker:** Skip waiting on user confirmation
```javascript
self.addEventListener('message', (event) => {
    if (event.data === 'skipWaiting') {
        self.skipWaiting();
    }
});
```

**Frontend:** Prompt user to update
```javascript
function showUpdatePrompt() {
    const updateBanner = document.createElement('div');
    updateBanner.innerHTML = `
        <div class="update-banner">
            <p>New version available!</p>
            <button onclick="updateApp()">Update Now</button>
        </div>
    `;
    document.body.appendChild(updateBanner);
}

function updateApp() {
    navigator.serviceWorker.controller.postMessage('skipWaiting');
}
```

---

## 📊 PERFORMANCE OPTIMIZATION

### Lighthouse PWA Checklist

**Requirements for Installable PWA:**
- ✅ Served over HTTPS
- ✅ Includes Web App Manifest with required properties
- ✅ Service Worker registered and controlling page
- ✅ At least one icon 192x192 or larger
- ✅ At least one icon 512x512 or larger
- ✅ `display` property in manifest (standalone, fullscreen, or minimal-ui)
- ✅ `start_url` loads while offline

**Performance Targets:**
- First Contentful Paint (FCP): < 1.8s
- Largest Contentful Paint (LCP): < 2.5s
- Time to Interactive (TTI): < 3.8s
- Total Blocking Time (TBT): < 200ms
- Cumulative Layout Shift (CLS): < 0.1

### Code Splitting

**React Lazy Loading:**
```javascript
import React, { lazy, Suspense } from 'react';

const Dashboard = lazy(() => import('./pages/Dashboard'));
const Bookings = lazy(() => import('./pages/Bookings'));
const Customers = lazy(() => import('./pages/Customers'));

function App() {
    return (
        <Suspense fallback={<LoadingSpinner />}>
            <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/bookings" element={<Bookings />} />
                <Route path="/customers" element={<Customers />} />
            </Routes>
        </Suspense>
    );
}
```

**Webpack Bundle Analysis:**
```bash
npm run build -- --stats
npx webpack-bundle-analyzer build/bundle-stats.json
```

---

## 🔐 SECURITY CONSIDERATIONS

**1. HTTPS Only**
```javascript
// Service Worker only works on HTTPS
if (location.protocol !== 'https:' && location.hostname !== 'localhost') {
    console.error('Service Worker requires HTTPS');
}
```

**2. Content Security Policy (CSP)**
```html
<meta http-equiv="Content-Security-Policy" 
      content="default-src 'self'; 
               script-src 'self' 'unsafe-inline'; 
               style-src 'self' 'unsafe-inline'; 
               img-src 'self' data: https:; 
               connect-src 'self' https://api.ivybeautyandspa.ca;">
```

**3. Secure Token Storage**
```javascript
// Store JWT in HttpOnly cookie (backend sets)
// Access token in memory only (not localStorage)
let accessToken = null;

async function login(email, password) {
    const response = await fetch('/api/v1/auth/login', {
        method: 'POST',
        credentials: 'include', // Send cookies
        body: JSON.stringify({ email, password })
    });
    
    const data = await response.json();
    accessToken = data.access_token; // Store in memory
}
```

---

## 📱 INSTALLATION PROMPT

**Trigger Install Prompt:**
```javascript
let deferredPrompt;

window.addEventListener('beforeinstallprompt', (e) => {
    // Prevent Chrome 67 and earlier from automatically showing the prompt
    e.preventDefault();
    
    // Stash the event so it can be triggered later
    deferredPrompt = e;
    
    // Show custom install button
    showInstallButton();
});

function showInstallButton() {
    const installButton = document.getElementById('install-button');
    installButton.style.display = 'block';
    
    installButton.addEventListener('click', async () => {
        if (deferredPrompt) {
            deferredPrompt.prompt();
            
            const { outcome } = await deferredPrompt.userChoice;
            console.log(`User response: ${outcome}`);
            
            deferredPrompt = null;
            installButton.style.display = 'none';
        }
    });
}

// Track installation
window.addEventListener('appinstalled', () => {
    console.log('PWA installed successfully');
    // Send analytics event
});
```

---

## 📚 RELATED DOCUMENTATION

- **Database Schema:** `WEBAPP-DATABASE-SCHEMA.md`
- **API Specification:** `WEBAPP-API-SPEC.md`
- **WebApp Features:** `Project_Plan/features/Webapp-feature-list.csv`
- **TR Spa Reference:** `Project_Plan/references/TR-SPA-WEBAPP-REFERENCE-ANALYSIS.md`
- **Roadmap:** `Project_Plan/docs/ROADMAP.md` (WebApp v0.1.0 - v0.7.0)

---

**Last Updated:** November 17, 2025  
**PWA Version:** 1.0.0  
**Status:** Planning - Pending implementation  
**Next Steps:** Phase 1 implementation (Service Worker + App Manifest)

# PWA & Advanced Push Notification Strategy

**Date:** November 24, 2025
**Status:** Implementation Complete (Phase 5)
**Goal:** Expand PWA capabilities and implement a modular, multi-channel notification system.

---

## 1. PWA Feature Expansion (Beyond Basic Offline)

To provide a true "App-like" experience, we will implement advanced PWA features supported by modern browsers (especially on Android/Desktop, with growing iOS support).

### 📱 A. Install Experience (A2HS)
Instead of the default browser prompt, we will implement a custom "Install App" flow.

*   **Custom Install Button:** A button in the Header/Sidebar that appears only if the app is not installed.
*   **BeforeInstallPrompt Event:** Capture this event to suppress the default mini-infobar and show our custom UI.
*   **In-App Instructions (iOS):** Since iOS doesn't support `beforeinstallprompt`, show a tooltip guiding users to "Share -> Add to Home Screen".

### 🚀 B. App Shortcuts (Quick Actions)
Long-pressing the app icon on the home screen will reveal quick actions.
*   **New Booking:** Jump directly to `/bookings/new`.
*   **Check-in:** Jump to `/pos`.
*   **My Schedule:** Jump to `/staff/schedule`.

**Implementation:** Add `shortcuts` array to `app/manifest.ts`.

### 🔗 C. Share Target
Allow other apps to share content (text, images) *to* the IVY Spa app.
*   **Use Case:** Staff takes a photo of a receipt/document and shares it to IVY Spa to attach to an Order.
*   **Implementation:** Add `share_target` to `app/manifest.ts` and handle `POST` requests.

### 🔴 D. App Badging
Show a red dot or number on the app icon.
*   **Use Case:** Unread notifications count or Pending Orders count.
*   **API:** `navigator.setAppBadge(count)` and `navigator.clearAppBadge()`.

---

## 2. Modular Notification System (Advanced Push)

We will upgrade the current `NotificationSettings` (Email only) to a full **Notification Center**.

### 🧩 Architecture: The "Notification Hub"

We will create a unified service that handles dispatching notifications across multiple channels.

```typescript
interface NotificationPayload {
  title: string;
  body: string;
  data?: any;
  userIds?: string[]; // Specific Users
  roles?: string[];   // Target by Role (e.g., 'admin', 'staff')
  channels: ['email' | 'push' | 'sms' | 'in-app'];
}
```

### 🎯 Targeting Strategy

We need to support granular targeting:

1.  **Broadcast (All Users):** "Happy New Year Promotion!"
2.  **Role-Based:** "New Policy Update" (Staff only).
3.  **Group-Based:** "VIP Event Invite" (Customers with > 1000 points).
4.  **Individual:** "Your booking is confirmed" (Specific User).

### 🗄️ Data Model (Payload CMS)

We need new Collections to manage this.

#### 1. `PushSubscriptions` Collection
Stores the VAPID tokens for each device. One user can have multiple devices (Phone, Laptop).

*   **Fields:**
    *   `user`: Relationship to `users`.
    *   `endpoint`: String (Unique).
    *   `keys`: JSON (p256dh, auth).
    *   `userAgent`: String (Browser/OS info).
    *   `platform`: 'mobile' | 'desktop'.

#### 2. `Notifications` Collection (History)
Stores the log of sent notifications.

*   **Fields:**
    *   `title`: Text.
    *   `body`: Text.
    *   `type`: Select ('system', 'marketing', 'transactional').
    *   `target`: JSON (Who was it sent to?).
    *   `status`: Select ('sent', 'failed', 'scheduled').
    *   `sentAt`: Date.

### 🔔 Push Notification Types

| Type | Trigger | Target | Content Example |
| :--- | :--- | :--- | :--- |
| **Transactional** | Booking Created | Customer | "Booking Confirmed: Facial at 10:00 AM" |
| **Operational** | Low Stock | Manager | "Alert: Vitamin C Serum < 5 units" |
| **Operational** | New Assignment | Therapist | "New Booking assigned to you: 2:00 PM" |
| **Marketing** | Manual (Admin) | Group (VIP) | "Exclusive 20% off for VIPs this weekend!" |
| **System** | Server Update | All Staff | "System maintenance at midnight." |

---

## 3. Implementation Roadmap

### Phase 1: Foundation (Current)
*   [x] Basic PWA Manifest & Service Worker.
*   [x] Service Worker Registration.

### Phase 2: Subscription Management (Completed)
*   [x] Generate VAPID Keys (Public/Private).
*   [x] Create `PushSubscriptions` Collection in Payload.
*   [x] Create API Route `/api/push/subscribe` to save tokens.
*   [x] Add "Enable Notifications" button in User Profile / Staff Dashboard.

### Phase 3: Sending Logic (Completed)
*   [x] Implement `sendPushNotification` server-side utility (using `web-push`).
*   [x] Create `Notifications` Collection for history.
*   [x] Create Admin UI (Custom View) to send Manual Push Notifications.

### Phase 4: Advanced PWA Features (Completed)
*   [x] Add `shortcuts` to Manifest.
*   [x] Implement `navigator.setAppBadge` for unread count.
*   [x] Create Custom Install Prompt Component.
*   [x] Configure `share_target` in Manifest.

---

## 4. Technical Details

### VAPID Key Generation
We need to generate a key pair once and store it in `.env`.
```bash
npx web-push generate-vapid-keys
```

### Service Worker Update (`sw.js`)
Handle the `push` event to show different icons/actions based on data.

```javascript
self.addEventListener('push', function(event) {
  const data = event.data.json();
  // Custom logic based on data.type
  const options = {
    body: data.body,
    icon: data.type === 'marketing' ? '/icons/promo.png' : '/icons/icon-192x192.png',
    actions: [
      { action: 'view', title: 'View Details' },
      { action: 'close', title: 'Dismiss' }
    ]
  };
  // ...
});
```

## 5. Implementation Summary (Nov 24, 2025)

### ✅ Completed Tasks

1.  **Notification Dispatcher Service**
    *   Created `src/modules/core/services/NotificationService.ts`.
    *   **Features:**
        *   **Broadcast:** Send to all users.
        *   **Role-Based:** Send to specific roles (e.g., 'staff', 'admin').
        *   **Individual:** Send to specific `userId`.
        *   **Multi-Channel:** Designed to support both Push and Email (Push implemented).

2.  **Admin UI Integration**
    *   Updated `src/modules/core/collections/Notifications.ts`.
    *   **Automation:** Added an `afterChange` hook. When an Admin creates a Notification with `status: 'sent'`, the system automatically triggers the `NotificationService` to dispatch it.

3.  **Frontend Integration**
    *   **Component:** Integrated `<PushNotificationManager />` into `app/(website)/layout.tsx`.
    *   **Manifest:** Updated `app/manifest.ts` with PWA shortcuts (Book Appointment).
    *   **Subscription API:** Updated `/api/push/subscribe` to securely link VAPID subscriptions to the logged-in User.

4.  **Database Updates**
    *   Added `active` field to `PushSubscriptions` to track valid tokens.

### 🧪 How to Test

1.  **Subscribe:**
    *   Log in to the website.
    *   Click the "Enable Notifications" button (bottom right) to subscribe.
2.  **Send Notification (Admin):**
    *   Go to Payload Admin Panel > **Notifications**.
    *   Create a new Notification.
    *   **Title:** "Hello World"
    *   **Target:** `{ "broadcast": true }` (or `{ "userIds": ["your-user-id"] }`)
    *   **Status:** Select **Sent**.
    *   **Save:** The system will immediately dispatch the push notification to your device.

### 📂 Key Files Created/Modified

*   `src/modules/core/services/NotificationService.ts` (Core Logic)
*   `src/modules/core/collections/Notifications.ts` (Admin Hook)
*   `app/api/push/subscribe/route.ts` (Subscription Endpoint)
*   `app/(website)/layout.tsx` (Frontend Integration)
*   `app/manifest.ts` (PWA Config)

---

## 6. Detailed Notification Flows (Implemented)

### ✅ A. New Booking (Customer → Staff)
*   **Trigger:** When a new booking is created (`operation: 'create'`).
*   **Target:** Users with roles `manager` or `receptionist`.
*   **Message:** "New Booking Received 📅 - New booking from [Name] for [Time]".
*   **Code:** `src/modules/service-ops/hooks/sendBookingNotifications.ts`

### ✅ B. Booking Status Update (Staff → Customer)
*   **Trigger:** When booking status changes (`pending` → `confirmed` / `cancelled` / `completed`).
*   **Target:** The Customer (if they have a linked User account).
*   **Messages:**
    *   **Confirmed:** "Booking Confirmed! ✅ - Your appointment for [Time] is confirmed."
    *   **Cancelled:** "Booking Cancelled ❌ - Your appointment has been cancelled."
    *   **Completed:** "Thank You! ✨ - Please check your email for aftercare instructions."

### ✅ C. Staff Assignment (Admin → Staff)
*   **Trigger:** When the `staff` field on a booking is updated.
*   **Target:** The assigned Staff member (looked up via their email address).
*   **Message:** "New Assignment 📅 - You have been assigned to a booking for [Customer] at [Time]".

### ✅ D. Personalized Reminders (System → Customer)
*   **Appointment Reminders:**
    *   **24 Hours Before:** "Upcoming Appointment - You have an appointment tomorrow at [Time]."
    *   **1 Hour Before:** "Appointment Reminder - Your appointment is in 1 hour. See you soon!"
*   **Re-booking Prompts:**
    *   **Trigger:** X weeks after service completion (based on Service `frequency`).
    *   **Message:** "Time to Refresh? ✨ - It's been [X] weeks since your last [Service]. Book your next session!"
*   **Birthday Wishes:**
    *   **Trigger:** On user's Date of Birth.
    *   **Message:** "Happy Birthday! 🎂 - Wishing you a wonderful birthday! Enjoy a special treat on us."

---

## 7. Phase 5: Optimization & Personalization (Completed)

### 🛡️ Rate Limiting
*   **Mechanism:** 1-minute cooldown per user/device.
*   **Implementation:** `lastSentAt` timestamp in `PushSubscriptions`.

### 📊 Analytics
*   **Tracking:** `clicks` and `deliveryStats` (success/fail) in `Notifications`.
*   **Click Tracking:** Auto-append `?notification_id=...` to URLs and track via `/api/notifications/track`.

### ⏰ Cron Jobs
*   **Endpoint:** `/api/cron/reminders`
*   **Function:** Handles 24h/1h reminders, Re-booking prompts, and Birthday wishes.
*   **Schedule:** Recommended to run every 15-30 minutes.

---

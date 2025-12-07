# Proactive Notifications System Design

**Status:** Draft
**Date:** December 6, 2025
**Author:** AI Development Team

## 1. Overview

The **Proactive Notifications** system empowers the AI Assistant to move beyond reactive responses. Instead of waiting for user queries, the AI can proactively identify urgent tasks, alerts, and opportunities, presenting them to the staff member upon request (e.g., "What's urgent?", "Do I have any alerts?").

This document outlines the expanded design for the `getStaffAlerts` function and the underlying notification architecture.

## 2. Alert Categories & Logic

The system will aggregate alerts from multiple modules into a unified "Staff Alert Feed".

### 2.1. Service Operations (Bookings & Schedule)
*   **Upcoming Appointments:**
    *   **Logic:** Bookings assigned to staff in the next 4 hours.
    *   **Priority:** High.
    *   **Message:** "You have [X] appointments coming up soon."
*   **Pending Confirmations:**
    *   **Logic:** Bookings in `pending` status assigned to staff (or all pending if Manager).
    *   **Priority:** Medium/High.
    *   **Message:** "[X] bookings are waiting for confirmation."
*   **Late Check-ins:**
    *   **Logic:** Confirmed bookings where `startTime` has passed by >10 mins and status is not `checked-in` or `in-service`.
    *   **Priority:** Urgent.
    *   **Message:** "Customer [Name] is late for their [Time] appointment."

### 2.2. CRM (Customer Relationships)
*   **Birthday Reminders:**
    *   **Logic:** Customers with bookings *today* whose birthday is today or within +/- 3 days.
    *   **Priority:** Medium.
    *   **Message:** "It's [Customer Name]'s birthday today! Wish them well."
*   **Post-Care Follow-up:**
    *   **Logic:** Customers who had specific treatments (e.g., Laser, Peel) 24-48 hours ago.
    *   **Priority:** Medium.
    *   **Message:** "Follow up with [Name] regarding their recent Laser treatment."

### 2.3. Inventory (Stock Management)
*   **Low Stock Alerts:**
    *   **Logic:** Products with `stockQuantity` <= `lowStockThreshold`.
    *   **Role:** Managers only.
    *   **Priority:** High.
    *   **Message:** "[Product Name] is running low ([X] units left)."
*   **Expiry Warnings:**
    *   **Logic:** Batches expiring within 30 days.
    *   **Role:** Managers only.
    *   **Priority:** Medium.

### 2.4. System & HR
*   **Unread Notifications:**
    *   **Logic:** Unread items in `notifications` collection for the user.
    *   **Priority:** Varies.
    *   **Message:** "You have [X] unread system notifications."
*   **Performance Goals:**
    *   **Logic:** If current sales < daily target (e.g., by 3 PM).
    *   **Priority:** Low (Motivational).
    *   **Message:** "You're $200 away from your daily goal!"

## 3. Technical Implementation

### 3.1. `getStaffAlerts` Function Expansion

The current implementation only covers *Upcoming Appointments* and *Pending Bookings*. We will expand it to:

1.  **Parallel Execution:** Run checks for Bookings, CRM, Inventory, and Notifications in parallel `Promise.all`.
2.  **Role-Based Filtering:**
    *   **Staff:** Own bookings, own tasks, birthdays of own customers.
    *   **Manager:** All pending bookings, low stock, staff performance issues.
3.  **Response Structure:**

```json
{
  "summary": "You have 3 urgent alerts and 2 reminders.",
  "alerts": [
    {
      "type": "booking_late",
      "priority": "urgent",
      "message": "Sarah Johnson is 15 mins late for 2:00 PM Facial.",
      "action": "Call Customer",
      "metadata": { "bookingId": "..." }
    },
    {
      "type": "inventory_low",
      "priority": "high",
      "message": "Vitamin C Serum is critically low (2 units).",
      "action": "Reorder",
      "metadata": { "productId": "..." }
    }
  ]
}
```

### 3.2. Integration with `notifications` Collection

The `notifications` collection (Core module) stores persistent system messages. `getStaffAlerts` should:
1.  Query `notifications` where `recipient == userId` AND `read == false`.
2.  Include these as alerts.
3.  (Optional) Provide a way to mark them as read via AI ("Mark all as read").

## 4. Future AI Proactivity (Phase 9+)

*   **Push Notifications:** Instead of waiting for "getStaffAlerts", the AI could trigger a push notification via the `NotificationService` when a critical alert is generated.
*   **Morning Briefing:** Auto-generate a summary at 8:00 AM sent via Zalo/Email.

## 5. Action Plan

1.  **Refactor `getStaffAlerts`:** Modularize the logic (separate functions for `checkBookings`, `checkInventory`, etc.).
2.  **Implement CRM Alerts:** Add birthday check logic.
3.  **Implement Inventory Alerts:** Integrate `getLowStockProducts` logic for managers.
4.  **Connect `notifications`:** Fetch unread system notifications.

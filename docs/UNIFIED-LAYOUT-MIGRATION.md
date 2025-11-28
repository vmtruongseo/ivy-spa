# Unified Webapp Architecture & Migration Plan

**Date:** November 26, 2025
**Status:** Planning
**Goal:** Merge `/admin` and `/dashboard` into a single `/webapp` interface.

---

## 1. Architecture Overview

### Current State (Fragmented)
*   **Admin Dashboard (`/admin`)**: For Owners/Managers. Focus on Finance, Inventory, HR.
*   **Staff Dashboard (`/dashboard`)**: For Therapists/Receptionists. Focus on Bookings, Calendar, POS.
*   **CMS (`/admin` - Payload)**: Conflict with Admin Dashboard route.

### Target State (Unified)
*   **Webapp (`/webapp`)**: Single entry point for ALL internal users (Staff, Manager, Admin).
*   **CMS (`/admin`)**: Reserved strictly for Payload CMS (Data Management).
*   **Website (`/`)**: Public facing.

### Benefits
1.  **Single Source of Truth:** No more switching between "Admin" and "Staff" views for Managers.
2.  **Role-Based Access Control (RBAC):** Sidebar dynamically filters menu items based on `user.role`.
3.  **Code Reusability:** Shared components (Header, Sidebar, Filters) reduce maintenance.
4.  **Route Clarity:** `/admin` is clearly CMS, `/webapp` is the Application.

---

## 2. Migration Checklist

### Phase 1: Foundation Setup
- [ ] Create `app/(webapp)/webapp/layout.tsx` (Unified Layout).
- [ ] Create `components/webapp/Sidebar.tsx` (Dynamic Menu).
- [ ] Create `components/webapp/Header.tsx` (User Profile, Notifications).
- [ ] Create `app/(webapp)/webapp/page.tsx` (Redirect to `/webapp/dashboard`).

### Phase 2: Page Migration (Move & Refactor)

| Current Path | New Path | Action | Notes |
| :--- | :--- | :--- | :--- |
| `admin/dashboard` | `/webapp/dashboard` | **Merge** | Combine Admin widgets + Staff widgets based on role. |
| `staff/dashboard` | `/webapp/dashboard` | **Merge** | (See above) |
| `staff/calendar` | `/webapp/calendar` | **Move** | Keep existing functionality. |
| `staff/bookings` | `/webapp/bookings` | **Move** | Admin sees all, Staff sees assigned. |
| `staff/checkin` | `/webapp/checkin` | **Move** | Kiosk mode. |
| `staff/pos` | `/webapp/pos` | **Move** | Point of Sale. |
| `staff/customers` | `/webapp/customers` | **Move** | CRM. |
| `admin/users` | `/webapp/users` | **Move** | User Management. |
| `admin/staff` | `/webapp/staff` | **Move** | HR Management. |
| `admin/inventory` | `/webapp/inventory` | **Move** | Inventory Management. |
| `admin/finance` | `/webapp/finance` | **Merge** | Combine with `staff/revenue` (if distinct). |
| `staff/revenue` | `/webapp/finance/personal` | **Refactor** | Personal revenue view. |
| `staff/service-execution` | `/webapp/my-tasks` | **Rename** | "My Treatments" is clearer. |
| `admin/settings` | `/webapp/settings` | **Merge** | Unified Settings page. |

### Phase 3: Component Unification
- [ ] **Filters:** Merge `DashboardFilter.tsx` (Staff) and `DashboardFilters.tsx` (Admin) into `components/webapp/DateRangeFilter.tsx`.
- [ ] **Sidebar:** Implement `MENU_ITEMS` config with `roles` array (similar to current Staff layout but expanded).

---

## 3. Detailed Component Analysis

### Sidebar Menu Structure (Proposed)

```typescript
const MENU_ITEMS = [
  { 
    section: "Overview",
    items: [
      { label: "Dashboard", href: "/webapp/dashboard", icon: Home, roles: ['all'] },
      { label: "Calendar", href: "/webapp/calendar", icon: Calendar, roles: ['all'] },
    ]
  },
  {
    section: "Operations",
    items: [
      { label: "POS", href: "/webapp/pos", icon: ShoppingBag, roles: ['all'] },
      { label: "Bookings", href: "/webapp/bookings", icon: List, roles: ['manager', 'admin'] },
      { label: "Check-in", href: "/webapp/checkin", icon: UserCheck, roles: ['receptionist', 'manager', 'admin'] },
      { label: "My Tasks", href: "/webapp/my-tasks", icon: ClipboardList, roles: ['therapist'] },
    ]
  },
  {
    section: "Management",
    items: [
      { label: "Customers", href: "/webapp/customers", icon: Users, roles: ['manager', 'admin', 'receptionist'] },
      { label: "Staff & HR", href: "/webapp/staff", icon: BadgeId, roles: ['manager', 'admin'] },
      { label: "Inventory", href: "/webapp/inventory", icon: Package, roles: ['manager', 'admin'] },
      { label: "Finance", href: "/webapp/finance", icon: DollarSign, roles: ['manager', 'admin'] },
    ]
  },
  {
    section: "System",
    items: [
      { label: "Users", href: "/webapp/users", icon: UserCog, roles: ['admin'] },
      { label: "Settings", href: "/webapp/settings", icon: Settings, roles: ['all'] },
    ]
  }
]
```

### Layout Strategy
*   **Font:** Use `Playfair` (Headings) and `Futura` (Body) globally.
*   **Colors:** `bg-gray-50` for main background, `bg-white` for cards.
*   **Responsive:** Sidebar hidden on mobile, accessible via Hamburger menu.

---

## 4. Execution Steps

1.  **Create Directory Structure:** `app/(webapp)/webapp`.
2.  **Implement Layout:** Copy logic from `app/(staff)/dashboard/layout.tsx` (it's more advanced with `ModuleConfig`) and enhance it with Admin features.
3.  **Migrate Inventory:** Move `app/(admin)/admin/inventory` to `app/(webapp)/webapp/inventory`.
4.  **Migrate Dashboard:** Create a merged Dashboard page.
5.  **Update Auth:** Ensure `auth.ts` redirects logged-in users to `/webapp/dashboard` instead of `/admin` or `/dashboard`.

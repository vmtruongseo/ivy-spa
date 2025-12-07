# 📋 Admin Detail Pages Implementation Plan

**Status:** Completed
**Date:** November 28, 2025
**Objective:** Replace Payload CMS Admin UI with custom Next.js pages for daily business operations to improve UX, performance, and avoid 404 errors from search results.

---

## 1. 🚨 Problem Statement

Currently, the Global Search in the Admin Dashboard (`/webapp`) generates links to detail pages (e.g., `/webapp/services/123`, `/webapp/bookings/456`). However, these pages **do not exist yet**, resulting in **404 Not Found** errors.

Users are forced to navigate to the Payload CMS Admin Panel (`/admin`) to view or edit data, which:
1.  **Breaks the Workflow:** Switching between the WebApp Dashboard and Payload Admin is jarring.
2.  **Poor UX:** Payload's default UI is generic and not optimized for specific business tasks (e.g., Quick Check-in, POS).
3.  **Performance:** Payload Admin loads a heavy React SPA, whereas Next.js Server Components are faster.

## 2. 🎯 Solution Overview

We have built **Custom Admin Detail Pages** within the `website-next` application using Next.js App Router.

### Architecture
*   **Route Structure:** `app/(webapp)/webapp/(general)/[collection]/[id]/page.tsx`
*   **Data Fetching:** Direct MongoDB access via Payload Local API (`payload.findByID`) in Server Components.
*   **Security:** RBAC implemented via `checkPermission` in Server Components.
*   **UI Components:** `shadcn/ui` (Forms, Cards, Tables) matching the "Tiffany Luxury" design system.

---

## 3. 🗺️ Implementation Roadmap

### Phase 1: Catalog Management (Services & Products) ✅
*   **Pages:**
    *   `webapp/services/[id]`
    *   `webapp/products/[id]`
*   **Features:**
    *   View Service/Product Details.
    *   RBAC: `catalog:services:read`, `catalog:products:read`.

### Phase 2: Service Operations (Bookings & Customers) ✅
*   **Pages:**
    *   `webapp/bookings/[id]`
    *   `webapp/customers/[id]`
*   **Features:**
    *   **Booking:** View Status, Customer, Staff, Service.
    *   **Customer:** View Profile, History, Consents.
    *   RBAC: `operations:bookings:read`, `crm:customers:read`.

### Phase 3: Sales & Staff (Orders & Staff) ✅
*   **Pages:**
    *   `webapp/orders/[id]`
    *   `webapp/staff/[id]` (To be verified)

### Phase 4: Treatment Packages (Enhanced Service UI) ⏳
*   **Context:** Packages are a special type of Service (`type: 'package'`).
*   **Current Status:** Basic Service details are visible. Package-specific config (Sessions, Validity, Combo Items) is hidden in WebApp.
*   **Requirements:**
    *   **Detail View:** Show `packageConfig` (Session Count, Validity, Policy).
    *   **Edit Dialog:** Allow editing `sessionCount`, `validityDays`.
    *   **Visual Indicator:** Badge for "Package" vs "Single Session".

---

## 4. 🛠️ Technical Specifications

### 4.1 Directory Structure
```
app/(webapp)/webapp/(general)/
├── services/
│   ├── [id]/
│   │   ├── page.tsx        # Server Component (Fetch Data & Check Permission)
│   │   └── _components/
│   │       └── service-detail-view.tsx # Client Component (UI)
├── bookings/
│   ├── [id]/
│   │   ├── page.tsx
│   │   └── _components/
│   │       └── booking-detail-view.tsx
...
```

### 4.2 Data Fetching & RBAC Pattern
```tsx
// app/(webapp)/webapp/(general)/services/[id]/page.tsx
import { getPayloadClient } from "@/lib/payload";
import { notFound, redirect } from 'next/navigation';
import { auth } from "@/auth";
import { checkPermission } from "@/lib/permissions";

export default async function ServiceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) redirect('/login');

  const payload = await getPayloadClient();
  const currentUser = await payload.findByID({ collection: 'users', id: session.user.id, depth: 1 });

  if (!checkPermission(currentUser, 'catalog:services:read')) {
    redirect('/webapp');
  }

  // Fetch and render...
}
```
// actions/update-service.ts
'use server'

export async function updateService(id: string, data: any) {
  const payload = await getPayload({ config });
  await payload.update({
    collection: 'services',
    id,
    data,
  });
  revalidatePath(`/webapp/services/${id}`);
}
```

---

## 5. ✅ Action Items Checklist

- [ ] **Step 1: Route Scaffolding**
    - Create folders for `services/[id]`, `bookings/[id]`, `customers/[id]`.
    - Create basic `page.tsx` that dumps JSON data (to verify routing).

- [ ] **Step 2: UI Components**
    - Create `DetailHeader` (Title, Back Button, Actions).
    - Create `InfoCard` (Key-Value pairs).
    - Create `StatusBadge` (Visual status indicator).

- [ ] **Step 3: Service Detail Page**
    - Implement `ServiceDetailView`.
    - Connect to `ServiceSearchProvider` URLs.

- [ ] **Step 4: Booking Detail Page**
    - Implement `BookingDetailView`.
    - Add "Check-in" and "Complete" buttons.

- [ ] **Step 5: Customer Detail Page**
    - Implement `CustomerDetailView`.
    - Show "Recent Bookings" table.

---

## 6. 🎨 UI/UX Guidelines

*   **Header:** Breadcrumbs (`Home > Services > Facial`), Title, Primary Action (Edit/Save).
*   **Layout:** 2-Column Grid.
    *   **Left (Main):** Detailed Information, Description, History.
    *   **Right (Sidebar):** Meta data (ID, Created At), Status, Quick Actions.
*   **Loading:** Use `loading.tsx` with Skeletons to prevent layout shift.
*   **Error:** Custom `error.tsx` for 404s or Permission Denied.

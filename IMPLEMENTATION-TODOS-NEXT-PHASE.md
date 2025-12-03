# IMPLEMENTATION TODOS - PHASE 3 (FINISHING)

**Focus:** Inventory, Marketing, & Analytics (Modular Monolith)
**Status:** Active
**Start Date:** November 24, 2025

> 📚 **Reference Documentation:**
> - **Architecture:** `Project_Plan/analysis/MASTER-ARCHITECTURE-AND-REFACTORING-PLAN.md`
> - **Implementation Guide:** `docs/IMPLEMENTATION-GUIDE-PHASE-3.md` (To be created)

---

## 📦 MODULE: SALES (Inventory Management)

**Goal:** Automate stock deduction and track product usage.

- [x] **Collection:** Create `src/modules/sales/collections/Inventory.ts` (or update Products).
    - [x] Add `stockQuantity` field to `Products`.
    - [x] Add `lowStockThreshold` field.
    - [x] Add `manageStock` boolean (to distinguish physical goods vs services).
- [x] **Logic:** Implement Stock Deduction Hook.
    - [x] Create `src/modules/sales/hooks/deductStockOnOrder.ts`.
    - [x] Trigger: `afterChange` on `Orders` collection.
    - [x] Condition: When `status` changes to `completed`.
    - [x] Action: Decrement `stockQuantity` for each product in `items`.
- [x] **Logic:** Implement Service Usage Deduction (Optional/Advanced).
    - [x] Define "Consumables" for Services (e.g., 1 Facial uses 1 Mask).
    - [x] Deduct consumables when Service Order is completed.

## 🏷️ MODULE: MARKETING (Promotions & Loyalty)

**Goal:** Drive retention with coupons and loyalty points.

- [x] **Collection:** Create `src/modules/marketing/collections/Coupons.ts`.
    - [x] Fields: `code`, `discountType` (percentage/fixed), `value`, `startDate`, `endDate`, `usageLimit`.
- [x] **Collection:** Create `src/modules/marketing/collections/LoyaltyPoints.ts` (or add to Customers).
    - [x] Add `loyaltyPoints` to `Customers` collection.
- [x] **API:** Implement `POST /api/marketing/validate-coupon`.
    - [x] Input: `code`, `cartTotal`.
    - [x] Output: `isValid`, `discountAmount`, `finalTotal`.
- [x] **UI:** Update POS & Checkout.
    - [x] Add "Apply Coupon" input field.
    - [x] Display discount breakdown.

## 📊 MODULE: ANALYTICS (Reporting)

**Goal:** Actionable insights for business owners.

- [x] **Endpoint:** Create `GET /api/reports/daily`.
    - [x] Aggregation: Total Revenue, Total Orders, Top Services.
- [x] **Endpoint:** Create `GET /api/reports/staff-performance`.
    - [x] Aggregation: Revenue per Staff, Hours Worked, Commission (mock).
- [x] **UI:** Enhance Admin Dashboard (`app/(staff)/dashboard/page.tsx`).
    - [x] Add Charts (Recharts or similar) - *Added Top Services/Staff Lists*.
    - [x] Add Date Range Picker.

## 🛠️ SYSTEM POLISH & INTEGRATION

- [x] **Order Tracking:**
    - [x] Backend: Ensure `Orders` collection has public read access (or secure token access) for tracking.
    - [x] Frontend: Connect `app/(website)/track-order/page.tsx` to `Orders` API.
- [x] **Notifications:**
    - [x] Implement `sendEmail` hook for Order Confirmation.
    - [x] Implement `sendEmail` hook for Low Stock Alert.

---

## ✅ COMPLETED (Phase 1 & 2)

- [x] **Core:** Auth, Users, Media.
- [x] **Service Ops:** Bookings, Staff, Services.
- [x] **Sales:** Orders, POS UI.
- [x] **CRM:** Customers, Beauty Journeys.

## 🩺 MODULE: SERVICE OPS (Online Consultation)

**Goal:** Enable remote video consultations via the Booking System.

- [x] **Schema:** Update `Locations` collection.
    - [x] Add `type: 'physical' | 'virtual'`.
    - [x] Create "Online" location document.
- [x] **Schema:** Update `Bookings` collection.
    - [x] Add `meetingLink` (string).
    - [x] Add `meetingPlatform` (enum).
- [x] **UI:** Update `StepLocation.tsx`.
    - [x] Add "Online Consultation" card.
    - [x] Handle selection logic (set locationId to Online).
- [x] **UI:** Update `AgentInbox.tsx`.
    - [x] Add "Start Video Call" action for Online Bookings.


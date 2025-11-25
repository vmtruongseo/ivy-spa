# IMPLEMENTATION TODOS - NOVEMBER 2025

**Focus:** Booking System & POS (Unified Architecture)
**Status:** Active

> 📚 **Reference Documentation (READ FIRST):**
> - **Implementation Guide:** `docs/IMPLEMENTATION-GUIDE-BOOKING-ORDER.md` (Step-by-step logic)
> - **Architecture Plan:** `Project_Plan/analysis/MASTER-ARCHITECTURE-AND-REFACTORING-PLAN.md` (Modular Monolith rules)
> - **Design Rules:** `.cursorrules` (UI/UX standards)

---

## 🚀 IMMEDIATE PRIORITIES (Booking & POS)

### 1. Backend Infrastructure (Payload CMS)

- [x] **Setup:** Create folder structure `src/modules/{core, service-ops, sales, crm}`.
- [x] **Collection:** Create `src/modules/service-ops/collections/Bookings.ts`.
  - [x] Define Status: `pending`, `confirmed`, `checked-in`, `completed`, `cancelled`.
  - [x] Define Fields: `service`, `staff`, `customer`, `startTime`, `endTime`.
- [x] **Collection:** Create `src/modules/sales/collections/Orders.ts`.
  - [x] **CRITICAL:** Support mixed items (`type: 'service' | 'product'`).
  - [x] Link to `Bookings` (optional).
- [x] **Config:** Register new collections in `payload.config.ts`.

### 2. Booking System (Client-side)

- [x] **API:** Implement `GET /api/booking/slots` (Check availability).
- [x] **API:** Implement `POST /api/bookings` (Create booking).
- [x] **UI:** Refactor `BookingPage` (`app/(website)/booking/page.tsx`).
  - [x] Connect `StepService` to `useSWR('/api/services')`.
  - [x] Connect `StepDateTime` to `/api/booking/slots`.
  - [x] Connect Submit to `/api/bookings`.

### 3. POS System (Staff-side)

- [x] **UI:** Create `src/modules/sales/components/POS/SpaPOS.tsx`.
  - [x] Port layout from `smartmeal-source`.
  - [x] Apply Tiffany Blue theme.
- [x] **Logic:** Implement Cart logic (Add Service / Add Product).
- [x] **Checkout:** Implement `createOrder` API call.

### 4. Admin Dashboard (Staff-side)

- [x] **Calendar:** Create Booking Calendar View (`app/(staff)/dashboard/calendar`).
- [x] **Revenue:** Create Revenue Report (`app/(staff)/dashboard/revenue`).
- [x] **API:** Implement `GET /api/bookings` and `GET /api/reports/revenue`.

### 5. Customer Features (Enhanced)

- [x] **Booking:** Auto-fill contact info for logged-in users.
- [x] **Tracking:** Implement Order Tracking page (`/track-order`) with real API.

### 6. Operational Features (Check-in & Aftercare)

- [x] **Check-in Flow:**
  - [x] UI: Create `CheckInModal` in POS.
  - [x] Logic: Fetch `ConsentForms` linked to the booking's service.
  - [x] Action: "Sign" form (Mock signature/Checkbox).
  - [x] State: Block "Checked In" status until forms are signed.
  - [x] **Assign Staff:** Select therapist during check-in.
  - [x] **Visibility:** Add `BookingJourneyTracker` to POS.
- [x] **Aftercare System:**
  - [x] UI: Add "Aftercare" button in Order History / Checkout success.
  - [x] Logic: Fetch `Aftercare` doc linked to the service.
  - [x] Action: "Send Guide" (Email/Zalo mock).

### 7. Staff Features (Service Execution)

- [x] **Staff Dashboard:**
  - [x] UI: Create `StaffServiceDashboard` (`/staff/tasks`).
  - [x] Logic: List `checked-in` (Waiting) and `in-service` (Active) bookings.
  - [x] Action: "Start Service" (Updates status to `in-service`, records `actualStartTime`).
  - [x] Action: "Complete Service" (Updates status to `completed`, records `actualEndTime`, adds notes).
- [x] **Checkout Integration:**
  - [x] UI: Update `POSOrderList` to show "Service Done" badge for completed bookings.

### 8. User Management & RBAC

- [x] **Roles:** Update `Users` collection with `manager`, `receptionist`, `staff`.
- [x] **Auth:** Update `auth.ts` to pass roles to session.
- [x] **Guard:** Create `RoleGuard` component for route protection.

### 9. Reporting & Analytics (Next)

- [x] **Daily Report:** Create `DailyOperationsReport` (Revenue, Staff Performance).
- [x] **Export:** Export to CSV/Excel.

### 10. Public Pages (Next)

- [x] **Team Page:** List staff with bios and specialties.
- [x] **Customer Portal:** Re-booking and history.

### 11. Advanced Booking Features (Journey Tracker)

- [x] **Documentation:** Create `docs/BOOKING-JOURNEY-TRACKER-ADVANCED.md`.
- [x] **Schema:** Update `Bookings.ts` with `serviceDetails` and `statusHistory`.
- [x] **Logic:** Implement `updateStatusHistory` hook.
- [x] **UI:** Update `BookingJourneyTracker` to visualize time metrics.
- [x] **Integration:** Update `POSBookingList` and `QuickCheckIn` to support new data.

### 12. Service Alerts and Reviews

- [x] **Service Alerts:**
  - [x] **Settings:** Added `serviceAlerts` (Warning/Overtime thresholds) to `NotificationSettings`.
  - [x] **UI:** Implemented real-time toast alerts in POS for "5 min warning" and "Overtime".
  - [x] **Schema:** Added `overtimeMinutes` to `Bookings` for reporting.
- [x] **Service Reviews:**
  - [x] **Settings:** Added `serviceReview` settings (Subject, Enabled).
  - [x] **Logic:** Auto-send review request email when booking is `completed`.

### 13. Phase 2 Enhancements (Reviews & POS)

- [ ] **Review System:**
  - [ ] Create `/reviews/new` page for customer feedback.
  - [ ] Validate `bookingId` and prevent duplicate reviews.
- [ ] **POS Improvements:**
  - [ ] **Visual Overtime:** Add red border/badge to `POSBookingList` cards.
  - [ ] **Split Staff:** Update `CheckInModal` to allow per-service staff assignment.

### 12. Phase 2 Enhancements (Alerts & Reviews)

- [x] **Service Alerts:**
  - [x] UI: Visual "Overtime" badge and red border in POS.
  - [x] Logic: 5-minute warning toast and Overtime toast.
  - [x] Backend: Calculate and save `overtimeMinutes` in `updateStatusHistory`.
- [x] **Automated Reviews:**
  - [x] Task: `sendBookingEmailTask` sends review request after completion.
  - [x] Page: Create `/reviews/new` for customer feedback submission.
- [x] **Split Staff Assignment:**
  - [x] Schema: Add `serviceDetails` array to `Bookings` collection.
  - [x] UI: Update `CheckInModal` to allow per-service staff selection.
  - [x] Logic: Save split staff assignments to backend.

---

## ✅ COMPLETED (November)

- [X] **Architecture:** Defined Modular Monolith strategy.
- [X] **Planning:** Created `IMPLEMENTATION-GUIDE-BOOKING-ORDER.md`.
- [X] **Migration:** Analyzed `smartmeal-source` for POS logic.
- [x] **Email System:**
  - [x] Config: Setup Email Adapter (Mock/Dev).
  - [x] Content: Create `TreatmentInstructions` (Pre/Post care).
  - [x] Logic: `afterChange` hook on Bookings to trigger emails.

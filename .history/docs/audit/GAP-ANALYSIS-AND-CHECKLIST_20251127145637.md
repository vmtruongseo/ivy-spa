# 📉 GAP ANALYSIS & IMPLEMENTATION CHECKLIST

**Date:** November 27, 2025
**Reference:** `ROLE-PERMISSION-MATRIX.md`, `Webapp-feature-list.csv` & `APP REF Features.md`
**Status:** Actionable Plan

---

## 1. 🔍 GAP ANALYSIS (PHÂN TÍCH CHÊNH LỆCH)

### 1.1. Architecture & Compliance (Modular Monolith)
*   **Current:** Most collections are in `src/modules/`.
*   **Gap (Critical):** The following collections are still in the legacy `collections/` root folder and need migration:
    *   `Locations.ts` → `src/modules/core/collections/`
    *   `Expenses.ts` → `src/modules/analytics/collections/` (or `finance`)
    *   `Rosters.ts` → `src/modules/service-ops/collections/`
    *   `Reviews.ts` → `src/modules/content/collections/`

### 1.2. Sales & Marketing (Ref: APP REF Features)
*   **Current:** `Orders` and `Coupons` exist.
*   **Gap:**
    *   **Affiliate/Referral Code:** `Orders` collection lacks an `affiliateCode` or `referralSource` field to track seller/partner performance.
    *   **Gift Cards:** `Vouchers` collection exists but needs to be explicitly exposed as "Gift Cards" in the UI.
    *   **Closing Dates:** No explicit management for "Closing Dates" (Holidays/Maintenance) at the Branch level.

### 1.3. Customer Experience
*   **Current:** `Reviews` collection exists.
*   **Gap:**
    *   **Internal Surveys:** No dedicated "Survey" or "Feedback" collection for internal CSAT (Net Promoter Score) before asking for public reviews.
    *   **Web Notification Popup:** No CMS collection to manage "Welcome Popups" or "Announcements" dynamically.

### 1.4. Interfaces (Frontend)
*   **Current:** POS (Sales), Dashboard (Booking List).
*   **Gap:**
    *   **Super Manager Dashboard:** Global view, Financial Reports.
    *   **Branch Manager Dashboard:** Inventory alerts, Staff schedule, Approval queue.
    *   **Staff Portal:** Mobile view for schedule & commission.

---

## 2. ✅ IMPLEMENTATION CHECKLIST (TODOS)

### PHASE 1: ARCHITECTURE CLEANUP (Immediate)

- [x] **Migrate Legacy Collections:**
    - [x] Move `Locations.ts` to `src/modules/core`.
    - [x] Move `Expenses.ts` to `src/modules/analytics`.
    - [x] Move `Rosters.ts` to `src/modules/service-ops`.
    - [x] Move `Reviews.ts` to `src/modules/content`.

### PHASE 2: FEATURE ENHANCEMENTS (Backend)

#### 2.1. Sales & Marketing
- [x] **Update `Orders` Collection:**
    - [x] Add `affiliateCode` (text) and `referralSource` (select).
- [x] **Update `Locations` Collection:**
    - [x] Add `closingDates` (array of dates/ranges).
- [x] **Create `Popups` Collection (Marketing):**
    - [x] Fields: `title`, `image`, `link`, `startDate`, `endDate`, `isActive`.

#### 2.2. Feedback System
- [x] **Create `Surveys` Collection:**
    - [x] Fields: `booking` (rel), `rating` (1-5), `comments`, `isInternalOnly`.

### PHASE 3: INTERFACE DEVELOPMENT (Frontend)

#### 3.1. Super Manager Dashboard (`/admin/dashboard`)
- [x] **Global Overview:** Map view of branches with live revenue.
- [x] **Financial Report:** Chart showing Revenue vs. Expenses (P&L).
- [x] **Inventory Control:** Centralized stock view & Transfer approval.

#### 3.2. Branch Manager Dashboard (`/manager/dashboard`)
- [x] **Branch Overview:** Daily revenue, Staff on duty.
- [x] **Inventory Tasks:** Low stock alerts, Create Purchase Request.
- [x] **Expense Approval:** Approve Petty Cash requests from Receptionist.

#### 3.3. Staff Portal (`/staff/portal`)
- [x] **My Schedule:** Calendar view of assigned shifts.
- [x] **My Commission:** List of completed services & estimated commission.

---

## 3. 🚀 IMMEDIATE NEXT STEPS (PRIORITY)

1.  **Move `Locations.ts`** to correct module (Critical for Architecture).
2.  **Add `affiliateCode`** to `Orders` (Quick Win).
3.  **Implement `Closing Dates`** logic (Operational Requirement).


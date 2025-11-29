# PLAN: COMMISSION & TIPS MODULE SEPARATION

**Date:** 2025-11-29
**Status:** Completed
**Reference:** `DOCS_MODULE_COMMISSION.md`, `DOCS_MODULE_TIPS.md`

---

## 1. Strategy
We are separating the financial tracking of Staff Incentives into two distinct modules to reflect their different accounting natures:
1.  **Commission (Hoa hồng):** Company Expense (Payroll). Calculated monthly.
2.  **Tips (Tiền Tip):** Pass-through Fund (Cash Flow). Settled daily/weekly.

## 2. Implementation Roadmap

### Phase 1: Database Schema & Backend (Priority: High)
- [x] **Commission:**
    - [x] Create `CommissionRecords` collection in Payload CMS.
    - [x] Add `commissionConfig` fields to `Users` or `Staff` collection.
    - [x] Implement `calculateCommission` hook on Order completion.
- [x] **Tips:**
    - [x] Create `TipRecords` collection in Payload CMS.
    - [x] Implement `extractTip` hook on Order completion.

### Phase 2: POS & Order Processing (Priority: High)
- [x] **POS UI:** Add "Add Tip" modal in Checkout flow.
- [x] **POS Logic:** Ensure Tip amount is NOT counted as Revenue in Daily Reports.

### Phase 3: Management UI (Priority: Medium)
- [x] **Commission Dashboard:**
    - [x] View by Month/Staff.
    - [x] "Approve" button for Payroll processing.
- [x] **Tips Dashboard:**
    - [x] "Payout" interface for Digital Tips (transferring held funds to staff).

### Phase 4: Staff Personal View (Priority: Low)
- [x] Update `/webapp/my-earnings` to show two separate tabs:
    - [x] "My Commissions" (Estimated).
    - [x] "My Tips" (Real-time).

## 3. Migration Plan (If applicable)
- If there is existing data in `Orders` regarding tips/commissions, write a migration script to extract them into the new `CommissionRecords` and `TipRecords` collections.

---

## 4. Next Steps
1.  Approve this plan.
2.  Developer starts with **Phase 1 (Database)**.

---

## 5. Technical Challenges & Solutions (2025-11-29)

### 5.1. Authentication in Client Components
- **Issue:** "403 Forbidden" errors when accessing `api/tip-records` and `api/commission` from Client Components (Dashboards).
- **Root Cause:** Next.js Client Components do not reliably forward HttpOnly cookies to API routes, unlike Server Components.
- **Solution:**
    - Updated `auth.ts` to persist `payloadToken` in the NextAuth Session.
    - Implemented explicit `Authorization: JWT <token>` headers for all client-side API calls.
    - Created `createFetcher` utility pattern to handle authenticated requests automatically.

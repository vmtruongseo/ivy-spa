# 🧪 Test Plan: Treatment Packages UI & Logic

**Date:** December 6, 2025
**Status:** Pending Execution
**Scope:** Verify the display, editing, and purchasing logic of Treatment Packages in the WebApp.

---

## 1. 📋 Test Scenarios

### 1.1 Backend Logic (Automated)
*   **Goal:** Ensure the core business logic for packages works.
*   **Script:** `src/scripts/test-treatment-packages.ts`
*   **Cases:**
    1.  **Purchase:** Create an Order with a Package Service.
    2.  **Wallet Creation:** Verify `CustomerWallet` is created/updated with correct `remainingSessions`.
    3.  **Redemption:** Create a Booking using the Package.
    4.  **Deduction:** Verify `remainingSessions` decreases by 1.
    5.  **History:** Verify `WalletTransaction` is logged.

### 1.2 UI Display (Manual/Visual)
*   **Goal:** Ensure users can identify and view package details.
*   **Page:** `/webapp/services/[id]`
*   **Cases:**
    1.  **Badge:** Verify "Package" badge appears next to the category.
    2.  **Details:** Verify `Session Count`, `Validity`, and `Policy` are displayed.
    3.  **Combo Items:** If it's a combo, verify the list of included services is shown.

### 1.3 UI Editing (Manual/Visual)
*   **Goal:** Ensure users can modify package parameters.
*   **Dialog:** `ServiceEditDialog`
*   **Cases:**
    1.  **Fields:** Verify `Session Count` and `Validity` fields appear when `type === 'package'`.
    2.  **Update:** Change session count and save. Verify backend update.

---

## 2. 🏃 Execution Log

### 2.1 Backend Logic Test
*   **Command:** `npm run test:packages` (or `npx tsx src/scripts/test-treatment-packages.ts`)
*   **Result:** ✅ PASSED (Dec 6, 2025)
    *   Purchase: Success (Order 6933c64a7d9463aa8140cef2)
    *   Wallet: Created (Course 6933c64a7d9463aa8140cf0b, 5 Sessions)
    *   Redemption: Success (Booking 6933c64b7d9463aa8140cf21, 1/5 Redeemed)

### 2.2 UI Gap Analysis
*   **Current State:**
    *   [x] Backend Logic (Purchase -> Wallet -> Redemption)
    *   [ ] UI Badge for Package
    *   [ ] UI Display of Package Config
    *   [ ] UI Edit of Package Config

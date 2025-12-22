# 📦 TREATMENT PACKAGES: FULL INTEGRATION PLAN

**Project:** IVY Beauty & Spa
**Date:** December 7, 2025
**Status:** Planning & Implementation
**Priority:** High (Revenue Generation)

---

## 1. 🎯 Strategic Objectives

1.  **Maximize Revenue:** Display packages prominently to encourage bulk purchases (Up-selling).
2.  **Seamless Redemption:** Allow customers (User & Guest) to easily use their purchased sessions.
3.  **Operational Efficiency:** Simplify POS flows for staff (Selling & Redeeming).
4.  **Smart Context:** Adapt UI based on User vs. Guest context.

---

## 2. 📱 Phase 1: Public UI & Sales (Revenue Focus)

**Goal:** Treat Packages as "High-Value Products" that can be bought online.

### A. UI Components
1.  **`PackageCard` Component:**
    *   **Distinct Design:** Different visual style from `ServiceCard` (e.g., Gold border, "Best Value" badge).
    *   **Key Info:** Total Sessions, Validity (e.g., "12 Months"), Savings % (e.g., "Save 20%").
    *   **Action:** "Add to Cart" (Primary) and "View Details" (Secondary).
2.  **`PackageDetail` Page (`/packages/[slug]`):**
    *   **Content:** Detailed breakdown of included services/products.
    *   **Terms:** Validity, Refund Policy, Transferability.
    *   **CTA:** Sticky "Buy Now" button.

### B. Display Locations (Placement Strategy)
1.  **Homepage:** "Featured Packages" section (Carousel).
2.  **Service Menu:**
    *   **Tab:** Dedicated "Packages & Combos" tab.
    *   **Interleaved:** Show relevant packages inside Service Categories (e.g., "Acne Treatment" category shows "10x Acne Combo").
3.  **Cart/Checkout:** "Upsell" suggestion (e.g., "Buy 5 sessions and save 1M VND?").

### C. Buying Flow
*   **Logic:** Treat `Package` as a `Product` in the Cart.
*   **Checkout:**
    *   **User:** Auto-link to account.
    *   **Guest:** Force account creation OR "Guest Checkout" (creates account in background with temporary password sent via SMS/Email to ensure wallet ownership).

---

## 3. 📅 Phase 2: Booking & Redemption (Context Aware)

**Goal:** Smart handling of "Who is booking?" to offer correct payment/redemption options.

### A. Booking Wizard Logic

| Context | Scenario | UI Flow |
| :--- | :--- | :--- |
| **Logged-in User** | Has Active Package | **Option A:** "Redeem Package (3/10 left)"<br>**Option B:** "Pay Single Session" |
| **Logged-in User** | No Package | Standard Booking (Pay Online / Pay at Counter) + **Upsell:** "Buy Package?" |
| **Guest** | New Customer | Standard Booking |
| **Guest** | Existing Customer (Not Logged in) | **Option:** "I have a Package"<br>1. Enter Phone<br>2. Verify OTP<br>3. Show Wallet -> Redeem |

### B. Technical Implementation
*   **`BookingContext`:** Add `redemptionMode` state.
*   **API:** `POST /api/booking/verify-wallet` (Phone + OTP).

---

## 4. 🏪 Phase 3: POS & Operations (Staff Flow)

**Goal:** Unified screen for Selling and Redeeming.

### A. Selling Packages (Walk-in / Phone)
*   **Quick Action:** "Sell Package" button on POS.
*   **Guest Handling:**
    *   If Guest (Walk-in): Require Name + Phone (Mandatory for Wallet creation).
    *   Auto-create Customer Profile.

### B. Redeeming (Check-in)
*   **Customer Selection:**
    *   Select Customer -> System checks `TreatmentCourse` collection.
    *   **Alert:** "Customer has 2 Active Packages".
*   **Action:**
    *   Button: "Redeem [Package Name]" -> Deduct 1 Session.
    *   Button: "Pay Single" -> Add to Cart.

---

## 5. ⚙️ Phase 4: Configuration (Admin Settings)

**Goal:** Keep frontend simple, move complexity to Settings.

### A. Webapp Settings Module (`/webapp/settings/packages`)
1.  **General Rules:**
    *   Default Validity (e.g., 365 days).
    *   Allow Sharing? (Can family members use same package?).
    *   Extension Policy (Fee for extending expiry?).
2.  **Auto-Activation:**
    *   Activate on Purchase vs. Activate on First Use.
3.  **Notifications:**
    *   "Low Balance" Alert (e.g., 1 session left).
    *   "Expiry Warning" (e.g., 30 days left).

---

## 6. 📝 Implementation Checklist

### Frontend (Website)
- [x] Create `PackageCard.tsx` (UI Component).
- [x] Create `PackageDetail` page (`app/(website)/packages/[slug]/page.tsx`).
- [x] Update `CartContext` to handle `type: 'package'`.
- [x] Add "Packages" section to Homepage and Service Menu.

### Booking Wizard
- [x] Add "Redeem Package" step in Booking Wizard.
- [x] Implement OTP Verification for Guest Redemption.

### Backend (API)
- [x] `GET /api/packages` (Public list).
- [x] `GET /api/customer/wallet` (Protected).
- [x] `POST /api/booking/redeem` (Handle deduction via `POST /api/bookings`).

### POS (Webapp)
- [x] Update POS Customer View to show "My Wallet".
- [x] Add "Redeem" action in POS Cart.

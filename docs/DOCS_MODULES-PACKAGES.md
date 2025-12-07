# Treatment Package Management (SmartMeal Integration)

**Project:** IVY Beauty & Spa Management System
**Date:** December 6, 2025
**Status:** Active Implementation
**Architecture:** Modular Monolith

---

## 1. Executive Summary

This document consolidates all analysis, implementation logs, and future plans for the **Treatment Package (Liệu trình)** system. It also outlines the strategy for adapting **SmartMeal's** proven UX patterns (Meal Plans, NFC Cards) into the IVY Spa ecosystem.

**Core Concept:**
A "Package" is a prepaid bundle of services (e.g., "10x Acne Treatment", "Relax Combo: 5 Massage + 5 Facial").

- **Wellness Packages:** Simple prepaid sessions (like a punch card).
- **Clinical Packages:** Medical treatment plans with strict EMR tracking.
- **Combo Packages:** Bundles containing multiple different service types.
- **Unlimited Packages:** Outcome-based contracts (e.g., "Guaranteed Clear Skin").

---

## 2. Architecture & Data Model (UPDATED: Dedicated Collection Strategy)

### A. Strategic Shift: Dedicated Collection

Based on the **SmartMeal** architecture (which separates "Meal Plans" from "Menu Items"), we have adopted a **Dedicated Collection** approach.

| Feature               | Old Approach (Integrated)                       | New Approach (Dedicated)         | Benefit                                    |
| :-------------------- | :---------------------------------------------- | :------------------------------- | :----------------------------------------- |
| **Structure**   | `Services` collection with `type='package'` | Separate `Packages` collection | **Clean Data:** No mixed logic.      |
| **Management**  | Complex Service Editor                          | Dedicated "Package Builder"      | **Simplicity:** Easier for staff.    |
| **Inventory**   | Hard to track consumption                       | Precise tracking per item        | **Accuracy:** Exact stock deduction. |
| **Flexibility** | Rigid structure                                 | Mix Services + Products easily   | **Marketing:** Better combos.        |

### B. Schema Reference

#### 1. Service Definition (`Services.ts`)

*Now purely for single services (Atomic Units).*

```typescript
{
  name: 'Acne Treatment',
  duration: 60,
  price: 500000,
  // No package config here
}
```

#### 2. Package Definition (`Packages.ts` - NEW)

*The "Wrapper" that bundles services/products.*

```typescript
{
  slug: 'packages',
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'price', type: 'number', required: true },
    { 
      name: 'items', 
      type: 'array', 
      fields: [
        { 
          name: 'item', 
          type: 'relationship', 
          relationTo: ['services', 'products'], 
          required: true 
        },
        { name: 'quantity', type: 'number', defaultValue: 1 }, // e.g., 10 sessions
        { name: 'unit', type: 'text' } // e.g., "Session", "Bottle"
      ]
    },
    {
      name: 'policy',
      type: 'select',
      options: ['fixed', 'unlimited'],
      defaultValue: 'fixed'
    },
    { name: 'validityDays', type: 'number', defaultValue: 365 },
    { name: 'isOutcomeBased', type: 'checkbox', defaultValue: false }
  ]
}
```

#### 3. Customer Wallet (`TreatmentCourses.ts`)

*Remains largely the same, but linked to the Package definition.*

```typescript
{
  customer: CustomerID,
  package: PackageID, // Reference to the sold package
  items: [ // Snapshot of what they own
    {
      item: ServiceID | ProductID,
      total: 10,
      remaining: 8
    }
  ],
  status: 'active' | 'completed'
}
```

### C. Role-Based Access Control (RBAC)

| Action                   | Admin | Manager | Staff | Notes                                                       |
| :----------------------- | :---: | :-----: | :---: | :---------------------------------------------------------- |
| **Create Package** |  ✅  |   ❌   |  ❌  | Only Admins define the menu.                                |
| **Sell Package**   |  ✅  |   ✅   |  ✅  | Anyone can sell at POS.                                     |
| **Redeem Session** |  ✅  |   ✅   |  ✅  | Daily operation.                                            |
| **Overdraft**      |  ✅  |   ✅   |  ❌  | Manager approval needed to redeem > balance.                |
| **Finish Outcome** |  ✅  |   ✅   |  ❌  | Only Managers confirm "Outcome Achieved" to release payout. |

---

## 3. Operational Flow Diagram

```mermaid
graph TD
    subgraph Management_Phase
        A[Create Single Services] --> B[Create Products]
        A --> C[Package Builder]
        B --> C
        C --> D[Define Package Rules]
        D -->|Set Price| E[Publish Package]
    end

    subgraph Sales_Phase
        F[Customer Buys Package] --> G[Order Completed]
        G -->|Auto-Trigger| H[Create Wallet]
        H --> I[Wallet Active]
    end

    subgraph Daily_Operations
        J[Booking Request] --> K{Has Active Package?}
        K -->|No| L[Standard Booking]
        K -->|Yes| M[Select Package to Redeem]
      
        M --> N[Check-in]
        L --> N
      
        N --> O[Processing / Service Delivery]
        O --> P[Checkout / Payment]
      
        P -->|If Package Used| Q[Deduct Session from Wallet]
        P -->|If Standard| R[Cash/Card Payment]
      
        Q --> S{Remaining Sessions?}
        S -->|0| T[Mark Completed]
        S -->|>0| U[Keep Active]
    end

    Management_Phase --> Sales_Phase
    Sales_Phase --> Daily_Operations
```

## 4. Business Logic & Workflows

### A. Selling a Package (Sales Module)

**Hook:** `createPackageOnOrder` (Sales Module)

1. **Trigger:** Order status changes to `completed`.
2. **Wallet Creation:**
   * System looks up the `Package` definition.
   * Creates a `TreatmentCourse` (Wallet) for the customer.
   * Populates the wallet `items` based on the package definition.
   * *Example:* Buying "Relax Combo" creates a wallet containing:
     * 5x Massage Service
     * 5x Facial Service
     * 1x Lotion Product (to be taken home)

### B. Redeeming a Session (Service Ops Module)

**Service:** `deductSession` (EMR Module - Exported API)

1. **Trigger:** Booking status changes to `completed` (or Check-in).
2. **Validation:**
   * Check if `TreatmentCourse` is `active`.
   * Check expiry date.
   * Check if the specific item (Service/Product) has `remaining > 0`.
3. **Action:** Decrement `remaining` count for that specific item.

---

## 5. UX/UI Design & SmartMeal Adaptation

We are adapting the UX patterns from **SmartMeal** (Meal Plans) to **IVY Spa** (Treatment Packages).

### A. Admin Management (SmartMeal Reference)

* **SmartMeal:** `AdminPackageManager.tsx` allows defining "Meal Plans" with `meals` count and `includedItems`.
* **IVY Adaptation:**
  * **UI:** **Dedicated "Package Builder"** (separate from Service Editor).
  * **Workflow:** Select existing Services -> Bundle them -> Set Rules.
  * **Fields:**
    * "Total Sessions" (Apply All or Custom per item).
    * "Included Services" (The bundle content).
    * "Validity" (Duration).
    * "Outcome-Based" (Financial flag).
  * **Marketing Link:** Allow linking Packages to **Coupons/Gift Cards** (SmartMeal `AdminSpecialOfferManager`).

### B. Customer Wallet (SmartMeal Reference)

* **SmartMeal:** Students have a "Meal Balance" (e.g., 20 meals left).
* **IVY Adaptation:**
  * **Profile:** "My Packages" tab in Customer Profile.
  * **Display Strategy:**
    * **Combos:** Display as **Individual Wallets** for easier redemption (e.g., "Relax Combo" shows as 1x "Massage Wallet" and 1x "Facial Wallet").
    * **Wellness:** Simple Card: "Relax Massage: 5 left".
    * **Clinical:** Progress Bar: "Acne Treatment: 3/10 completed".
    * **Unlimited:** Badge: "∞ Unlimited Access (Exp: Dec 2026)".

### C. NFC Membership Integration (Future Migration)

* **SmartMeal:** `AdminNFCCardManager.tsx` manages physical NFC cards linked to students.
* **IVY Strategy:**
  * **Phase 1 (Digital):** Use Phone Number / QR Code as the primary ID.
  * **Phase 2 (Physical):** Migrate SmartMeal's NFC logic.
    * **Card Mapping:** Link NFC UID to `Customer` ID.
    * **Tap-to-Redeem:** Staff taps customer card on POS -> Auto-loads "Active Packages" -> Selects session to redeem.
  * **Membership Tiers:** Use NFC cards to store/verify Tier status (Silver/Gold/Diamond).

---

## 6. Low-Tech UX Strategy (Simplicity First)

**Goal:** Ensure staff with low technical skills can manage packages "smoothly and quickly" (mượt mà nhanh gọn).

### A. Design Principles

1. **Visual Over Text:** Use icons and color coding (e.g., Green = Active, Red = Expired, Blue = Unlimited).
2. **One-Click Actions:** Avoid nested menus. "Redeem Session" should be a top-level button.
3. **Jargon-Free:**
   * Instead of "Treatment Course" -> Use **"Thẻ Liệu Trình"**.
   * Instead of "Redeem" -> Use **"Sử Dụng"** or **"Trừ Buổi"**.
   * Instead of "Validity" -> Use **"Hạn Dùng"**.

### B. Simplified Workflows

#### 1. Creating a Package (Admin)

* **Philosophy:** Keep "Service" creation standard. Use a separate "Package Builder" for bundles (SmartMeal Style).
* **Workflow:**
  1. **Create Services:** Define individual services (e.g., "Basic Facial", "Acne Treatment") as normal products/services.
  2. **Create Package:** Go to "Package Management" -> "Add New Package".
  3. **Add Items:** Select services from the list to add to the package.
  4. **Set Sessions:**
     * **Apply All:** Bulk set "10 sessions" for all selected items.
     * **Custom:** Manually tweak specific items (e.g., 10x Facial, 2x Free Massage).
  5. **Outcome-Based Option:** Check "Outcome-Based" flag.
     * *Logic:* Tracks sessions normally, but **Payout/Commission is withheld** until the package status is manually marked as "Finished".

#### 2. Selling a Package (POS)

* **Smart Suggestion:** When adding a customer, if they have no active packages, highlight "Best Seller Packages" in the POS grid.
* **Quick Add:** Tap "10x Massage" -> Add to Cart -> Pay. (No complex configuration needed).

#### 3. Redeeming / "Sử Dụng Buổi" (Daily Operation)

* **Scenario:** Customer walks in for their 5th massage.
* **Flow:**

  1. Staff searches Customer (Phone/Name).
  2. **Dashboard Card:** Shows big "Massage Body: 6/10 left".
  3. **Action:** Staff taps **"Dùng 1 Buổi"** button on the card.
  4. **Confirm:** Popup "Confirm usage for today?" -> OK.

  * *Result:* No need to create a full "Booking" record if it's a walk-in. The system auto-creates a "Walk-in Booking" in the background.

### C. Mobile/Tablet Optimization

* **Touch Targets:** Buttons must be large (min 44px height) for iPad usage.
* **Scanner Mode:** If using NFC/QR, opening the scanner should be the primary FAB (Floating Action Button).

---

## 8. Full Integration Plan (Dec 2025)

> 📄 **Detailed Plan:** See `docs/IMPLEMENTATION-PLAN-PACKAGES-FULL.md` for the step-by-step execution guide.

### A. Strategic Analysis & Requirements

To maximize revenue and ensure operational smoothness, we are implementing a comprehensive integration strategy that covers Public Sales, Booking Redemption, and POS Operations.

#### 1. Public UI & Sales (Revenue Generation)
*   **Dedicated Component:** A specialized `PackageCard` will be created to distinguish packages from standard services. It will highlight "Savings" and "Total Sessions".
*   **Placement Strategy:**
    *   **Homepage:** "Featured Packages" carousel.
    *   **Service Menu:** Interleaved with relevant services (e.g., "Acne Treatment" category shows "10x Acne Combo").
    *   **Cart:** Upsell suggestions.
*   **Buying Flow:** Packages are treated as "Products" in the cart. Checkout creates a `TreatmentCourse` wallet for the user.

#### 2. Booking Wizard (Context Aware Redemption)
*   **Logged-in User:** Automatically detect active packages in the wallet. Show "Redeem Package (3/10 left)" as a payment option.
*   **Guest (Walk-in/Online):**
    *   **Scenario:** A customer has a package but isn't logged in.
    *   **Solution:** "I have a Package" option -> Enter Phone -> Verify OTP -> Redeem.
*   **Guest (New):** Standard booking flow with "Buy Package" upsell.

#### 3. POS & Operations (Staff Efficiency)
*   **Unified Flow:** Staff can "Sell Package" and "Redeem Session" from the same POS screen.
*   **Walk-in Handling:** If a walk-in customer buys a package, the system auto-creates a profile (Phone required) and immediately redeems the first session if needed.

#### 4. Configuration (Admin Settings)
*   **Complexity Hiding:** All complex rules (Validity, Sharing Policy, Auto-activation) are moved to `/webapp/settings/packages` to keep the frontend simple.

### B. Next Steps
1.  **Frontend:** Implement `PackageCard` and `PackageDetail` page.
2.  **Booking:** Update Booking Wizard with "Redeem" logic.
3.  **POS:** Integrate Wallet view into Customer Profile on POS.


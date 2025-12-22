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


## 🤖 MODULE: AI ASSISTANT WRITER (Planned)

**Goal:** Integrate AI writing assistance and SEO optimization into the WebApp Editor.

- [x] **Documentation:** Create docs/DOCS_MODULE_AI_ASSISTANT_WRITER.md (Done).
- [x] **Editor UI:** Enhance BlogEditor.tsx.
    - [x] Add Categories Search/Create (Combobox).
    - [x] Add SEO Plugin UI (Meta Title, Description, Preview).
- [x] **AI Integration:**
    - [x] Implement Floating Toolbar for AI actions. (Implemented as buttons)
    - [x] Connect to AIProviderService.
- [x] **Advanced Analysis:**
    - [x] Readability Score (Flesch-Kincaid).
    - [x] Internal linking suggestions (Context-aware).

## 🚀 PHASE 4: EXPANSION & OPTIMIZATION (New)

**Goal:** Enterprise-grade features, Omnichannel, and UI/UX Polish.

### 🏢 Module: Internal Communications (Company Dashboard)
- [x] **Dashboard:** KPI tracking, Weekly/Monthly Rankings. (Integrated into Manager Dashboard)
- [x] **Bulletin Board:** Internal posts, announcements, training materials. (Implemented `Announcements` collection & `StaffPortal`)
- [x] **Goal:** Increase team engagement and personal development.

### 🌐 Module: Omnichannel & Social
- [ ] **Social Feed Sync:** Instagram, TikTok, Facebook feeds.
- [ ] **Interaction:** Handle hashtags, mentions, and reviews centrally.
- [ ] **Seller Channel:** Unified inbox for social selling.

### 🧾 Module: Finance & Accounting Advanced
- [ ] **Documents:** Receipt, Bill, Invoice management.
- [ ] **Accounting Modes:**
    - [ ] **Easy Mode:** Simplified view for SME owners.
    - [ ] **Professional Mode:** Standard Financial Statements (P&L, Balance Sheet).

### ⚡ Module: Workflow Engine
- [x] **Automation:** Custom workflow builder for business logic.
- [x] **Integration:** Connect Sales, Service, and Marketing triggers.
- [x] **Reference:** Vercel Workflow Builder.

### 🎨 UI/UX Optimization (Mobile First)
- [ ] **iOS/iPad Optimization:** Touch-friendly interfaces, Retina support.
- [ ] **Responsive:** Ensure all modules work on tablet/mobile.
- [ ] **Next.js 16:** Upgrade for performance and image optimization.



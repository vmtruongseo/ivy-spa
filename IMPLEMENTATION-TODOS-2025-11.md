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
- [x] **Collection:** Create `src/modules/service-ops/collections/Packages.ts`.
  - [x] Define Fields: `items` (polymorphic), `validityDays`, `isOutcomeBased`.
  - [x] **UI:** Create Package Builder (`/webapp/services/packages/create`).
  - [x] **UI:** Create Package List (`/webapp/services/packages`).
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
- [x] **Admin UI:** Enhance Booking Management (`/webapp/bookings`).
  - [x] **Kanban View:** Visualize bookings by status columns.
  - [x] **Staff View:** Group bookings by assigned staff member.
  - [x] **View Switcher:** Toggle between Table, Kanban, and Staff views.

### 3. POS System (Staff-side)

- [x] **UI:** Create `src/modules/sales/components/POS/SpaPOS.tsx`.
  - [x] Port layout from `smartmeal-source`.
  - [x] Apply Tiffany Blue theme.
  - [x] **Search:** Add Customer Search by phone/name.
- [x] **Logic:** Implement Cart logic (Add Service / Add Product).
- [x] **Checkout:** Implement `createOrder` API call.

### 4. Admin Dashboard (Staff-side)

- [x] **Calendar:** Create Booking Calendar View (`app/(staff)/dashboard/calendar`).
- [x] **Revenue:** Create Revenue Report (`app/(staff)/dashboard/revenue`).
- [x] **API:** Implement `GET /api/bookings` and `GET /api/reports/revenue`.

### 5. Customer Features (Enhanced)

- [x] **Booking:** Auto-fill contact info for logged-in users.
- [x] **Tracking:** Implement Order Tracking page (`/track-order`) with real API.
- [x] **Sync:** Auto-sync guest checkout data from Orders to Customer list.

### 6. Operational Features (Check-in & Aftercare)

- [x] **Check-in Flow:**
  - [x] UI: Create `CheckInModal` in POS.
  - [x] Logic: Fetch `ConsentForms` linked to the booking's service.
  - [x] Action: "Sign" form (Mock signature/Checkbox).
  - [x] State: Block "Checked In" status until forms are signed.
  - [x] **Assign Staff:** Select therapist during check-in.
  - [x] **Visibility:** Add `BookingJourneyTracker` to POS.
  - [x] **Compliance:** Implement E-Signature Audit Trail (IP/UserAgent).
  - [x] **Security:** Secure signature images (Access Control).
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

### 8. User Management & RBAC (Advanced Implementation)

- [x] **Roles:** Update `Users` collection with `manager`, `receptionist`, `staff`.
- [x] **Auth:** Update `auth.ts` to pass roles to session.
- [x] **Guard:** Create `RoleGuard` component for route protection.
- [x] **Phase 1: Backend Foundation**
  - [x] **Architecture:** Define Registry Pattern & Union Strategy.
  - [x] **Schema:** Create `Roles` collection & Update `Users` relation.
  - [x] **Logic:** Implement `checkPermission` & `getRoleSlugs`.
  - [x] **Registry:** Create `src/modules/core/access/registry.ts`.
- [x] **Phase 2: Data & Migration**
  - [x] **Seed:** Create default roles (Super Admin, Branch Manager, etc.).
  - [x] **Migrate:** Update existing users to new Role IDs.
- [x] **Phase 3: Frontend UI**
  - [x] **Matrix:** Build Role/Permission Matrix UI (`/webapp/settings/roles`).
  - [x] **Management:** Assign roles to users in Admin Dashboard (`/webapp/users`).

### 9. Reporting & Analytics (Next)

- [x] **Daily Report:** Create `DailyOperationsReport` (Revenue, Staff Performance).
- [x] **Export:** Export to CSV/Excel.

### 10. Commission & Tips (Financial)

- [x] **Architecture:** Separate `CommissionRecords` and `TipRecords`.
- [x] **Logic:** Implement `calculateCommission` and `extractTip` hooks.
- [x] **UI:** Create `CommissionList` and `TipPayoutManager`.
- [x] **Staff View:** Create `MyEarnings` page.
- [x] **Advanced:** Implement Dynamic Settings (Global Config) and Gamification (Leaderboard).

### 10. Commission & Tips Separation (Financial Accuracy)

- [x] **Database:** Split `CommissionRecords` and `TipRecords` collections.
- [x] **POS:** Implement Tip Method selection (Cash vs Digital).
- [x] **Reporting:** Exclude Tips from Revenue calculations.
- [x] **Admin UI:** Create Commission Approval and Tip Payout Manager.
- [x] **Staff UI:** Create "My Earnings" page for staff.

### 10. Public Pages (Next)

- [x] **Home:** Update Homepage with new components.
- [x] **Services:** Update Service Listing page.

### 11. Admin List Pages Standardization (New Standard)

- [x] **Standard:** Define `ADMIN-LIST-PAGES-STANDARD.md`.
- [x] **Services:** Refactor `services/page.tsx` to use `ServiceListClient`.
- [x] **Products:** Refactor `products/page.tsx` to use `ProductListClient`.
- [x] **Orders:** Refactor `orders/page.tsx` to use `OrderListClient`.
- [x] **Marketing:** Refactor `marketing/page.tsx` (Blogs) to use `BlogList`.
- [x] **Bookings:** Refactor `bookings/page.tsx` to use `BookingListClient`.
- [x] **Customers:** Refactor `customers/page.tsx` to use `CustomerListClient`.
- [x] **Staff:** Refactor `staff/page.tsx` to use `StaffListClient`.

- [x] **Team Page:** List staff with bios and specialties.
- [x] **Customer Portal:** Re-booking and history.

### 12. Advanced Booking Features (Journey Tracker)

- [x] **Documentation:** Create `docs/BOOKING-JOURNEY-TRACKER-ADVANCED.md`.
- [x] **Schema:** Update `Bookings.ts` with `serviceDetails` and `statusHistory`.
- [x] **Logic:** Implement `updateStatusHistory` hook.
- [x] **UI:** Update `BookingJourneyTracker` to visualize time metrics.
- [x] **Integration:** Update `POSBookingList` and `QuickCheckIn` to support new data.

### 13. Service Alerts and Reviews

- [x] **Service Alerts:**
  - [x] **Settings:** Added `serviceAlerts` (Warning/Overtime thresholds) to `NotificationSettings`.
  - [x] **UI:** Implemented real-time toast alerts in POS for "5 min warning" and "Overtime".
  - [x] **Schema:** Added `overtimeMinutes` to `Bookings` for reporting.
- [x] **Service Reviews:**
  - [x] **Settings:** Added `serviceReview` settings (Subject, Enabled).
  - [x] **Logic:** Auto-send review request email when booking is `completed`.

### 14. Phase 2 Enhancements (Reviews & POS)

- [x] **Review System:**
  - [x] **Task:** `sendBookingEmailTask` sends review request after completion.
  - [x] **Page:** Create `/reviews/new` page for customer feedback.
  - [x] **Logic:** Validate `bookingId` and prevent duplicate reviews.
- [x] **POS Improvements:**
  - [x] **Visual Overtime:**
    - [x] UI: Add red border/badge to `POSBookingList` cards.
    - [x] Logic: 5-minute warning toast and Overtime toast.
    - [x] Backend: Calculate and save `overtimeMinutes` in `updateStatusHistory`.
  - [x] **Split Staff:**
    - [x] Schema: Add `serviceDetails` array to `Bookings` collection.
    - [x] UI: Update `CheckInModal` to allow per-service staff assignment.
    - [x] Logic: Save split staff assignments to backend.

### 15. Customer 360 & EMR Compliance

- [x] **Customer Profile 360:**
  - [x] **Backend:** Created `TreatmentCourses`, `TreatmentRecords`, `BeautyJourneys` collections.
  - [x] **UI:** Implemented `CustomerProfile360Field` for Payload Admin.
  - [x] **Dashboard:** Created custom Staff Dashboard at `/dashboard/customers/[id]`.
- [x] **EMR Compliance:**
  - [x] **Audit:** Conducted Modular Monolith & EMR Standards audit.
  - [x] **Settings:** Created `ClinicalSettings` Global Config (Locking, Signatures).
  - [x] **Security:** Implemented "Record Locking" (24h rule) via `beforeChange` hook.

### 16. Phase 4: Launch Prep & Testing (Current)

- [x] **Data Seeding:**
  - [x] Script: `src/scripts/seed-navigation-standalone.ts` (Header/Footer Menus).
  - [x] Execution: Populated Navigation global.
- [x] **Content Audit:**
  - [x] Script: `src/scripts/audit-content.ts`.
  - [x] Verification: Confirmed content status with user.
- [x] **Backend Logic Testing:**
  - [x] **Booking Flow:** Verified via `src/scripts/test-booking-flow.ts` (Create, Notify).
  - [x] **POS Flow:** Verified via `src/scripts/test-pos-flow.ts` (Order, Stock Deduction).
- [x] **Mobile Config:**
  - [x] Added `viewport` export to `app/(website)/layout.tsx`.
- [ ] **Performance:**
  - [ ] Run Lighthouse Audit.

### 17. Support Center Enhancements (Internal Chat & External Support)

- [x] **Internal Chat:**
  - [x] **Schema:** Updated `InternalChats` with `type` (direct, group, department) and `department` fields.
  - [x] **Staff:** Added `department` field to `Staff` collection.
  - [x] **API:** Created `/api/support/internal-chat/group` for creating group/department chats.
  - [x] **UI:** Updated `AgentInbox` to support Group/Department chat creation and filtering.
  - [x] **Logic:** Implemented department-based access (Users in same department see department chats).
- [x] **External Integrations (Zalo & Email):**
  - [x] **Zalo:** Implemented `ZaloAdapter` and Webhook Receiver (`/api/webhooks/zalo`).
  - [x] **Email:** Implemented Ticket Reply API (`/api/support/tickets/reply`) using `payload.sendEmail`.
  - [x] **UI:** Updated `AgentInbox` to support replying to Contact Tickets via Email.
  - [x] **Data:** Updated `ContactSubmissions` to track reply history.
- [x] **Deployment:**
  - [x] Configure `.env.production`.
  - [ ] Deploy to Vercel.

### 17. Admin Detail Pages (Next Phase)

**Objective:** Replace Payload Admin UI with custom Next.js pages for daily operations.

- [x] **Plan:** Create `docs/ADMIN-DETAIL-PAGES-PLAN.md`.
- [x] **Phase 1: Catalog (Services & Products)**
  - [x] `webapp/services/[id]`
  - [x] `webapp/products/[id]`
- [x] **Phase 2: Operations (Bookings & Customers)**
  - [x] `webapp/bookings/[id]`
  - [x] `webapp/customers/[id]`
- [x] **Phase 3: Testing & QA (CRITICAL)**
  - [x] **RBAC Verification:** Ensure `[module]:[resource]:read` permissions are enforced.
  - [x] **Search Integration:** Verify Global Search results link to correct `/webapp/.../[id]` pages (No 404s).
  - [x] **Cross-Linking:** Verify links from List Pages -> Detail Pages work.

### 18. EMR Safety & Prescriptions (Medical Compliance)

- [x] **Safety:**
  - [x] **Schema:** Added `contraindications` to `Services` and `isInternal` flag.
  - [x] **Logic:** Implemented `checkContraindications` hook for `Bookings` and `TreatmentRecords`.
  - [x] **Validation:** Blocks booking/treatment if patient has conflicting medical history.
- [x] **Prescriptions:**
  - [x] **Schema:** Added `prescriptions` array to `TreatmentRecords`.
  - [x] **Products:** Added `isInternal` flag to `Products` for medical-only items.
- [x] **Access Control:**
  - [x] **Logic:** Updated `Services` and `Products` access control to hide internal items from public API.

---

## ✅ COMPLETED (November)

- [X] **Architecture:** Defined Modular Monolith strategy.
- [X] **Planning:** Created `IMPLEMENTATION-GUIDE-BOOKING-ORDER.md`.
- [X] **Migration:** Analyzed `smartmeal-source` for POS logic.
- [x] **Email System:**
  - [x] Config: Setup Email Adapter (Mock/Dev).
  - [x] Content: Create `TreatmentInstructions` (Pre/Post care).
  - [x] Logic: `afterChange` hook on Bookings to trigger emails.
- [x] **Performance & UX Enhancements:**
  - [x] **Image Optimization:**
    - [x] Config: Update `next.config.mjs` for 4K/Retina support (`deviceSizes`, `formats`).
    - [x] CMS: Add `enableHighQuality` setting in `GeneralSettings`.
    - [x] CMS: Add `desktop` (1920px) and `ultra` (2560px) image sizes in `Media` collection.
    - [x] Frontend: Apply `quality={90}` and responsive `sizes` to `MediaGallery`.
  - [x] **Loading States:**
    - [x] Component: Create reusable `Skeleton` component.
    - [x] Page: Implement `loading.tsx` for Gallery page.
    - [x] Page: Implement `loading.tsx` for Services page.
    - [x] Page: Implement `loading.tsx` for Products page.
    - [x] Component: Add `ServiceCardSkeleton` and `ProductCardSkeleton`.
    - [x] Optimization: Apply `quality={90}` and `sizes` to `ServiceCard`, `ProductCard`, `Hero`, `HeroSlider`.

### 12. Module Management & Settings Refactor

- [x] **Settings UI:** Refactor `SettingsForm` to use URL parameters (`?tab=...`).
- [x] **Module Separation:** Extract "Modules" configuration to a dedicated page (`/webapp/modules`).
- [x] **Module Settings:** Implement specific settings UI for each module (HR, Inventory, Marketing, EMR).
- [x] **Navigation:** Add "Modules" to the main sidebar under "System".
- [x] **Medical Spa Config:** Add `facilityType` (Spa/Medi-Spa) to `ModuleConfig`.

### 13. Testing & Deployment Checklist

**Pre-Deployment Checks:**

- [x] **Build Verification:** Run `npm run build` and ensure 0 errors.
- [x] **Type Safety:** Run `npm run type-check` (if available) or verify no TypeScript errors in VS Code.
- [x] **Environment Variables:** Verify `.env` contains all necessary keys (PAYLOAD_SECRET, MONGODB_URI, NEXTAUTH_SECRET).
- [x] **Vercel Token:** Ensure Vercel token is configured for deployment (see `docs/Deployment/DEPLOYMENT.md`).
- [x] **Database Indexes:** Ensure MongoDB indexes are created for frequently queried fields (e.g., `bookings.startTime`, `customers.phone`).

**Functional Testing:**

- [x] **Module Toggling:**
    - [x] Disable "EMR Module" -> Verify "Clinical & EMR" settings are hidden.
    - [x] Enable "Inventory Module" -> Verify "Inventory" settings are visible.
- [x] **Settings Persistence:**
    - [x] Change a setting (e.g., Site Name) -> Save -> Refresh -> Verify value persists.
    - [x] Change a module setting (e.g., Facility Type) -> Save -> Refresh -> Verify value persists.
- [x] **Navigation:**
    - [x] Click "Modules" in sidebar -> Verify correct page loads.
    - [x] Click "Settings" in sidebar -> Verify correct page loads.
- [x] **Role Access:**
    - [x] Login as `admin` -> Verify access to Settings and Modules.
    - [x] Login as `staff` -> Verify NO access to Settings and Modules.
- [x] **Commission & Tips Logic:**
  - [x] Unit Tests: `tests/unit/commission-tips.test.ts` (7/7 Passed).
  - [x] Build Verification: `npm run build` (Passed).

### 14. AI & System Health (New)

- [x] **System Status Dashboard:**
  - [x] UI: Create `/admin/system-status` page.
  - [x] Logic: Real-time checks for DB Latency, OpenAI, Gemini, and Internal API.
- [x] **AI Configuration:**
  - [x] Settings: Add granular model selection (OpenAI Model vs Gemini Model).
  - [x] Testing: Add "Test Connection" button in CMS Global Settings.
  - [x] Logic: Implement Fallback Service (Primary -> Secondary provider).
- [x] **AI Context & Features:**
  - [x] **Context:** Inject Brand Identity, Static Pages, and Marketing Assets (Products, Coupons, Blogs).
  - [x] **Chat:** Add "Download Transcript" feature.
  - [x] **SEO:** Create `/llm.txt` and update `robots.txt`.
  - [x] **Persistence:** Persist OpenAI Thread ID in Chat Sessions.
  - [x] **Identity:** Resolve Agent Name (IVY Assistant vs Staff).
- [x] **Build Stability:**
  - [x] Fix: Resolve all TypeScript errors in `IntegrationSettings` and `BookingListClient`.
  - [x] Verify: `npm run build` passes successfully.

**Post-Deployment:**

- [x] **Smoke Test:** Log in, view dashboard, create a test booking. (Verified via `src/scripts/test-booking-flow.ts`)
- [ ] **Logs:** Check server logs for any startup errors.

### 17. Treatment Packages (New Feature)

- [x] **Backend:**
  - [x] **Schema:** Update `Services` (isOutcomeBased, isCombo).
  - [x] **Schema:** Update `TreatmentCourses` (payoutStatus, redeem endpoint).
  - [x] **Logic:** Implement `createPackageOnOrder` hook.
  - [x] **Logic:** Implement `deductPackageSession` hook on Booking completion.
- [x] **Admin UI:**
  - [x] **Builder:** Create `PackageBuilder` component.
  - [x] **Config:** Register view in `payload.config.ts`.
- [x] **Customer UI:**
  - [x] **Profile:** Update `CustomerProfileView` to display packages.
  - [x] **Redemption:** Create `RedeemSessionModal`.
  - [x] **Booking:** Add "Redeem Package" flow in Booking Wizard.

### 18. Inventory & Sales Refactor (Completed)

- [x] **Architecture:** Consolidate Inventory into `Sales` module.
- [x] **Refactor:** Remove `InventoryItems` collection, merge into `Products`.
- [x] **Stock:** Update `StockLevels` and `StockMovements` to reference `Products`.
- [x] **Logic:** Update `syncProductStock` hook for real-time stock tracking.
- [x] **Frontend:** Update Inventory Management UI to use `Products`.

### 19. Marketing & Ecommerce (Phase 4)

- [x] **Marketing Architecture:**
  - [x] Create `MarketingTemplates` collection.
  - [x] Update `Coupons` & `Campaigns` for smart channels.
- [x] **Ecommerce Architecture:**
  - [x] Create `PaymentMethods` & `ShippingMethods` collections.
  - [x] Update `Orders` schema for dynamic payment/shipping.
  - [x] Update `CheckoutPage` for dynamic configuration.
  - [x] Create seeding script for default data.

### 20. Campaign Management (Advanced)

- [x] **Analysis & Design:**
  - [x] Create `docs/DOCS_MODULE_MARKETING_CAMPAIGNS.md` (Architecture).
- [x] **Backend Implementation:**
  - [x] **Schema:** Update `Campaigns` with `targetAudience`, `manualList`, `stats`.
  - [x] **Schema:** Create `CampaignLogs` for message delivery tracking.
  - [x] **Config:** Register collections in `payload.config.ts`.
  - [x] **Build:** Verify compilation (`npm run build`).
- [x] **Execution Logic:**
  - [x] **Action:** Implement `executeCampaign` for Push Notifications.
  - [x] **Targeting:** Implement `all`, `vip`, `manual` audience resolution.
  - [x] **API:** Create `/api/marketing/campaigns/[id]/send` endpoint.



### 21. Feedback 2 Implementation (Dec 13, 2025)

- [x] **Booking/Order Notes:** Add clientNote and staffNote fields.
- [x] **Booking Modal:** Add **Date of Birth (DOB)** field.
- [x] **Booking Colors:** Standardize status colors (Pending: Pink, Checked-in: Yellow, Completed: Tiffany Blue).
- [x] **WebApp Menu:** Create WebAppMenu Global and integrate into Sidebar.
- [x] **Priorities:** Add orderPriority to Staff and Categories.
- [x] **Notifications:** Create NotificationTemplates collection.

### 22. Automation & Workflow Engine (New)

- [x] **Backend Infrastructure:**
  - [x] **Registry:** Create `ActionRegistry` for dynamic action loading.
  - [x] **Engine:** Implement `WorkflowEngine` (Orchestrator).
  - [x] **Actions:** Implement Core Actions (`log`, `send_email`, `noop`).
  - [x] **Converter:** Implement `convertWorkflowToPlan` (UI -> Execution).
  - [x] **Trigger:** Implement `handleEventTrigger` and `triggerAutomation` hook.
  - [x] **Integration:** Add hook to `Bookings` collection.
  - [x] **Build:** Verify compilation (`npm run build`).
- [x] **Business Logic Expansion:**
  - [x] **Action:** Implement `booking.update_status` (Status transitions).
  - [x] **Action:** Implement `notification.create` (Internal alerts).
  - [x] **Action:** Implement `zalo.send_message` (Zalo OA integration).
  - [x] **Registry:** Centralize registration in `registerAllActions`.
- [x] **Frontend Builder:**
  - [x] **Components:** Create `ActionNode` for React Flow.
  - [x] **Panel:** Create Action Configuration Panel.
  - [x] **UI:** Add configuration forms for Booking, Notification, and Zalo actions.
  - [x] **Logic:** Implement Save/Load of workflow state.

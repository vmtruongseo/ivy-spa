# IMPLEMENTATION TODOS - PHASE 4 (LAUNCH PREP & INTELLIGENCE)

**Focus:** Content Entry, Frontend Integration, Deployment, & Advanced Support Features
**Status:** Active
**Start Date:** November 26, 2025

> 📚 **Reference Documentation:**
> - **Architecture:** `Project_Plan/analysis/MASTER-ARCHITECTURE-AND-REFACTORING-PLAN.md`
> - **Support Module:** `docs/DOCS_MODULE_AI_CHATBOT.md`
> - **Status:** `PROJECT-STATUS-CURRENT.md`

---

## 🧭 MODULE: CORE (Navigation & Settings)

**Goal:** Dynamic menus manageable via CMS.

- [x] **Collection:** Create `src/modules/core/collections/Navigation.ts`.
    - [x] Fields: `title`, `location` (header/footer), `items` (recursive).
- [x] **Content:** Populate "Main Header" and "Footer" menus in CMS.
- [x] **Frontend:** Update `Header` component to fetch `Navigation` (location: 'header').
- [x] **Frontend:** Update `Footer` component to fetch `Navigation` (location: 'footer-*').

## 🎨 MODULE: CONTENT (Final Polish)

**Goal:** Ensure all pages render correctly with dynamic data.
**Audit Report:** `docs/CONTENT-AUDIT-REPORT-2025-11-26.md`

- [x] **Services:** Audit content (User verified import).
- [x] **Blogs:** Audit content (User verified import).
- [x] **Team:** Audit content (User verified import).
- [x] **SEO:** Configure `seoPlugin` in `payload.config.ts` with global defaults.

## 🤖 MODULE: CUSTOMER SUPPORT (Omnichannel & Intelligence)

**Goal:** Complete Zalo integration and advanced analytics.

- [x] **Zalo Integration:**
    - [x] **Webhook:** Create `/api/webhooks/zalo` to receive messages.
    - [x] **Adapter:** Implement `ZaloAdapter` to normalize messages.
    - [x] **Mapping:** Map Zalo User ID to `ChatSession`.
- [x] **Unified View:** Verify Zalo messages appear in `AgentInbox`.
- [x] **Journey Tracker:** Inject Chat Summaries into Customer Timeline.
- [x] **Analytics:** Build "Support Performance" report (Response Time, Resolution Rate).

## 🧪 TESTING & QA

**Goal:** Bug-free experience for launch.

- [x] **Booking Flow:** Test full flow (Verified via `src/scripts/test-booking-flow.ts`).
- [x] **POS Flow:** Test full flow (Verified via `src/scripts/test-pos-flow.ts`).
- [x] **Mobile:** Verify responsive layout (Viewport configured).
- [ ] **Performance:** Run Lighthouse audit (Target > 90).

## 🚀 DEPLOYMENT

**Goal:** Live on Vercel.

- [x] **Environment:** Verify `.env.production` variables.
    - [x] `MONGODB_URI`
    - [x] `PAYLOAD_SECRET`
    - [x] `NEXT_PUBLIC_SERVER_URL`
- [x] **Build:** Run `npm run build` one last time.
- [ ] **Database:** Ensure MongoDB Atlas IP whitelist includes Vercel.

---

## ✅ COMPLETED (Phases 1-3)

- [x] **Core:** Auth, Users, Media, RBAC.
- [x] **Service Ops:** Bookings, Staff, Services, Medical Records.
- [x] **Sales:** Orders, POS, Inventory.
- [x] **CRM:** Customers, Beauty Journeys, Loyalty.
- [x] **Marketing:** Coupons.
- [x] **Analytics:** Reports.

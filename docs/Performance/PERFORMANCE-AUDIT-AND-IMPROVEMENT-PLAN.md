# 🚀 Detailed Performance Audit & Optimization Strategy - IVY Beauty & Spa

**Date:** November 26, 2025
**Version:** 2.0 (Detailed)
**Scope:** Database Indexing, Backend Tuning, Frontend Optimization, Maintenance Automation

---

## 1. 🗄️ Database Indexing Strategy (MongoDB)

The most critical performance bottleneck for a multi-location system like IVY Spa is database read performance. Below is the **Mandatory Indexing Checklist** for every collection.

**Global Rule:** Since this is a multi-location system, almost ALL queries should include `location` as the first part of a compound index.

### 🔴 Critical Collections (High Volume / Frequent Access) - ✅ COMPLETED

| Collection | Common Query Patterns | Recommended Indexes (Compound) | Reason |
| :--- | :--- | :--- | :--- |
| **Bookings** | Dashboard Calendar, Customer History, Staff Schedule | 1. `{ location: 1, startTime: 1 }`<br>2. `{ customer: 1, startTime: -1 }`<br>3. `{ staff: 1, startTime: 1 }`<br>4. `{ status: 1 }` | 1. Speeds up "Today's Bookings" & Calendar views.<br>2. Speeds up "Customer History" lookup.<br>3. Speeds up "Staff Schedule" checks. |
| **Orders** | Sales Reports, Customer Purchase History | 1. `{ location: 1, createdAt: -1 }`<br>2. `{ customer: 1, createdAt: -1 }`<br>3. `{ status: 1 }` | 1. Critical for Daily Revenue & Sales Reports.<br>2. Fast lookup of past purchases at POS. |
| **Customers** | POS Search (Phone/Name), Check-in | 1. `{ phone: 1 }` (Unique)<br>2. `{ email: 1 }`<br>3. `{ name: "text", phone: "text" }` | 1. Instant lookup by phone number (primary key).<br>2. Text index allows fuzzy search in POS. |
| **StockLevels** | Inventory Management, POS Stock Check | 1. `{ location: 1, product: 1 }` (Unique)<br>2. `{ quantity: 1 }` | 1. Ensures fast stock check during checkout.<br>2. Quickly find "Low Stock" items. |
| **StockMovements** | Inventory Reports, Audit Trail | 1. `{ location: 1, createdAt: -1 }`<br>2. `{ product: 1, createdAt: -1 }` | 1. Critical for "Inventory History" reports. |
| **Notifications** | User Inbox, Bell Icon | 1. `{ recipient: 1, read: 1, sentAt: -1 }` | 1. Speeds up "Unread Count" query (runs on every page load). |

### 🟠 High Priority Collections (Reference Data) - ✅ COMPLETED

| Collection | Common Query Patterns | Recommended Indexes | Reason |
| :--- | :--- | :--- | :--- |
| **Products** | POS Menu, Category Filtering | 1. `{ category: 1, name: 1 }`<br>2. `{ barcode: 1 }`<br>3. `{ sku: 1 }` | 1. Speeds up category switching in POS.<br>2. Barcode scanner lookup. |
| **Services** | Booking Menu, Website Listing | 1. `{ category: 1, name: 1 }`<br>2. `{ slug: 1 }` | 1. Website category pages.<br>2. SEO friendly URLs. |
| **Rosters** | Staff Availability, Payroll | 1. `{ location: 1, date: 1 }`<br>2. `{ staff: 1, date: 1 }` | 1. Checking "Who is working today?".<br>2. Calculating staff hours. |
| **Expenses** | Financial Reports | 1. `{ location: 1, date: -1 }`<br>2. `{ category: 1 }` | 1. Monthly P&L reports. |

### 🟡 Medium Priority (Content & Config) - ✅ COMPLETED

| Collection | Recommended Indexes | Reason |
| :--- | :--- | :--- |
| **Users** | `{ email: 1 }`, `{ roles: 1 }` | Login & Auth checks. |
| **Coupons** | `{ code: 1 }` (Unique), `{ expiryDate: 1 }` | Validation at checkout. |
| **Blogs** | `{ slug: 1 }`, `{ category: 1, publishedDate: -1 }` | Blog listing pages. |

---

## 2. ⚙️ Backend Fine-Tuning (PayloadCMS & Next.js) - ✅ COMPLETED

### A. PayloadCMS Config (`payload.config.ts`)

1.  **Rate Limiting:**
    *   **Current:** Default (often too permissive or disabled).
    *   **Tuning:** Enable strict rate limiting for `/api/users/login` to prevent brute force.
    ```typescript
    rateLimit: {
      trustProxy: true,
      window: 15 * 60 * 1000, // 15 mins
      max: 100, // limit each IP to 100 requests per window
    }
    ```

2.  **GraphQL Disable:**
    *   **Tuning:** If the frontend ONLY uses REST API (which seems to be the case), disable GraphQL to reduce memory footprint and startup time.
    ```typescript
    graphQL: { disable: true }
    ```

3.  **Localization Overhead:**
    *   **Tuning:** Ensure `fallback: true` is set correctly so queries don't fail if a translation is missing, but be aware it adds a slight overhead.

4.  **Image Resizing (Sharp):**
    *   **Tuning:** Pre-define ONLY the image sizes used in the UI (e.g., `thumbnail: 300px`, `card: 600px`, `hero: 1200px`). Do not generate unnecessary sizes to save disk space/build time.

### B. Database Connection (`.env` / Connection String)

1.  **Connection Pooling:**
    *   **Issue:** Serverless functions (Vercel) can exhaust DB connections.
    *   **Tuning:** Append `?maxPoolSize=10` to your MongoDB URI for serverless environments.
    *   **Better:** Use **MongoDB Atlas Data API** or **Proxy** (like PgBouncer but for Mongo) if hitting connection limits.

### C. Next.js Config (`next.config.mjs`)

1.  **Output Mode:**
    *   **Tuning:** Use `output: 'standalone'` for Docker deployments (Self-hosted) to drastically reduce container size.

2.  **Logging:**
    *   **Tuning:** Configure `logging: { fetches: { fullUrl: true } }` in dev to debug duplicate fetches, but ensure it's minimal in prod.

---

## 3. 🧹 Maintenance & Automation Features - ✅ COMPLETED

To keep the system performant over years of operation, implement these automated tasks:

### A. Auto-Archiving (Data Retention Policy) - ✅ COMPLETED

*   **Feature:** **"Archive Old Data" Cron Job**
*   **Target:** `Notifications`.
*   **Logic:**
    *   Delete `Notifications` older than 60 days.
*   **Implementation:** Implemented `archiveNotificationsTask` in `src/modules/core/tasks/archiveNotificationsTask.ts` and registered in `payload.config.ts`.

### B. Image Cleanup - ✅ COMPLETED

*   **Feature:** **"Orphaned Media" Scanner**
*   **Problem:** Uploading an image but then deleting the product leaves the image file.
*   **Logic:** Scan `Media` collection. If an image is NOT referenced by any Product/Service/Blog/Staff, mark for deletion.
*   **Implementation:** Created `src/modules/core/tasks/cleanupOrphanedMediaTask.ts` and registered in `payload.config.ts`.
    *   **Note:** Currently scans `Products`, `Services`, `Blogs`, `Staff`. Does NOT scan Rich Text fields (complex).
    *   **Action:** Marks `markedForDeletion: true` instead of immediate delete for safety.

### C. Customer Data Hygiene - ✅ COMPLETED

*   **Feature:** **"Duplicate Customer" Detector & Merge Tool**
*   **Logic:**
    *   **Detection:** Endpoint `/api/customers/duplicates` aggregates customers by Phone and Email to find duplicates.
    *   **Merge:** Endpoint `/api/customers/merge` merges Source customer into Target customer.
        *   Reassigns: Bookings, Orders, BeautyJourneys, Reviews, SignedConsents, TreatmentRecords, TreatmentCourses.
        *   Merges: Loyalty Points, Notes, and missing profile fields (Email, DOB, Address, Gender).
        *   Deletes: Source customer after successful merge.
*   **Implementation:** Created `src/modules/crm/endpoints/merge-customers.ts` and `src/modules/crm/endpoints/find-duplicates.ts`. Registered in `Customers` collection.

---

## 4. ⚡ Frontend Performance Checklist (Detailed) - ✅ COMPLETED

### A. Component Architecture - ✅ COMPLETED

- [x] **Sidebar & Header:** Verified `Header` receives data from Server Component (`layout.tsx`). `Sidebar` is Client Component but lightweight.
- [x] **Icons:** Uses `lucide-react` standard imports (tree-shakeable).
- [x] **Toasts:** Verified `Toaster` is only mounted ONCE in `Providers`.

### B. Data Fetching (SWR vs Server Actions) - ✅ COMPLETED

- [x] **Dashboard:** Currently uses Server Components (`await payload.find(...)`). This is GOOD for SEO and initial load.
- [x] **POS:** Currently uses `useSWR` or `useEffect`.
    *   **Optimization:** `useSWR` handles caching automatically.
    *   **Prefetching:** Implemented prefetching for `/api/pos/items`, `/api/categories`, `/api/staff` in `Sidebar.tsx` on hover.

### C. Bundle Analysis - ✅ COMPLETED

- [x] **Action:** Run `npm run build` with `ANALYZE=true`.
- [x] **Target:** Look for large libraries like `moment.js` (replace with `date-fns`), `lodash` (use native ES6), or heavy rich-text editors loaded on initial paint.
  * **Result:** Analysis report generated in `.next/analyze/`.
  * **Findings:** Largest chunks are ~700KB (Vendor). No obvious massive libraries like `moment.js` found (project uses `date-fns`).

---

## 5. 📊 Monitoring & Alerting Plan

1.  **Slow Query Log:** Enable MongoDB Atlas "Performance Advisor" to alert on queries taking > 100ms.
2.  **Vercel Analytics:** Enable "Speed Insights" to track real-user Core Web Vitals (LCP, CLS, INP).
3.  **Error Tracking:** Integrate **Sentry** to catch frontend crashes and backend 500 errors with full stack traces.

---

**Next Steps:**
1.  **DB Admin:** Execute the "Critical" indexes immediately via MongoDB Compass or Atlas.
2.  **Dev Team:** Review `payload.config.ts` to apply rate limiting and disable GraphQL.
3.  **Dev Team:** Implement the "Archive Notifications" cron job.

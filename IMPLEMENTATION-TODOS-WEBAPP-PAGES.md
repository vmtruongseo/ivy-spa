# 📝 Implementation Todos: WebApp Pages & Collections

**Parent Doc:** `docs/WEBAPP-PAGES-ANALYSIS-AND-PLAN.md`
**Status:** Active
**Priority:** High

---

## 1. 🧱 Backend: Create Missing Collections

*These collections are required for the new Sidebar items.*

- [X] **Operations**

  - [X] Create `Rooms` collection (Name, Capacity, Location, Status).
  - [X] Create `ConsentForms` collection (Title, Content/Template, Version, Required).
- [X] **CRM & EMR**

  - [X] Create `Memberships` collection (Name, Price, Duration, Benefits).
  - [X] Create `LoyaltyPoints` collection (Customer, Points, Type, Reason, OrderID).
  - [X] Create `Prescriptions` collection (Customer, Doctor, Medications, Notes).
- [X] **Catalog & Content**

  - [X] Create `Categories` collection (Name, Slug, Parent, Type).
  - [X] Create `Posts` (Blogs) collection (Title, Content, Author, Category, Tags).
  - [X] Create `Media` collection (File, Alt, Caption).
  - [X] Create `Videos` collection (Title, URL, Provider, Duration).
  - [X] Create `Galleries` collection (Title, Images).
  - [X] Create `FAQs` collection (Question, Answer, Category).
- [X] **Marketing**

  - [X] Create `Promotions` collection (Name, Type, Discount, StartDate, EndDate).
- [X] **Finance**

  - [X] Create `Invoices` collection (Order, Customer, Amount, Status, DueDate).
  - [X] Create `Payments` collection (Invoice, Amount, Method, TransactionID).
  - [X] Create `Transactions` collection (Type, Amount, Source, Reference).
  - [X] Create `CashDrawers` collection (Staff, Location, OpeningBalance, ClosingBalance).
- [X] **Support**

  - [X] Create `Tickets` collection (Subject, Customer, Status, Priority, AssignedTo).

---

## 2. 🖥️ Frontend: Create List Pages (Standard CRUD)

*Implement `app/(webapp)/webapp/(general)/[collection]/page.tsx` using `ResourceListView`.*

### Operations

- [X] `webapp/operations/signed-consents`
- [X] `webapp/operations/rooms` (After backend)
- [X] `webapp/operations/consent-forms` (After backend)

### CRM & EMR

- [X] `webapp/crm/beauty-journeys`
- [X] `webapp/emr/records`
- [X] `webapp/emr/courses`
- [X] `webapp/crm/surveys`
- [X] `webapp/crm/memberships` (After backend)
- [X] `webapp/emr/prescriptions` (After backend)

### Catalog & Content

- [X] `webapp/services/packages`
- [X] `webapp/catalog/categories` (After backend)
- [X] `webapp/content/instructions` (New - Post-treatment guides)
- [X] `webapp/content/blogs` (After backend)
- [X] `webapp/content/media` (After backend)
- [X] `webapp/content/videos` (After backend)
- [X] `webapp/content/galleries` (After backend)
- [X] `webapp/content/faqs` (After backend)
- [X] `webapp/content/partners`

### Website Management (New)

- [X] `webapp/content/menus` (Navigation)
- [X] `webapp/content/pages` (Static Pages)
- [X] `webapp/content/home-slider` (Global Config)
- [X] `webapp/settings/notifications` (New - Email Templates)

### Marketing

- [X] `webapp/marketing/reviews`
- [X] `webapp/marketing/coupons`
- [X] `webapp/marketing/vouchers`
- [X] `webapp/marketing/campaigns`
- [X] `webapp/marketing/popups`
- [X] `webapp/marketing/promotions` (After backend)

### Staff & HR

- [X] `webapp/staff` (Staff List)
- [X] `webapp/staff/shifts`
- [X] `webapp/staff/attendance-manager`
- [X] `webapp/staff/leave-requests`

### Finance & Inventory

- [X] `webapp/inventory` (Stock Levels)
- [X] `webapp/inventory/purchase-orders`
- [X] `webapp/finance/expenses`
- [X] `webapp/commission`
- [X] `webapp/tips`
- [X] `webapp/finance/invoices` (After backend)
- [X] `webapp/finance/payments` (After backend)
- [X] `webapp/finance/transactions` (After backend)
- [X] `webapp/finance/cash-drawers` (After backend)

### AI & Automation

- [X] `webapp/ai/knowledge-base`
- [X] `webapp/ai/costs`
- [X] `webapp/ai/sync-history`

### Support

- [X] `webapp/support/sessions`
- [X] `webapp/support/canned-responses`
- [X] `webapp/support/channels`
- [X] `webapp/support/kanban` (Tickets - After backend)

---

## 3. 📊 Frontend: Create Dashboards & Complex Views

*Custom UI implementation required.*

- [X] **Marketing Overview** (`webapp/marketing`)
- [X] **Finance Overview** (`webapp/finance`)
- [X] **Support Inbox** (`webapp/support/inbox`)
- [X] **My Tasks** (`webapp/my-tasks`)
- [X] **My Earnings** (`webapp/my-earnings`)
- [X] **My Attendance** (`webapp/staff/attendance`)

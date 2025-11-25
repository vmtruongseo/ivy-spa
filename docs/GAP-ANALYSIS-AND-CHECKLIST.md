# 📉 GAP ANALYSIS & IMPLEMENTATION CHECKLIST

**Date:** November 25, 2025
**Reference:** `ROLE-PERMISSION-MATRIX.md` & `Webapp-feature-list.csv`
**Status:** Actionable Plan

---

## 1. 🔍 GAP ANALYSIS (PHÂN TÍCH CHÊNH LỆCH)

### 1.1. User Roles & Permissions (HR Module)
*   **Current:** `Users` collection has basic roles (`admin`, `manager`, `receptionist`, `staff`).
*   **Gap:**
    *   Missing distinction between **Super Manager** (Global) and **Branch Manager** (Local).
    *   Missing `branch` field in `Users` to bind staff/managers to a specific location.
    *   Missing `Roster` (Schedule) and `Commission` tracking.

### 1.2. Inventory Management (Multi-Branch)
*   **Current:** `Products` collection exists (Retail).
*   **Gap:**
    *   No **Consumables** management (Nguyên liệu tiêu hao).
    *   No **Stock Level** per branch (Currently `Products` might have a single `stock` field or none).
    *   No **Inbound/Outbound** workflows (`PurchaseOrder`, `StockTransfer`, `GoodsReceipt`).
    *   No **Supplier** management.

### 1.3. Finance & Reporting
*   **Current:** Basic Booking/Order data exists.
*   **Gap:**
    *   No **Expense** management (Petty Cash, OpEx).
    *   No **P&L** (Profit & Loss) reporting.
    *   No **Cash Flow** tracking (Cash drawer management).

### 1.4. Interfaces (Frontend)
*   **Current:** POS (Sales), Dashboard (Booking List).
*   **Gap:**
    *   **Super Manager Dashboard:** Global view, Financial Reports.
    *   **Branch Manager Dashboard:** Inventory alerts, Staff schedule, Approval queue.
    *   **Staff Portal:** Mobile view for schedule & commission.

---

## 2. ✅ IMPLEMENTATION CHECKLIST (TODOS)

### PHASE 1: CORE DATA STRUCTURE UPDATES (Backend)

#### 1.1. Enhance User & Role System
- [x] **Update `Users` Collection:**
    - [x] Add `branch` relationship (Many-to-One to `Locations`).
    - [x] Split `manager` role into `super-admin` and `branch-manager`.
    - [x] Add `salary_base` and `commission_rate` fields.
- [x] **Create `Rosters` Collection:**
    - [x] Fields: `staff`, `branch`, `date`, `shift` (Morning/Afternoon/Evening), `status`.

#### 1.2. Build Inventory Module
- [x] **Create `Suppliers` Collection:**
    - [x] Fields: `name`, `contact`, `products_supplied`.
- [x] **Create `InventoryItems` Collection:**
    - [x] Fields: `name`, `sku`, `type` (Retail/Consumable/Asset), `unit` (ml, g, pcs).
- [x] **Create `StockLevels` Collection:**
    - [x] Fields: `branch`, `item`, `quantity`, `min_threshold` (Alert level).
- [x] **Create `StockMovements` Collection:**
    - [x] Fields: `type` (Inbound/Outbound/Transfer/Adjustment), `from_branch`, `to_branch`, `items`, `status`.

#### 1.3. Build Finance Module
- [x] **Create `Expenses` Collection:**
    - [x] Fields: `branch`, `category` (Rent/Utilities/PettyCash), `amount`, `approved_by`, `receipt_image`.
- [x] **Create `CashDrawers` Collection:**
    - [x] Fields: `branch`, `staff`, `opening_balance`, `closing_balance`, `date`.

### PHASE 2: INTERFACE DEVELOPMENT (Frontend)

#### 2.1. Super Manager Dashboard (`/admin/dashboard`)
- [x] **Global Overview:** Map view of branches with live revenue.
- [x] **Financial Report:** Chart showing Revenue vs. Expenses (P&L).
- [x] **Inventory Control:** Centralized stock view & Transfer approval.

#### 2.2. Branch Manager Dashboard (`/manager/dashboard`)
- [x] **Branch Overview:** Daily revenue, Staff on duty.
- [x] **Inventory Tasks:** Low stock alerts, Create Purchase Request.
- [x] **Expense Approval:** Approve Petty Cash requests from Receptionist.

#### 2.3. Staff Portal (`/staff/portal`)
- [x] **My Schedule:** Calendar view of assigned shifts.
- [x] **My Commission:** List of completed services & estimated commission.

### PHASE 3: LOGIC & AUTOMATION

- [x] **Auto-Deduct Stock:**
    - [x] Hook: When `Order` is paid -> Deduct `Retail Product` from `StockLevel`.
    - [x] Hook: When `Booking` is completed -> Deduct `Consumable` based on Service BOM.
- [ ] **Commission Calculation:**
    - [ ] Cron Job/Hook: Calculate daily commission based on completed bookings. (Implemented in View)

---

## 3. 🚀 IMMEDIATE NEXT STEPS (PRIORITY)

1.  **Update `Users` collection** to support Multi-Branch logic.
2.  **Create `StockLevels`** to enable Inventory tracking.
3.  **Create `Expenses`** to start tracking costs.

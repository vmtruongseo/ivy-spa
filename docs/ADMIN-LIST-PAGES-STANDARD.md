# 📏 Admin List Pages Standard & Implementation Guide

**Status:** Draft
**Date:** November 28, 2025
**Objective:** Define a unified standard for all "List View" pages in the Admin WebApp to ensure consistency, usability, and security (RBAC).

---

## 1. 🎯 Core Requirements

Every "Collection List" page (e.g., Services, Products, Blogs, Customers, Bookings) must adhere to this layout structure:

### 1.1 The "Control Bar" (Top Row)
Must contain the following elements in a single responsive row:
1.  **Search Input:** Real-time or Debounced search (Text).
2.  **Filters:** Dropdowns for Status, Category, Date Range.
3.  **Sorting:** Dropdown (Newest, Oldest, A-Z, Z-A).
4.  **View Mode Toggles:** Icons to switch between:
    *   `List` (Compact Table)
    *   `Grid` (Card View - Best for Images/Services)
    *   `Kanban` (Optional - Best for Bookings/Tasks)
5.  **Primary Action:** "Create New" button (RBAC Protected).

### 1.2 The "Data View" (Main Content)
*   **Loading State:** Skeleton rows/cards (never a spinning loader overlay).
*   **Empty State:** Friendly illustration + "Create your first [Item]" button.
*   **Pagination:** Bottom right (Page X of Y | Previous / Next).
*   **Selection:** Checkboxes for Bulk Actions (Delete, Archive).

### 1.3 CRUD Actions (Per Item)
Every item must have a context menu (3-dot icon) or visible buttons:
*   **View/Edit:** Navigates to Detail Page.
*   **Quick Actions:** (e.g., "Approve", "Publish").
*   **Delete:** Requires confirmation modal (RBAC Protected).

### 1.4 RBAC Compliance (Security)
*   **Page Access:** User must have `[module]:[resource]:read`.
*   **Create Button:** Visible only if `[module]:[resource]:create`.
*   **Edit/Delete:** Visible only if `[module]:[resource]:update` / `delete`.

---

## 2. 🧩 Component Architecture

We will build a reusable `DataTable` wrapper using `shadcn/ui` and `@tanstack/react-table`.

### 2.1 Recommended Directory Structure
```
app/(webapp)/webapp/(general)/[resource]/
├── page.tsx                # Server Component (Data Fetching + RBAC Guard)
├── _components/
│   ├── list-view.tsx       # Client Component (State: Search, Filter, ViewMode)
│   ├── columns.tsx         # Table Column Definitions
│   ├── filter-bar.tsx      # Search & Filter UI
│   └── item-card.tsx       # Grid View Card Component
```

### 2.2 UI Layout Template
```tsx
// _components/list-view.tsx
'use client'

export function ResourceListView({ data, permissions }) {
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  
  return (
    <div className="space-y-6">
      {/* 1. Control Bar */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
        <div className="flex gap-2 flex-1 w-full">
          <SearchInput placeholder="Search..." />
          <FilterDropdown options={statusOptions} />
          <SortDropdown />
        </div>
        
        <div className="flex gap-2">
          <ViewModeToggle current={viewMode} onChange={setViewMode} />
          
          {permissions.canCreate && (
            <Button>Create New</Button>
          )}
        </div>
      </div>

      {/* 2. Data Display */}
      {viewMode === 'table' ? (
        <DataTable columns={columns} data={data} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {data.map(item => <ItemCard key={item.id} item={item} />)}
        </div>
      )}
      
      {/* 3. Pagination */}
      <Pagination totalPages={10} />
    </div>
  )
}
```

---

## 3. 🚀 Implementation Checklist per Module

### A. Catalog Module (Services, Products)
*   **View Modes:** Grid (Default - Image heavy), Table.
*   **Filters:** Category, Price Range, Active Status.
*   **Sorting:** Price (High/Low), Name.
*   **RBAC:** `catalog:services:*`, `catalog:products:*`.

### B. Marketing Module (Blogs, Promotions)
*   **View Modes:** Grid (Article Preview), Table.
*   **Filters:** Author, Publish Date, Status (Draft/Published).
*   **Sorting:** Published Date.
*   **RBAC:** `marketing:posts:*`.

### C. CRM Module (Customers)
*   **View Modes:** Table (Default - Data heavy), Grid (Avatar view).
*   **Filters:** Membership Tier, Last Visit, Total Spend.
*   **Sorting:** Name, Created At.
*   **RBAC:** `crm:customers:*`.

### D. Operations Module (Bookings, Orders)
*   **View Modes:** Table (Default), Kanban (Status Board).
*   **Filters:** Status (Pending/Confirmed), Date, Staff.
*   **Sorting:** Date/Time.
*   **RBAC:** `service:bookings:*`, `sales:orders:*`.

---

## 4. 💡 Additional Suggestions (Best Practices)

1.  **Bulk Actions:**
    *   Allow selecting multiple items to "Bulk Delete" or "Bulk Update Status".
    *   *UI:* When items selected, replace "Control Bar" with "Bulk Action Bar".

2.  **Export Data:**
    *   Add an "Export" button (CSV/Excel) for Managers/Admins.
    *   *RBAC:* `system:export:data`.

3.  **Quick Edit (Inline):**
    *   Allow editing simple fields (Status, Stock) directly in the Table view without opening the detail page.

4.  **Preserve State:**
    *   Sync Search/Filter/Page params to URL (`?page=1&status=active&view=grid`).
    *   Allows sharing links to specific filtered views.
    *   Restores state when navigating back.

5.  **Mobile Optimization:**
    *   On mobile, default to "Card View" (List) instead of a squashed Table.
    *   Hide complex filters inside a "Filter" drawer.

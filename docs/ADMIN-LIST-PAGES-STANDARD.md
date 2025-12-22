# 📏 Admin List Pages Standard & Implementation Guide

**Status:** Active
**Date:** December 20, 2025
**Objective:** Define a unified standard for all "List View" pages in the Admin WebApp to ensure consistency, usability, and security (RBAC).

> 📚 **See also:**
> *   `docs/WEBAPP-PAGES-ANALYSIS-AND-PLAN.md` - Full analysis of required pages and backend gaps.
> *   `IMPLEMENTATION-TODOS-WEBAPP-PAGES.md` - Checklist for execution.

---

## 1. 🎯 Core Requirements

Every "Collection List" page (e.g., Services, Products, Blogs, Customers, Bookings) must adhere to this layout structure:

### 1.1 The "Control Bar" (Top Row)

Must contain the following elements in a single responsive row:

| Element | Component | Description |
|---------|-----------|-------------|
| Search Input | `SearchInput` | Real-time debounced search (updates URL with `?query=`) |
| Filters | `Select` dropdown | Filter by Status, Category, Type (updates URL with `?type=`) |
| Sorting | Dropdown or Column Headers | Sort by Name, Date, Price, etc. (updates URL with `?sort=field` or `?sort=-field` for desc) |
| View Mode | Toggle buttons | Switch between `Grid` (cards) and `Table` (list) views |
| Primary Action | RBAC-protected button | "Create New" button (only visible with `create` permission) |

**Reusable Component:** `@/components/admin/ListControlBar.tsx`

```tsx
import ListControlBar from "@/components/admin/ListControlBar";

<ListControlBar
  searchPlaceholder="Search categories..."
  filterOptions={[
    { value: 'service', label: 'Service' },
    { value: 'product', label: 'Product' },
  ]}
  filterLabel="Type"
  filterParamName="type"
  sortOptions={[
    { value: 'name', label: 'Name A-Z' },
    { value: '-name', label: 'Name Z-A' },
    { value: '-createdAt', label: 'Newest' },
    { value: 'createdAt', label: 'Oldest' },
  ]}
  viewMode={viewMode}
  onViewModeChange={setViewMode}
  selectedCount={selectedItems.length}
  onClearSelection={() => setSelectedItems([])}
  onBulkDelete={handleBulkDelete}
>
  <Button>Create New</Button>
</ListControlBar>
```

**📱 Mobile Responsive Design:**
- On mobile (<640px), Filters and Sort are placed inside a bottom Sheet drawer
- View toggle simplified to icons only
- Bulk action bar becomes sticky at bottom

### 1.2 The "Data View" (Main Content)

| State | Implementation |
|-------|----------------|
| **Loading** | Skeleton rows/cards (never spinning overlay) |
| **Empty** | Friendly illustration + "Create your first [Item]" button |
| **Data** | Grid (cards) or Table view based on toggle |
| **Selection** | Checkboxes for bulk actions (Delete, Archive) |

**📱 Responsive Table:**
- Use `hidden sm:table-cell`, `hidden md:table-cell`, `hidden lg:table-cell` to hide columns on smaller screens
- Essential columns (Name, Actions) always visible

### 1.3 Table Column Sorting

Table headers should be sortable with visual indicators:

**Reusable Component:** `@/components/admin/SortableTableHeader.tsx`

```tsx
import SortableTableHeader from "@/components/admin/SortableTableHeader";

<TableHead>
  <SortableTableHeader field="name" label="Name" />
</TableHead>
<TableHead className="hidden sm:table-cell">
  <SortableTableHeader field="type" label="Type" />
</TableHead>
```

**Sort Behavior:**
- Click once: Sort ascending (URL: `?sort=field`)
- Click again: Sort descending (URL: `?sort=-field`)
- Click again: Clear sort

### 1.4 Pagination Bar (Bottom)

**Reusable Component:** `@/components/admin/ListPagination.tsx`

Features:
- **Items info:** "Showing 1 to 10 of 50 items"
- **Items per page:** Dropdown with options: 10, 25, 50, 100, All
- **Page navigation:** First, Previous, Page numbers, Next, Last buttons

```tsx
import ListPagination from "@/components/admin/ListPagination";

<ListPagination 
  totalPages={totalPages} 
  currentPage={currentPage}
  totalItems={totalDocs}
  itemsPerPage={limit}
  showingCount={data.length}
/>
```

**URL Parameters:**
- `?page=2` - Current page number
- `?limit=25` - Items per page
- `?limit=all` - Show all items (no pagination)

**📱 Responsive:** On mobile, page number buttons are hidden, showing only prev/next with current page info.

### 1.5 CRUD Actions (Per Item)

Every item must have a context menu (3-dot icon) or visible buttons:
*   **View/Edit:** Navigates to Detail Page.
*   **Quick Actions:** (e.g., "Approve", "Publish").
*   **Delete:** Requires confirmation modal (RBAC Protected).

### 1.6 RBAC Compliance (Security)
*   **Page Access:** User must have `[module]:[resource]:read`.
*   **Create Button:** Visible only if `[module]:[resource]:create`.
*   **Edit/Delete:** Visible only if `[module]:[resource]:update` / `delete`.

---

## 2. 🧩 Component Architecture

### 2.1 Recommended Directory Structure
```
app/(webapp)/webapp/(general)/[resource]/
├── page.tsx                # Server Component (Data Fetching + RBAC Guard)
├── _components/
│   ├── [Resource]List.tsx  # Client Component (State: Search, Filter, ViewMode)
│   ├── columns.tsx         # Table Column Definitions (optional)
│   └── item-card.tsx       # Grid View Card Component

components/admin/
├── ListControlBar.tsx      # Search, Filter, Sort, View Toggle, Bulk Actions
├── ListPagination.tsx      # Enhanced pagination with items per page
├── SortableTableHeader.tsx # Clickable sortable column headers
├── SearchInput.tsx         # Debounced search input
└── PageHeader.tsx          # Page title and action button
```

### 2.2 Server Component (page.tsx) Template

```tsx
// page.tsx - Server Component
import { getPayloadClient } from '@/lib/payload';
import ResourceList from './_components/ResourceList';
import PageHeader from '@/components/admin/PageHeader';

export default async function ResourcePage({
  searchParams,
}: {
  searchParams: Promise<{
    page?: string;
    query?: string;
    type?: string;
    sort?: string;
    limit?: string;
  }>;
}) {
  const params = await searchParams;
  const page = Number(params?.page) || 1;
  const query = params?.query || '';
  const typeFilter = params?.type || '';
  const sortParam = params?.sort || '-createdAt';
  const limitParam = params?.limit;
  const isShowAll = limitParam === 'all';
  const limit = isShowAll ? 1000 : (Number(limitParam) || 10);

  const payload = await getPayloadClient();

  // Build where clause
  const where: any = {};
  if (query) {
    where['or'] = [
      { 'name.vi': { like: query } },
      { 'name.en': { like: query } },
      { slug: { like: query } },
    ];
  }
  if (typeFilter) {
    where['type'] = { equals: typeFilter };
  }

  const result = await payload.find({
    collection: 'resources',
    limit,
    page: isShowAll ? 1 : page,
    depth: 1,
    sort: sortParam,
    where,
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Resources"
        description="Manage your resources"
        action={{
          label: "Add Resource",
          href: "/webapp/resources/new"
        }}
      />
      <ResourceList
        data={result.docs}
        totalPages={result.totalPages}
        currentPage={result.page || 1}
        totalItems={result.totalDocs}
        itemsPerPage={limit}
      />
    </div>
  );
}
```

### 2.3 Client Component (List) Template

```tsx
// _components/ResourceList.tsx
'use client'

import React, { useState } from 'react';
import ListPagination from "@/components/admin/ListPagination";
import ListControlBar from "@/components/admin/ListControlBar";
import SortableTableHeader from "@/components/admin/SortableTableHeader";

interface ResourceListProps {
  data: Resource[];
  totalPages: number;
  currentPage: number;
  totalItems: number;
  itemsPerPage: number;
}

export default function ResourceList({
  data,
  totalPages,
  currentPage,
  totalItems,
  itemsPerPage,
}: ResourceListProps) {
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [selectedItems, setSelectedItems] = useState<string[]>([]);

  return (
    <div className="space-y-6">
      <ListControlBar
        searchPlaceholder="Search..."
        filterOptions={[...]}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        selectedCount={selectedItems.length}
        onClearSelection={() => setSelectedItems([])}
        onBulkDelete={handleBulkDelete}
      />

      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Grid cards */}
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead><Checkbox /></TableHead>
              <TableHead><SortableTableHeader field="name" label="Name" /></TableHead>
              <TableHead className="hidden sm:table-cell">
                <SortableTableHeader field="type" label="Type" />
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>{/* Table rows */}</TableBody>
        </Table>
      )}

      <ListPagination 
        totalPages={totalPages} 
        currentPage={currentPage}
        totalItems={totalItems}
        itemsPerPage={itemsPerPage}
        showingCount={data.length}
      />
    </div>
  );
}
```

---

## 3. 🚀 Implementation Status

### A. Catalog Module
| Page | Grid | Table | Sorting | Filters | Bulk Actions | Status |
|------|------|-------|---------|---------|--------------|--------|
| Categories | ✅ | ✅ | ✅ Name, Type | Type | ✅ Delete | ✅ Done |
| Services | ✅ | ✅ | ✅ Name, Price | Category, Status | ✅ Delete | ✅ Done |
| Products | ✅ | ✅ | ✅ Name, Price | Category, Stock | ✅ Delete | ✅ Done |

### B. Content Module
| Page | Grid | Table | Sorting | Filters | Bulk Actions | Status |
|------|------|-------|---------|---------|--------------|--------|
| Blogs | ✅ | ✅ | ✅ Title, Date | Status | ✅ Delete | ✅ Done |
| Videos | ✅ | ✅ | ✅ Title, Date | Category | ✅ Delete | ✅ Done |
| Galleries | ✅ | ✅ | ✅ Title, Date | - | ✅ Delete | ✅ Done |
| FAQs | ✅ | ✅ | ✅ Question, Order | Category | ✅ Delete | ✅ Done |
| Instructions | ✅ | ✅ | ✅ Title | Type | ✅ Delete | ✅ Done |
| Pages | - | ✅ | ✅ Title, Slug | - | ✅ Delete | ✅ Done |
| Menus | - | ✅ | ✅ Title, Updated | - | ✅ Delete | ✅ Done |
| Blocks | - | ✅ | ✅ Name | - | ⬜ | ✅ Done |
| Partners | ✅ | ✅ | ✅ Name, Order | - | ✅ Delete | ✅ Done |
| Media | ✅ | ✅ | ✅ Name, Type | Type | ✅ Delete, Clean | ✅ Done |

### C. CRM Module
| Page | Grid | Table | Sorting | Filters | Bulk Actions | Status |
|------|------|-------|---------|---------|--------------|--------|
| Customers | ✅ | ✅ | ✅ Name, Spend | Tab filters | ⬜ | ✅ Done |

### D. Operations Module
| Page | Views | Sorting | Filters | Status |
|------|-------|---------|---------|--------|
| Bookings | ✅ Table | ✅ Date | Status, Location, Date Range | ✅ Done |
| Orders | ✅ Table | ✅ Date, Amount | Status | ✅ Done |
| Staff | ✅ Multi-tab | ✅ Name | Tab-based | ✅ Done |

### E. Special Pages (Dashboard-style)
| Page | Type | Notes |
|------|------|-------|
| Finance | Dashboard | Charts + Tabs, not standard list |
| Inventory | Dashboard | Stats + Tabs, has custom filters |
| Calendar | Calendar view | Not a list page |

---

## 4. 🆕 Additional Features

### 4.1 Quick Access Menu
Added **Quick Access Menu** in header with shortcuts to:
- Calendar, POS, Services, Staff, Clients
- Consent Forms, Sales, Product Inventory
- Gift Cards, Coupons & Vouchers, Email Marketing

**Component:** `@/components/webapp/QuickAccessMenu.tsx`

### 4.2 Clean Media Button
Added **Clean Media** functionality on Media page:
- Scan for orphaned files (not referenced by any document)
- Scan for duplicate files (same filename)
- Bulk delete with confirmation

**Components:**
- `content/media/_components/CleanMediaButton.tsx`
- `content/media/clean-media-actions.ts`

---

## 5. 💡 Best Practices

### 5.1 URL State Management
All filters, sorting, and pagination MUST be reflected in the URL:
```
/webapp/catalog/categories?page=2&limit=25&type=service&sort=-name&query=spa
```

Benefits:
- Shareable links to specific filtered views
- Browser back/forward navigation works
- State persists on page refresh

### 5.2 Bulk Actions
When items are selected:
- Control bar transforms into "Bulk Action Bar"
- Shows: "X items selected" | Clear Selection | Delete Selected

### 5.3 Mobile Optimization
- On mobile, default to "Card View" (Grid) for visual content
- Default to "Table View" for data-heavy content (Bookings, Orders)
- Hide complex filters inside a "Filter" drawer/sheet

---

## 6. 📦 Reusable Components Reference

| Component | Location | Props |
|-----------|----------|-------|
| `ListControlBar` | `@/components/admin/ListControlBar.tsx` | `searchPlaceholder`, `filterOptions`, `sortOptions`, `viewMode`, `onViewModeChange`, `selectedCount`, `onClearSelection`, `onBulkDelete`, `showViewMode` |
| `ListPagination` | `@/components/admin/ListPagination.tsx` | `totalPages`, `currentPage`, `totalItems`, `itemsPerPage`, `showingCount` |
| `SortableTableHeader` | `@/components/admin/SortableTableHeader.tsx` | `field`, `label`, `align` |
| `SearchInput` | `@/components/admin/SearchInput.tsx` | `placeholder` |
| `PageHeader` | `@/components/admin/PageHeader.tsx` | `title`, `description`, `action` |
| `QuickAccessMenu` | `@/components/webapp/QuickAccessMenu.tsx` | - |
| `CleanMediaButton` | `content/media/_components/CleanMediaButton.tsx` | - |

---

*Last updated: December 20, 2025*

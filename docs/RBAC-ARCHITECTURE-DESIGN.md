# 🛡️ Advanced RBAC Architecture & Design (Role-Based Access Control)

**Date:** November 27, 2025
**Status:** Detailed Design (Aligned with `ROLE-PERMISSION-MATRIX.md`)
**Scope:** Modular Monolith Permission System (Dynamic & Database-Driven)

---

## 1. 🏗️ Architectural Principles

To maintain the **Modular Monolith** integrity while enabling dynamic permissions, we will use a **Registry Pattern** with a **Union-Based Access Strategy**.

### 1.1 Core Concepts
1.  **Decentralized Definition:** Each module (Service Ops, Sales, EMR) defines its own permissions in code (Source of Truth for *existence*).
2.  **Centralized Enforcement:** The `Core` module aggregates these permissions and enforces checks via `access.ts` and API middleware.
3.  **Database Driven Configuration:** While permission *keys* are code-defined, their *assignment* to Roles is stored in MongoDB (PayloadCMS).
4.  **Union Strategy (Gộp Quyền):** A user can have multiple roles. Their effective permissions are the **union** of all permissions from all assigned roles.

### 1.2 Dependency Graph
```mermaid
graph TD
    Core[Core Module (Auth/Access)]
    Sales[Sales Module]
    ServiceOps[Service Ops Module]
    EMR[EMR Module]
    Search[Search Module]

    Sales -->|Registers: sales:orders:*| Core
    ServiceOps -->|Registers: service:bookings:*| Core
    EMR -->|Registers: emr:records:*| Core
    Search -->|Registers: system:search:*| Core

    User -->|Has Roles| Core
    Core -->|Checks Access| Database
    Search -->|Consumes: *:read| Core
```

---

## 2. 💾 Data Schema Design

### 2.1 Permission Naming Convention
Format: `module:resource:action`

*   **Sales:** `sales:orders:read`, `sales:orders:create`, `sales:discounts:custom`
*   **EMR:** `emr:records:read`, `emr:records:write`, `emr:sensitive:view`
*   **Service Ops:** `service:bookings:manage`, `service:schedule:view_all`
*   **Search:** `system:search:configure`, `system:search:analytics`

### 2.2 Collections Structure

#### A. Roles Collection (Dynamic)
Stores the mapping between a Role Name and its allowed Permissions.

```typescript
// src/modules/core/collections/Roles.ts
export const Roles: CollectionConfig = {
  slug: 'roles',
  admin: { useAsTitle: 'name' },
  access: {
    read: isAuthenticated,
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true, // e.g., "Branch Manager", "Senior Therapist"
    },
    {
      name: 'slug',
      type: 'text',
      unique: true, // e.g., "branch-manager"
    },
    {
      name: 'permissions',
      type: 'json', 
      // Stores array of permission strings: ["sales:orders:read", "emr:records:read"]
    },
    {
      name: 'isSystem',
      type: 'checkbox',
      defaultValue: false,
      admin: { readOnly: true } // System roles cannot be deleted, only reset
    },
    {
      name: 'description',
      type: 'textarea',
    }
  ]
}
```

#### B. Users Collection Update
Supports assigning multiple roles to a single user.

`	ypescript
// src/modules/core/collections/Users.ts
fields: [
  // ... existing fields
  {
    name: 'roles',
    type: 'relationship',
    relationTo: 'roles',
    hasMany: true, // ✅ CRITICAL: Allows merging roles (e.g., "Therapist" + "Inventory Clerk")
    required: true,
  }
]
`

---

## 3. 👥 Standard System Roles (Templates)

These roles align with ROLE-PERMISSION-MATRIX.md and are created as isSystem: true by default.

| Role Name | Slug | Key Responsibilities | Context |
| :--- | :--- | :--- | :--- |
| **Super Manager** | `super-manager` | Full System Access, Finance, Config | Global Owner |
| **Branch Manager** | `branch-manager` | Local Ops, Staff, Inventory, Reports | Branch Leader |
| **Receptionist** | `receptionist` | Booking, POS, Check-in, Cash | Front Desk |
| **Doctor** | `doctor` | Diagnosis, Prescription, Deep EMR | Medical Lead |
| **Nurse** | `nurse` | Care execution, Vitals, Basic EMR | Medical Support |
| **Therapist** | `therapist` | Service execution, Personal Schedule | Service Staff |

---

## 4. 🎨 UI Design: The RBAC Matrix & Settings

**Location:** /webapp/settings/roles

### 4.1 The Matrix Interface
A grid layout allowing granular control.

*   **Rows:** Grouped by Module (Sales, EMR, HR).
*   **Columns:** Active Roles.
*   **Interaction:** Checkbox to toggle permission.

**Visual Mockup:**
```text
[ Settings / Roles & Permissions ]

[ + Create New Role ]  [ 🔄 Reset Defaults ]  [ ⬇️ Backup Config ]  [ ⬆️ Restore Config ]

| Permission Group       | Super Mgr | Branch Mgr | Reception | Therapist | Custom Role |
|------------------------|:---------:|:----------:|:---------:|:---------:|:-----------:|
| ▼ SALES & POS          |           |            |           |           |             |
|   View Orders          |    ✅     |     ✅     |    ✅     |    ⬜     |      ✅     |
|   Create Orders        |    ✅     |     ✅     |    ✅     |    ⬜     |      ⬜     |
|   Apply Custom Discount|    ✅     |     ✅     |    ⬜     |    ⬜     |      ⬜     |
| ▼ EMR (Medical)        |           |            |           |           |             |
|   View Records         |    ✅     |     ✅     |    ✅     |    ✅     |      ⬜     |
|   Write Diagnosis      |    ✅     |     ⬜     |    ⬜     |    ⬜     |      ⬜     |
```

### 4.2 Advanced Features

#### A. Role Templates (Context-Based)
When creating a new role, users can choose a "Base Template".
*   *Scenario:* "I need a 'Senior Receptionist' who can also approve small refunds."
*   *Action:* Create Role -> Select Template "Receptionist" -> Add sales:refund:approve_small.

#### B. Backup & Restore (JSON)
*   **Export:** Dumps the Roles collection to a JSON file.
*   **Import:** Validates JSON schema -> Upserts roles by slug.

#### C. Reset to Default
*   **Logic:** Loads src/modules/core/access/default-roles.json (Hardcoded Source of Truth) and updates all isSystem: true roles in the database to match. This fixes accidental misconfigurations.

---

## 5. 📦 Module Permission Registry (Implementation)

### 5.1 Module Definitions
Each module exports its permissions constants.

**`src/modules/sales/permissions.ts`**
```typescript
export const SALES_PERMISSIONS = {
  ORDERS_READ: 'sales:orders:read',
  ORDERS_CREATE: 'sales:orders:create',
  POS_ACCESS: 'sales:pos:access',
  DISCOUNT_CUSTOM: 'sales:discount:custom',
} as const;
```

**`src/modules/emr/permissions.ts`**
```typescript
export const EMR_PERMISSIONS = {
  RECORDS_READ: 'emr:records:read',
  RECORDS_WRITE: 'emr:records:write',
  DIAGNOSIS_WRITE: 'emr:diagnosis:write',
} as const;
```

### 5.2 The Aggregator (Core)
**`src/modules/core/access/registry.ts`**
```typescript
import { SALES_PERMISSIONS } from '../../sales/permissions';
import { EMR_PERMISSIONS } from '../../emr/permissions';
import { SERVICE_OPS_PERMISSIONS } from '../../service-ops/permissions';
import { SEARCH_PERMISSIONS } from '../../search/permissions';

// Flattened list for validation
export const ALL_PERMISSIONS = [
  ...Object.values(SALES_PERMISSIONS),
  ...Object.values(EMR_PERMISSIONS),
  ...Object.values(SERVICE_OPS_PERMISSIONS),
  ...Object.values(SEARCH_PERMISSIONS),
];

// Grouped for UI Matrix
export const PERMISSION_GROUPS = [
  {
    label: 'Sales & POS',
    module: 'sales',
    permissions: Object.values(SALES_PERMISSIONS)
  },
  {
    label: 'Electronic Medical Records',
    module: 'emr',
    permissions: Object.values(EMR_PERMISSIONS)
  },
  {
    label: 'System & Search',
    module: 'search',
    permissions: Object.values(SEARCH_PERMISSIONS)
  },
  // ...
];
```

### 5.3 Cross-Module Integration (Search Strategy)
The Search Module is a special case. It does not define permissions for *data access* (it reuses `*:read` from other modules) but defines permissions for *configuration*.

*   **Data Access:** `SearchProvider` checks `sales:orders:read` before searching orders.
*   **Configuration:** Accessing `/admin/settings/search` requires `system:search:configure`.

---

## 6. 🚀 Implementation Roadmap

### Phase 1: Backend Foundation (Current Priority)
1.  [ ] Define `permissions.ts` in all modules (`Sales`, `EMR`, `ServiceOps`, `CRM`).
2.  [ ] Create `Roles` Collection in PayloadCMS.
3.  [ ] Migrate `Users.roles` field to use Relationship (HasMany).
4.  [ ] Create `default-roles.json` seed file based on `ROLE-PERMISSION-MATRIX.md`.

### Phase 2: Access Control Logic
1.  [ ] Implement `checkPermission(user, permission)` utility.
    *   Logic: `user.roles.flatMap(r => r.permissions).includes(permission)`.
2.  [ ] Update Payload Access Control functions to use `checkPermission`.

### Phase 3: Frontend Management UI
1.  [ ] Build `Settings/RolesPage.tsx`.
2.  [ ] Build `RoleMatrix` component.
3.  [ ] Implement Backup/Restore API endpoints.

### Phase 4: Enforcement
1.  [ ] Wrap UI buttons with `<Can permission="sales:orders:create">...</Can>`.
2.  [ ] Protect API Routes with `requirePermission('...')`.

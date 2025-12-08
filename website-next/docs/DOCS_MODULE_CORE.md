# Module Documentation: Core

**Module Name:** Core
**Path:** `src/modules/core`
**Description:** The Core module provides foundational services, configurations, and utilities used across the entire platform. It handles authentication, authorization (RBAC), location management, notifications, and global settings.

## 📂 Directory Structure

```
src/modules/core/
├── actions/           # Server Actions (Next.js)
│   └── createNotification.ts
├── api/               # API Utilities
│   └── getFinanceSettings.ts
├── collections/       # Payload Collections
│   ├── Locations.ts
│   ├── Navigation.ts
│   ├── Notifications.ts
│   ├── PushSubscriptions.ts
│   └── Roles.ts
├── components/        # UI Components
│   └── CreateNotificationDialog.tsx
├── globals/           # Payload Globals
│   ├── FinanceSettings.ts
│   └── ModuleConfig.ts
├── hooks/             # Collection Hooks
│   └── populateAuthors.ts
├── services/          # Business Logic Services
│   └── NotificationService.ts
└── tasks/             # Background Tasks
    ├── archiveNotificationsTask.ts
    ├── backupDatabaseTask.ts
    ├── cleanupOldJobsTask.ts
    ├── cleanupOrphanedMediaTask.ts
    └── syncAIKnowledgeTask.ts
```

## 🗄️ Data Models (Collections & Globals)

### 1. Locations (`locations`)
*   **Purpose:** Manages physical branches and virtual locations.
*   **Key Fields:** `name`, `code`, `address`, `phone`, `type` (physical/virtual), `coordinates`.
*   **Usage:** Linked to Bookings, Orders, and Staff to scope data.

### 2. Notifications (`notifications`)
*   **Purpose:** Stores system, marketing, and transactional notifications.
*   **Key Fields:** `title`, `body`, `type`, `targetType` (broadcast/role/user), `status`, `sentAt`.
*   **Logic:** `afterChange` hook triggers `NotificationService.dispatch`.

### 3. Roles (`roles`)
*   **Purpose:** Defines custom roles and permissions (RBAC).
*   **Key Fields:** `name`, `permissions` (JSON/Array).
*   **Note:** Currently, the system uses hardcoded roles (admin, manager, staff, customer) in the User collection, but this collection allows for dynamic role expansion.

### 4. Finance Settings (`finance-settings`)
*   **Purpose:** Global configuration for currency and financial formatting.
*   **Key Fields:** `currencyCode`, `currencySymbol`, `locale`, `taxRate`.

### 5. Module Config (`module-config`)
*   **Purpose:** Toggles features on/off globally.
*   **Key Fields:** `enableBooking`, `enableEcommerce`, `enableLoyalty`, etc.

## ⚙️ Key Services & Logic

### Notification Service (`NotificationService.ts`)
*   **Responsibility:** Handles the dispatching of notifications to users.
*   **Methods:**
    *   `send(title, body, type, target)`: Creates a notification record.
    *   `dispatch(doc)`: Resolves target users (all, role, or specific IDs) and sends the notification (currently via internal storage, extensible to Push/Email).

### Server Actions
*   **`createNotification`**: Allows Admin UI to manually trigger notifications. Validates input and calls Payload API.

## 🔄 Background Tasks
*   **`backupDatabaseTask`**: Scheduled task to dump MongoDB data.
*   **`cleanupOrphanedMediaTask`**: Removes files not referenced in any collection.
*   **`syncAIKnowledgeTask`**: Syncs content to the AI vector database.

## 🔒 Access Control
*   **RBAC:** Most collections are restricted to `admin` or `manager`.
*   **Read Access:** `Locations` are public. `Notifications` are scoped to the recipient.

## 🛠️ Implementation Status
*   ✅ Locations Management
*   ✅ Notification System (Backend + UI)
*   ✅ Global Settings
*   ✅ Database Backup Task
*   🚧 Dynamic Role Permissions (Partially implemented)

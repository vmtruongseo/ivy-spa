# Module Documentation: Service Operations

**Module Name:** Service Ops
**Path:** `src/modules/service-ops`
**Description:** The Service Operations module is the heart of the spa management system. It handles the core business logic for bookings, service catalog management, staff scheduling, and HR functions.

## 📂 Directory Structure

```
src/modules/service-ops/
├── collections/       # Payload Collections
│   ├── Attendance.ts
│   ├── Bookings.ts
│   ├── CommissionRecords.ts
│   ├── LeaveRequests.ts
│   ├── Packages.ts
│   ├── Payrolls.ts
│   ├── Rosters.ts
│   ├── Services.ts
│   ├── SignedConsents.ts
│   └── Staff.ts
├── globals/           # Payload Globals
│   ├── CommissionSettings.ts
│   └── HrSettings.ts
├── hooks/             # Collection Hooks
│   ├── calculateCommissionOnOrder.ts
│   └── voidCommissionOnCancel.ts
└── tasks/             # Background Tasks
    └── sendBookingEmailTask.ts
```

## 🗄️ Data Models

### 1. Services (`services`)
*   **Purpose:** Defines the treatment menu.
*   **Key Fields:** `name`, `price`, `duration`, `category`, `description`, `images`.
*   **Features:** Supports multi-language (localized fields).

### 2. Packages (`packages`)
*   **Purpose:** Bundles of services sold together (e.g., "10 Session Course").
*   **Key Fields:** `name`, `price`, `items` (Array of Service + Qty), `validityDays`.
*   **Logic:** Purchasing a package creates a `TreatmentCourse` in the EMR module.

### 3. Bookings (`bookings`)
*   **Purpose:** Appointments for services.
*   **Key Fields:** `customer`, `service`, `staff`, `startTime`, `endTime`, `status` (pending/confirmed/completed/cancelled).
*   **Logic:**
    *   Validates staff availability.
    *   Sends email confirmations.
    *   Links to `Orders` when paid.

### 4. Staff (`staff`)
*   **Purpose:** Employee profiles.
*   **Key Fields:** `user` (Link to User), `name`, `role`, `specialties`, `baseSalary`, `commissionRate`.

### 5. Rosters (`rosters`)
*   **Purpose:** Staff work schedules.
*   **Key Fields:** `staff`, `date`, `shifts` (start/end time), `location`.

### 6. Attendance (`attendance`)
*   **Purpose:** Daily check-in/check-out records.
*   **Key Fields:** `staff`, `date`, `checkInTime`, `checkOutTime`, `status` (present/absent/late).

### 7. Payrolls (`payrolls`)
*   **Purpose:** Monthly salary calculations.
*   **Key Fields:** `staff`, `period`, `baseSalary`, `totalCommission`, `deductions`, `netSalary`.

## ⚙️ Key Logic & Workflows

### Commission Calculation
*   **Hook:** `calculateCommissionOnOrder` (triggered on Order completion).
*   **Logic:**
    *   Identifies the staff who performed the service.
    *   Calculates commission based on `CommissionSettings` (Flat rate or Percentage) or Staff-specific overrides.
    *   Creates a `CommissionRecord`.

### Booking Flow
1.  **Availability Check:** Checks `Rosters` and existing `Bookings`.
2.  **Creation:** Customer or Staff creates a booking.
3.  **Confirmation:** Status updates to `confirmed`.
4.  **Completion:** When service is done, status -> `completed`.
5.  **Payment:** Booking is converted to an `Order` (Sales module).

## 🛠️ Implementation Status
*   ✅ Service & Package Management
*   ✅ Booking System (Calendar & Wizard)
*   ✅ Staff Management
*   ✅ Commission Logic
*   ✅ Attendance Tracking
*   🚧 Advanced Payroll Reports

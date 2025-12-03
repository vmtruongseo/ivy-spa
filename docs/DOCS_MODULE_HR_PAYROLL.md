# HR & Payroll Module

> 🏠 **Architecture:** [Modular Monolith Architecture](./DOCS_ARCHITECTURE_MODULAR_MONOLITH.md)

## Overview
Manages staff attendance, shifts, salaries, and commissions.

## 📋 Recent Updates (Nov 2025)
**Successfully Implemented:**
1.  **Rostering System:**
    *   `Rosters` collection for shift planning.
    *   `RosterCalendar` UI for weekly shift management.
    *   Integrated into Staff Dashboard.
2.  **Leave Management:**
    *   `LeaveRequests` collection with approval workflow.
    *   **Automation:** Approved leave automatically creates "Leave" attendance records.
    *   `LeaveManager` UI for staff requests and manager approvals.
3.  **Reporting:**
    *   CSV Export for Attendance logs.

## Current Assessment
**Status:** ✅ Operational
- **Staff Management:** Fully implemented with Role-Based Access Control (RBAC).
- **Attendance:** Check-in/out logic with location validation is active.
- **Payroll:** Basic payroll generation (Salary + Commission) is functional.
- **UI:** Dedicated dashboards for Managers and Staff.

## Features
1.  **Staff Management**: Profiles, Roles, and Permissions.
2.  **Attendance Tracking**:
    - Check-in/Check-out with location validation.
    - Device fingerprinting.
    - Daily timesheets.
3.  **Payroll System**:
    - Monthly payroll generation.
    - Base Salary + Commission + Bonus - Deductions.
    - Status tracking (Draft -> Approved -> Paid).

## Data Schema
- **Collection**: `Attendance`
    - `staff` (User)
    - `checkInTime`, `checkOutTime`
    - `location` (GPS/Branch)
- **Collection**: `Payrolls`
    - `period` (YYYY-MM)
    - `baseSalary`, `commissionAmount`, `totalSalary`
    - `status`

## Folder Structure
```
src/modules/service-ops/
├── collections/
│   ├── Attendance.ts       # Attendance schema
│   └── Payrolls.ts         # Payroll schema
├── components/
│   ├── AttendanceTable.tsx # UI for viewing logs
│   └── PayrollList.tsx     # UI for salary slips
└── actions/
    └── payroll.ts          # Server actions for calculation
```

## Quickstart
**For Developers:**
1.  **Enable Module:** Go to Admin > Settings > Modules > Enable HR.
2.  **Create Staff:** Add a user with role `staff` or `therapist`.
3.  **Test Check-in:** Use `/webapp/checkin` to simulate attendance.
4.  **Generate Payroll:** Use the Admin Panel to create a payroll record for the current month.

**For Users:**
- **Staff:** Log in to `/webapp/my-tasks` to view schedule and check in.
- **Managers:** Go to `/webapp/staff` to view attendance reports.

## Gap Analysis & Expansion Plan (2025-11 Update)

### 1. Missing Features (Gap Analysis)
| Feature | Current Status | Impact | Priority |
| :--- | :--- | :--- | :--- |
| **Shift/Roster Management** | ❌ Not Started | Cannot track late arrivals vs. scheduled shifts. No visibility on staff availability. | High |
| **Leave Management** | ⚠️ Partial | 'Leave' status exists in DB but no request/approval workflow. | High |
| **Payroll Automation** | ⚠️ Basic | Manual entry required. Not linked to Attendance hours or Commission module. | Medium |
| **Export/Reporting** | ❌ Missing | Cannot export timesheets for accounting. | Medium |

### 2. Detailed Expansion Plan

#### Phase 2.1: Rostering & Shift Management
**Goal:** Define expected working hours to calculate "Late" and "Overtime" accurately.
- **New Collection:** `Rosters` (Staff, Date, Shift Start, Shift End, Branch).
- **UI:** Calendar view for Managers to assign shifts.
- **Logic:** Compare `Attendance.checkInTime` vs `Roster.shiftStart` to auto-tag "Late".

#### Phase 2.2: Leave Request Workflow
**Goal:** Formalize the process of taking time off.
- **New Collection:** `LeaveRequests` (Staff, Type, StartDate, EndDate, Reason, Status, Approver).
- **UI:**
    - Staff: "Request Leave" button in My Profile.
    - Manager: "Leave Approvals" tab in HR Dashboard.
- **Automation:** Upon approval, auto-create `Attendance` records with status 'Leave'.

#### Phase 2.3: Advanced Payroll Integration
**Goal:** One-click payroll generation.
- **Integration:**
    - Fetch `Attendance` -> Calculate Total Hours.
    - Fetch `CommissionRecords` -> Sum Commissions.
    - Fetch `TipRecords` -> Sum Tips.
- **Formula:** `(Hours * HourlyRate) + Commissions + Tips - Deductions`.

### 3. Implementation Checklist

#### ✅ Completed
- [x] Staff Directory & Profiles (RBAC).
- [x] Basic Attendance (Check-in/Check-out).
- [x] Attendance Logs UI (Manager View).
- [x] Location Validation.
- [x] **Rostering System:** `Rosters` collection and `RosterCalendar` UI.
- [x] **Leave Management:** `LeaveRequests` collection and `LeaveManager` UI.
- [x] **Reporting:** Export Attendance to CSV.
- [x] **Payroll Automation:** One-click generation with Commission & Tips integration.
- [x] **Advanced Analytics:** Payroll cost breakdown and average salary stats.
- [x] **Payslip:** Printable view for staff.

#### 🚧 In Progress

- [ ] Bank File Export (Standard format).

#### ❌ Pending

- [ ] Performance Reviews.

## 🧪 Testing Phase (New Features)

### 1. Rostering System
**Objective:** Verify shift creation and display.
1.  **Login as Manager:** Go to `/webapp/staff/roster`.
2.  **Create Shift:** Click a date cell -> Select Staff -> Set Time -> Save.
3.  **Verify:**
    *   Shift appears on the calendar.
    *   **Login as Staff:** Go to `/webapp/my-tasks` (or Dashboard) -> Verify "Upcoming Shifts" widget displays the new shift.

### 2. Leave Management
**Objective:** Verify request and approval flow.
1.  **Login as Staff:** Go to `/webapp/staff/leave` (or Profile > Leave).
2.  **Submit Request:** Click "New Request" -> Select Dates -> Reason -> Submit.
3.  **Verify:** Request appears in "My Requests" with status `Pending`.
4.  **Login as Manager:** Go to `/webapp/staff/leave`.
5.  **Approve:** Find the request -> Click "Approve".
6.  **Verify Automation:**
    *   Request status changes to `Approved`.
    *   Go to `/webapp/staff/attendance` -> Verify `Attendance` records are created for the leave dates with status `Leave`.

### 3. Payroll Generation
**Objective:** Verify salary calculation.
1.  **Prerequisites:** Ensure the staff member has:
    *   Attendance records (Hours).
    *   Commission records (Sales).
    *   Approved Leave (optional).
2.  **Login as Manager:** Go to `/webapp/finance/payroll`.
3.  **Generate:** Click "Generate Payroll" -> Select Month -> Select Staff.
4.  **Verify:**
    *   Base Salary = (Total Hours * Hourly Rate).
    *   Commission = Sum of `CommissionRecords`.
    *   Total = Base + Commission + Tips - Deductions.





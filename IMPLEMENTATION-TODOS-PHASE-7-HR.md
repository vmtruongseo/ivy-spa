# Phase 7: HR & Payroll Management

**Focus:** Staff Attendance, Leave Management, and Automated Payroll
**Status:** Active
**Start Date:** Dec 13, 2025

## 1. Attendance Tracking
- [x] **Backend:** Create `src/modules/service-ops/actions/attendance.ts`.
    - [x] `checkInStaff(staffId, locationId)`: Create attendance record.
    - [x] `checkOutStaff(staffId)`: Update end time and calculate duration.
    - [x] `getStaffAttendance(staffId, month)`: Fetch history.
- [x] **Frontend:** Create `StaffAttendanceClock` component.
    - [x] Simple "Clock In" / "Clock Out" button with timer.
    - [x] Integrate into `QuickSettingsMenu` or Dashboard.

## 2. Leave Management
- [x] **Backend:** Create `src/modules/service-ops/actions/leave.ts`.
    - [x] `submitLeaveRequest(staffId, dates, reason)`.
    - [x] `approveLeaveRequest(requestId, status, adminNote)`.
- [x] **Frontend:** Create `LeaveRequestManager` component.
    - [x] Tab 1: "My Requests" (Submit form + History).
    - [x] Tab 2: "Approvals" (Admin only - List pending requests).

## 3. Payroll Automation
- [x] **Backend:** Create `src/modules/service-ops/actions/payroll.ts`.
    - [x] `calculatePayroll(staffId, month)`:
        - [x] Base Salary (from User profile).
        - [x] + Commissions (from CommissionRecords).
        - [x] + Tips (from TipRecords).
        - [x] - Deductions (Unpaid leave).
    - [x] `generatePayslip(staffId, month)`: Create Payroll record.
- [x] **Frontend:** Create `PayrollDashboard` component.
    - [x] Admin View: Generate/View all payrolls.
    - [x] Staff View: View my payslips.

## 4. Integration
- [x] **Dashboard:** Add "HR" tab to `DashboardView` (or separate page).
    - [x] Created `StaffPortal` component combining Attendance, Leave, and Payroll.
- [x] **Permissions:** Ensure only Staff can see their own data, Admins see all.

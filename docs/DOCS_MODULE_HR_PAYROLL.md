# HR & Payroll Module

> 🏠 **Architecture:** [Modular Monolith Architecture](./DOCS_ARCHITECTURE_MODULAR_MONOLITH.md)

## Overview
Manages staff attendance, shifts, salaries, and commissions.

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

## Expansion Proposals (Roadmap)
- **Phase 2**: Automated Commission Calculation based on `Bookings` completion.
- **Phase 3**: Biometric integration (Fingerprint/FaceID) for check-in.
- **Phase 4**: Self-service portal for staff to view payslips and request leave.

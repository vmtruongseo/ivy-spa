# Phase 5: Advanced Operations & Customer Experience

**Focus:** Staff Capacity, Kiosk Mode, Quick Settings
**Status:** In Progress
**Start Date:** Dec 13, 2025

## 1. Staff Capacity & Multi-tasking (Backend)
- [x] **Schema Update (Users):** Add `staffConfig` (maxConcurrent, efficiencyRating, serviceExceptions) to `Users` collection.
- [x] **Schema Update (Services):** Add `capacityConfig` (cost, allowOverlap, phases) to `Services` collection.
- [x] **Global Settings:** Add `bookingRules.defaultStaffConcurrency` to `GlobalSettings`.
- [x] **Logic Implementation:** Create `checkStaffAvailability` utility function implementing the cost algorithm.

## 2. Quick Settings & Utility Menu (Frontend)
- [x] **Component:** Create `QuickSettingsMenu` (Popover) in `src/components/layout/header`.
- [x] **Feature:** Implement "Staff Status" toggle (Available/Busy/Away).
- [x] **Feature:** Implement "Journey Tracker" visibility toggle (LocalStorage).
- [x] **Feature:** Implement "Guest Lock" trigger (Kiosk Mode entry).
- [x] **Integration:** Add to `MainLayout` header.

## 3. Kiosk Mode (Guest Experience)
- [x] **Layout:** Create `KioskLayout` (No sidebar, no admin header, locked navigation).
- [x] **Page:** `SelfCheckIn` (Phone/QR lookup).
- [x] **Page:** `ConsentSign` (Read PDF/HTML + Signature Pad).
- [x] **Integration:** Connect `ConsentSign` to `SignedConsents` collection (verify `syncMedicalHistory` hook).
- [x] **Security:** Implement PIN exit mechanism.

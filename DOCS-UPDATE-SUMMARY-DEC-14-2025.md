# Documentation Update Summary - December 14, 2025

## 1. Overview
This update focuses on resolving critical bugs in the Booking System, synchronizing data structures between Booking and POS, and enforcing global currency settings across the platform.

## 2. Key Changes

### 🐛 Bug Fixes
- **Booking Calendar TS Errors:** Fixed TypeScript errors related to `id` property access on `event` objects.
- **POS Link 404:** Fixed the "Pay" button in `BookingDetailsCard` to correctly link to `/webapp/pos/orders/create?bookingId=...`.
- **Service Name Display:** Fixed issue where service names were missing in `BookingDetailsCard` when booking data only contained IDs.

### 🔄 Data Synchronization
- **Polymorphic Service Handling:** Updated `BookingDetailsCard`, `BookingCalendar`, and `SpaPOS` to handle `booking.service` as both a single object/ID and an array of objects/IDs.
- **POS Cart Loading:** Updated `SpaPOS` to correctly load multiple services from a booking into the cart.

### 💰 Currency & Pricing Standardization
- **Global Finance Settings:** Implemented `useSWR('/api/globals/finance-settings')` in:
    - `BookingSummary.tsx`
    - `QuickBookingDialog.tsx`
    - `StepService.tsx`
    - `BookingDetailsCard.tsx` (Verified)
- **Dynamic Formatting:** Replaced hardcoded currency formats (e.g., VND) with `formatCurrency(amount, currency)` using the fetched global currency (default: CAD).
- **Metadata Display:** Added duration and pricing information to the Booking Details modal.

## 3. Files Modified
- `src/modules/service-ops/components/Dashboard/BookingCalendar.tsx`
- `src/modules/service-ops/components/Shared/BookingDetailsCard.tsx`
- `src/modules/sales/components/POS/SpaPOS.tsx`
- `app/(webapp)/webapp/(general)/bookings/_components/BookingListClient.tsx`
- `website-next/components/features/booking/BookingSummary.tsx`
- `website-next/src/modules/service-ops/components/Dashboard/QuickBookingDialog.tsx`
- `website-next/components/features/booking/StepService.tsx`
- `PROJECT-STATUS-CURRENT.md`

## 4. Verification
- **Manual Audit:** Verified all modified files use `formatCurrency` with the dynamic currency variable.
- **Build Check:** Ran `npm run build` (failed on unrelated `jsonwebtoken` type error, but compilation succeeded, indicating no new type errors in modified files).

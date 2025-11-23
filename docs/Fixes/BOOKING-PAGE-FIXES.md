# Booking Page Fixes

## 1. Height Adjustment
**Issue:** `h-screen` (100vh) was causing layout issues because it didn't account for the header height, pushing content off-screen or under the header.
**Fix:**
- Changed `h-screen` to `h-[calc(100vh-80px)]` (approximate viewport height minus header).
- Added `mt-20` (margin-top) to push the booking container down below the fixed header.
- Added `min-h-[600px]` to ensure the UI doesn't collapse on very short screens.
- This ensures the booking interface fits within the "safe area" of the screen while remaining scrollable internally.

## 2. Type Safety Fix (`specialty.toLowerCase`)
**Issue:** The application crashed when filtering staff because `specialty` was sometimes not a string (e.g., null or object), causing `toLowerCase()` to fail.
**Fix:**
- Added a type check: `if (typeof specialty !== 'string') return false;` inside the filter loop in `StepDateTime.tsx`.
- This prevents the crash and safely ignores invalid data.

**Files Modified:**
- `app/(website)/booking/page.tsx`
- `components/features/booking/StepDateTime.tsx`

**Verification:**
- `npm run build` passed successfully.

# Booking UI/UX Optimization Update

## 1. Layout Expansion
**Requirement:** Widen the layout to utilize more screen space (3-column layout was too cramped).
**Implementation:**
- Increased container width from `max-w-4xl` to `max-w-7xl` in both `BookingPage` and `BookingModal`.
- This provides ample space for the 3-column structure (Steps | Content | Summary).

## 2. Companion Option ("Người đi cùng")
**Requirement:** Move the companion option to a more appropriate step and ensure synchronization.
**Implementation:**
- Added "Số lượng khách" (Number of guests) selector to `StepDateTime` (Step 3).
- This placement makes logical sense: "I am booking for X people at Y time".
- Added `companionCount` prop to `StepDateTime` and updated `BookingPage` and `BookingModal` to pass this state.

## 3. Viewport Height & Scrolling
**Requirement:** Fit content within one screen height (100vh) with a "safe area" and internal scrolling.
**Implementation:**
- **Booking Page:**
    - Set outer container to `h-screen overflow-hidden`.
    - Set inner content area to `flex-1 overflow-y-auto`.
    - This ensures the header and steps/summary sidebars remain sticky/fixed while the main content scrolls.
- **Booking Modal:**
    - Ensured `max-h-[90vh]` is effective.
    - Header is set to `shrink-0` to prevent collapsing.

## Files Modified
- `app/(website)/booking/page.tsx`
- `components/features/booking/BookingModal.tsx`
- `components/features/booking/StepDateTime.tsx`

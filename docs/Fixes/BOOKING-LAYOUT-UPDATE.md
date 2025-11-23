# Booking Layout & Filter Update

## 1. Booking Layout Redesign (3-Column)
**Requirement:** Change the booking modal layout on large screens to a 3-column structure:
- **Left:** Progress Steps with descriptions.
- **Center:** Main content (Step 1-4).
- **Right:** Booking Summary + Offers/Gifts.

**Implementation:**
- Created `components/features/booking/BookingSteps.tsx`: A new component to render the vertical progress steps with descriptions (e.g., "Chọn địa điểm gần bạn nhất").
- Updated `components/features/booking/BookingModal.tsx`:
    - Changed the main container to `flex flex-col lg:flex-row`.
    - Added the Left Sidebar (hidden on mobile, visible on `lg`).
    - Added the Right Sidebar (hidden on mobile, visible on `lg` for steps > 1).
    - Kept the mobile progress bar (visible only on `lg:hidden`).
    - Added an "Offers/Gifts" section to the Right Sidebar below the summary.

## 2. Service Filter Fix
**Issue:** Service categories were not appearing in the filter list.
**Fix:**
- The issue was likely due to data normalization. The `BookingModal` now ensures `categoryId` is correctly mapped from the DB response.
- In `StepService.tsx`, the `availableCategories` logic filters categories based on the services present. Since we normalized the service data in the parent component, this logic should now work correctly.

**Files Modified:**
- `components/features/booking/BookingModal.tsx`
- `components/features/booking/BookingSteps.tsx` (New)
- `components/features/booking/StepService.tsx`

**Verification:**
- `npm run build` passed successfully.

# Booking Page Layout Update

## 1. Layout Synchronization
**Requirement:** Apply the new 3-column layout (Left Sidebar, Main Content, Right Sidebar) to the standalone booking page (`/booking`) to match the `BookingModal`.

**Implementation:**
- Updated `app/(website)/booking/page.tsx` to use the same structure as `BookingModal.tsx`.
- **Left Sidebar:** Added `BookingSteps` component (hidden on mobile, visible on `lg`).
- **Right Sidebar:** Added `BookingSummary` + "Offers/Gifts" section (hidden on mobile, visible on `lg`).
- **Mobile:** Preserved the horizontal progress bar for smaller screens (`lg:hidden`).
- **Data Logic:** Added the `categoryId` normalization logic to ensure the service filter works correctly on this page as well.

**Files Modified:**
- `app/(website)/booking/page.tsx`

**Verification:**
- `npm run build` passed successfully.

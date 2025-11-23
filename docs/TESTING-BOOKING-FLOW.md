# Testing Booking Flow

**Created:** November 23, 2025
**Status:** Active

This document lists the key components and scenarios to test for the Booking System integration.

## 1. Components to Test

| Component | Location | Trigger | Expected Behavior |
| :--- | :--- | :--- | :--- |
| **Hero Slider** | Homepage (Top) | "Đặt Lịch Ngay" / "Tư Vấn Miễn Phí" | Opens Modal at Step 1 (Location Selection). |
| **Service Card** | Homepage / Services Page | "Book Now" (Calendar Icon) | Opens Modal at Step 2 with **Service Pre-selected**. |
| **Service Overlay** | Homepage (Best Sellers) | "Đặt Lịch" Button | Opens Modal at Step 2 with **Service Pre-selected**. |
| **Category Card** | Homepage / Services Page | "Đặt Lịch" Button | Opens Modal at Step 2 with **Category Filter Applied**. |
| **Location Card** | Contact / Locations Page | "Đặt Lịch" Button | Opens Modal at Step 1 with **Location Pre-selected** (Auto-advance to Step 2). |
| **Service Detail** | Service Detail Page | "Đặt Lịch Ngay" (Big Button) | Opens Modal at Step 2 with **Service Pre-selected**. |
| **Pre-Footer CTA** | Global (Bottom) | "Đặt Lịch Ngay" | Opens Modal at Step 1. |
| **Header Menu** | Global (Top) | "Đặt Lịch" (if present) | Opens Modal at Step 1. |
| **Mobile Menu** | Global (Mobile) | "Đặt Lịch" (Sticky/Menu) | Opens Modal at Step 1. |

## 2. Test Scenarios

### Scenario A: Generic Booking
1.  Go to Homepage.
2.  Click "Đặt Lịch Ngay" on the Hero Banner.
3.  **Verify:** Modal opens. Step 1 is active. No location selected.

### Scenario B: Service Specific Booking
1.  Go to `/services`.
2.  Find a service (e.g., "HydraFacial").
3.  Click the "Calendar" icon or "Book Now" button on the card.
4.  **Verify:** Modal opens. Step 2 is active. "HydraFacial" is already checked.

### Scenario C: Location Specific Booking
1.  Go to `/locations`.
2.  Find "Chi Nhánh 1" (or similar).
3.  Click "Đặt Lịch".
4.  **Verify:** Modal opens. Step 2 is active (because Step 1 auto-advanced). Click "Back" to Step 1 to verify "Chi Nhánh 1" is selected.

### Scenario D: Category Booking
1.  Go to `/services`.
2.  Find a category card (e.g., "Chăm Sóc Da").
3.  Click "Đặt Lịch".
4.  **Verify:** Modal opens. Step 2 is active. The list of services is filtered to show only "Chăm Sóc Da" services.

### Scenario E: Context-Aware Global Booking
1.  Go to `/services?category=...` (or click a category filter on the services page).
2.  Click the global "Book Now" button in the Header.
3.  **Verify:** Modal opens. Step 2 is active. The list of services is filtered by the category from the URL.

## 3. Debugging

If a test fails:
1.  Open Browser Console (F12).
2.  Look for logs starting with `BookingContext:` or `BookingModal:`.
3.  Check if `serviceId`, `locationId`, or `categoryId` are `undefined` or have values.
4.  Verify that the IDs match the data in PayloadCMS.

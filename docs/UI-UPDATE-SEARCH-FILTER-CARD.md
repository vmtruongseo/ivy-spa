# UI Update: Service Search Filter Card

## Overview
Updated the `ServiceSearchFilter` component to use the `ServiceCardOverlay` component for displaying service cards. This ensures a consistent visual style across the application, matching the "White Glassmorphism" design used in other service grids.

## Changes
1.  **Component**: `components/services/ServiceSearchFilter.tsx`
    *   Imported `ServiceCardOverlay`.
    *   Replaced the custom card implementation with `<ServiceCardOverlay variant="grid" />`.
    *   Passed `className="h-[400px]"` to ensure consistent card height.

## Visual Style
-   **Before**: Custom card with image on top, content below, and a "Book Now" button.
-   **After**: `ServiceCardOverlay` with:
    *   Full background image.
    *   White glassmorphism overlay on hover.
    *   Consistent typography and animations.
    *   "Quick View" and "Book Now" actions.

## Verification
-   Go to the Services page.
-   Click on the "Search & Filter" tab.
-   The service cards should now look identical to the cards in the "Service Categories" tab (when viewing a category) or the "Best Sellers" section.

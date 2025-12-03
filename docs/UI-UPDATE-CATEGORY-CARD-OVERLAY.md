# UI Update: Category Card Overlay

## Overview
Updated the `CategoryCardOverlay` component to match the "White Glassmorphism" design style of the `ServiceCardOverlay`. This ensures consistency across the Home page (Service Matrix) and the Services page (Category Grid).

## Changes
1.  **Component**: `components/home/CategoryCardOverlay.tsx`
    *   Removed CSS Modules dependency.
    *   Implemented Tailwind CSS + Inline Styles for the glass effect.
    *   Added "Frost" effect with `backdrop-filter: blur(24px)`.
    *   Added "Morph" animation with `cubic-bezier(0.25,0.46,0.45,0.94)`.
    *   Updated text colors to `ivy-ink` (dark) on the white glass background.
    *   Added a service list preview on hover.

2.  **Deleted**: `components/home/CategoryCardOverlay.module.css`
    *   File is no longer needed as styles are now utility-first.

## Visual Style
-   **Default**: Full background image with a subtle dark gradient at the bottom.
-   **Hover**:
    *   White glass panel slides up from the bottom.
    *   Panel Background: `rgba(255, 250, 251, 0.75)`
    *   Blur: `24px`
    *   Text: Dark (`ivy-ink`) for readability.
    *   Content: Shows description and a scrollable list of top 5 services in that category.

## Usage
This component is used in:
-   `components/home/ServiceMatrix.tsx` (Home Page)
-   `components/services/ServiceCategoriesGrid.tsx` (Services Page)

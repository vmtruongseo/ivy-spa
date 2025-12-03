# UI Update: Service Tabs Styling

## Overview
Updated the `ServicesTabs` component to include a custom underline animation for the active state, as requested.

## Changes
1.  **Component**: `components/services/ServicesTabs.tsx`
    *   Added `relative`, `active`, and `overflow-hidden` classes to the tab buttons.
    *   Injected custom CSS via `<style jsx>` to handle the `::after` pseudo-element.
    *   **Adjustment**: Changed the `::after` background color from `var(--ivy-primary)` to `rgba(255, 255, 255, 0.3)`.
        *   *Reason*: The active tab has a background gradient of `ivy-primary`. An underline of the same color would be invisible. A semi-transparent white underline provides a subtle "highlight" effect consistent with the glassmorphism theme.

## Visual Style
-   **Inactive**: Transparent background, dark text.
-   **Active**:
    *   Background: Gradient (`ivy-primary` to `#088C88`).
    *   Text: White.
    *   Shadow: Teal glow.
    *   **Underline**: A subtle white bar (`3px` height, `60%` width) slides in from the bottom center.

## CSS Applied
```css
.services-tab::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%) scaleX(0);
  width: 60%;
  height: 3px;
  background: rgba(255, 255, 255, 0.3); /* Adjusted for visibility */
  border-radius: 3px 3px 0 0;
  transition: transform 0.3s ease;
}

.services-tab.active::after {
  transform: translateX(-50%) scaleX(1);
}
```

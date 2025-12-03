# UI Update: Luxury Tab Transitions

## Overview
Enhanced the `ServicesTabs` component with smoother, "luxury" transitions using `framer-motion` and custom bezier curves.

## Changes
1.  **Component**: `components/services/ServicesTabs.tsx`
    *   Imported `motion` and `AnimatePresence` from `framer-motion`.
    *   Wrapped tab content in `<AnimatePresence mode="wait">` to ensure smooth exit/enter animations.
    *   Applied `motion.div` to each tab panel with:
        *   **Fade**: `opacity: 0` -> `1`
        *   **Slide**: `y: 20` -> `0`
        *   **Ease**: `[0.22, 1, 0.36, 1]` (Custom Ease Out Quint - "Luxury" feel).
        *   **Duration**: `0.5s` (Slower for elegance).
    *   Updated Tab Button CSS:
        *   Changed `transition-all duration-300` to `duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]`.
        *   Updated `::after` underline transition to match.

## Visual Effect
-   **Tab Switching**: The old content fades out and slides up slightly, then the new content fades in and slides up into place. The transition is weighted and smooth, not instant.
-   **Button Interaction**: Hover and Active states now have a "heavy", premium feel due to the custom bezier curve.

## Dependencies
-   `framer-motion` (Already installed in project).

# Booking Modal Image Fallback Update

## Overview
This document details the fixes applied to the Booking Modal (`StepService.tsx` and `StepDateTime.tsx`) to prevent infinite image loading loops and ensure robust fallback behavior.

## Problem
The previous implementation of `onError` in the booking steps was susceptible to infinite loops if the fallback image itself failed to load (e.g., 404 error).

```tsx
// ❌ Vulnerable Code
onError={(e) => {
  const target = e.target as HTMLImageElement;
  target.src = '/images/placeholder-service.svg'; // If this fails, loop continues
}}
```

## Solution
We implemented a "One-Time Fallback" check using the `DEFAULT_IMAGES` constant from `@/lib/image-fallback`.

### Key Changes

1.  **Import `DEFAULT_IMAGES`**:
    ```tsx
    import { DEFAULT_IMAGES } from "@/lib/image-fallback";
    ```

2.  **Robust `onError` Handler**:
    ```tsx
    // ✅ Safe Code
    onError={(e) => {
      const target = e.target as HTMLImageElement;
      // Prevent loop by checking if we're already using fallback
      if (target.src.includes(DEFAULT_IMAGES.service)) return;
      
      target.src = DEFAULT_IMAGES.service;
      target.srcset = DEFAULT_IMAGES.service; // Clear srcset to prevent browser from retrying original
    }}
    ```

## Files Updated

### 1. `components/features/booking/StepService.tsx`
- **Free Gift Card**: Applied fallback logic to the gift image.
- **Service List**: Applied fallback logic to all service card images.

### 2. `components/features/booking/StepDateTime.tsx`
- **Staff List**: Applied fallback logic to staff avatars (`DEFAULT_IMAGES.avatar`).

## Testing
- **Scenario**: Service image fails to load (404).
- **Expected Result**: Image source switches to `placeholder-service.svg`.
- **Scenario**: Fallback image also fails (simulated).
- **Expected Result**: `onError` detects the fallback URL is already set and returns immediately, preventing the loop. Browser stops requesting.

## Reference
- See `docs/Fixes/IMAGE-FALLBACK-INFINITY-LOOP-FIX.md` for the core principles of this fallback system.

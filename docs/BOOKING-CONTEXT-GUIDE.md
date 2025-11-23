# Booking Context Guide

**Created:** November 23, 2025
**Status:** Active

## Overview

The `BookingContext` provides a global way to trigger the Booking Modal from anywhere in the application. It handles the state of the modal and allows passing initial parameters to pre-select options in the booking wizard.

## Usage

### 1. Import the Hook

```tsx
import { useBooking } from '@/components/features/booking/BookingContext';
```

### 2. Use the Hook

```tsx
const { openBooking } = useBooking();
```

### 3. Trigger the Modal

The `openBooking` function accepts three optional parameters:

```typescript
openBooking(locationId?: string, serviceId?: string, categoryId?: string)
```

#### Scenarios:

**A. Generic "Book Now" (Start at Step 1)**
```tsx
<button onClick={() => openBooking()}>
  Đặt Lịch Ngay
</button>
```

**B. Book a Specific Service (Start at Step 2, Service Pre-selected)**
```tsx
// Note: Pass undefined for locationId
<button onClick={() => openBooking(undefined, service.id)}>
  Đặt Lịch Dịch Vụ Này
</button>
```

**C. Book at a Specific Location (Start at Step 1, Location Pre-selected)**
```tsx
<button onClick={() => openBooking(location.id)}>
  Đặt Lịch Tại Chi Nhánh Này
</button>
```

**D. Book from a Category (Start at Step 2, Filtered by Category)**
```tsx
<button onClick={() => openBooking(undefined, undefined, category.id)}>
  Xem Dịch Vụ Thuộc Danh Mục
</button>
```

## Implementation Details

- **File:** `components/features/booking/BookingContext.tsx`
- **Modal Component:** `components/features/booking/BookingModal.tsx`
- **State Management:** Uses React `useState` and `Context` API.
- **Dynamic Loading:** The `BookingModal` is dynamically imported (`next/dynamic`) with `ssr: false` to reduce initial bundle size.

## Debugging

Console logs have been added to trace the flow:
- `BookingContext`: Logs when `openBooking` is called and with what parameters.
- `BookingModal`: Logs when it opens and what props it received.

## Best Practices

1.  **Always use the Context:** Do not try to render `BookingModal` manually.
2.  **Pass IDs correctly:** Ensure IDs match the PayloadCMS IDs (usually strings).
3.  **Handle `undefined`:** If a parameter is not needed, explicitly pass `undefined` to maintain argument order.

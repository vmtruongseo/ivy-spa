# Drag and Drop Implementation for Booking Calendar

## Overview
Implemented Drag and Drop functionality for the Booking Calendar using HTML5 Drag and Drop API. This allows users to reschedule bookings by dragging them to different time slots or staff members.

## Changes
- Modified `BookingCalendar.tsx` to include `handleBookingDrop` function.
- Added `draggable` attribute and `onDragStart` handler to booking cards.
- Added `onDragOver` and `onDrop` handlers to time slot cells.
- The implementation supports both Staff View and Day/Week View.

## How it works
1. **Drag Start**: When a user starts dragging a booking, the `bookingId` is stored in `dataTransfer`.
2. **Drop**: When the booking is dropped onto a time slot:
   - The new date, time, and staff (if in Staff View) are calculated.
   - An API call (`PATCH /api/bookings/:id`) is made to update the booking.
   - On success, the calendar is refreshed (`mutate()`).

## Next Steps
- Add visual feedback during drag (e.g., highlighting the target cell).
- Implement "Save Draft" for forms and POS as requested.

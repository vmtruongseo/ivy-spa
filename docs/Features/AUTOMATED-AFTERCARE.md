# Automated Aftercare Module

## Overview

This module automates the delivery of post-treatment care instructions to customers immediately after their appointment is marked as "Completed".

## Workflow

1. **Trigger:** Booking status changes to `Completed` (via POS or Admin Panel).
2. **Process:**
   - System identifies the `Services` performed in the booking.
   - System queries the `treatment-instructions` collection for matching instructions.
   - System compiles the instructions.
3. **Action:**
   - Sends an Email/SMS to the customer with the instructions.
   - Logs the action in the server logs.

## Technical Implementation

- **Hook:** `afterChange` on `Bookings` collection.
- **File:** `src/modules/service-ops/hooks/sendAftercareInstructions.ts`
- **Collection:** `treatment-instructions` (Stores the content).

## Configuration

- Instructions are linked to specific Services.
- If a booking has multiple services, the customer receives a combined set of instructions.

## Future Improvements

- Integration with Twilio for SMS.
- Integration with SendGrid/Resend for rich HTML emails.
- "Read Receipt" tracking.

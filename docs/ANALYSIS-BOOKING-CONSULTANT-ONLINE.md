# Analysis: Booking Consultant Online Workflow

**Date:** December 2, 2025
**Status:** ✅ Implemented (Phase 4) - Multi-platform support added
**Context:** The current system handles physical service bookings well, but lacks a dedicated flow for "Online Consultations" (Video Call with Doctor/Consultant).

## 1. Problem Statement
Users need to book a time slot for a remote consultation. This differs from physical bookings in:
1.  **Location:** There is no physical branch.
2.  **Delivery:** Happens via Video Call (WebRTC/Zalo/Meet).
3.  **Output:** Requires a meeting link instead of a check-in code.

## 2. Architectural Fit
We should **NOT** create a new module. This is a **Booking** feature with a specific **Delivery Method**. It fits perfectly into the existing `Service Ops` module.

### Integration Strategy: "Online" as a Virtual Location

We will treat "Online" as a special Location. This preserves the 4-step flow:
1.  **Location:** User selects "Online Consultation".
2.  **Service:** User selects "Skin Analysis", "Follow-up", etc.
3.  **Staff:** User selects Doctor/Consultant.
4.  **Time:** User selects slot.

## 3. Implementation Plan

### A. Database Schema Updates

**1. Locations Collection**
- [x] Add a `type` field to distinguish physical vs virtual.
```typescript
// src/modules/core/collections/Locations.ts
{
  slug: 'online',
  name: { vi: 'Tư vấn Online', en: 'Online Consultation' },
  type: 'virtual', // New field
  // ... address fields are optional or hidden
}
```

**2. Services Collection**
- [x] Ensure services can be linked to specific locations (already exists). "Online Consultation" service should only be available at "Online" location.

**3. Bookings Collection**
- [x] Add fields for remote meeting management.
```typescript
// src/modules/service-ops/collections/Bookings.ts
{
  type: 'offline' | 'online', // Derived from Location type
  meetingLink: string, // Generated upon confirmation
  meetingPlatform: 'internal' | 'google-meet' | 'zalo',
}
```

### B. UI/UX Updates (Booking Wizard)

**1. StepLocation.tsx**
- [x] Add a static or dynamic card for "Online Consultation".
- [x] Icon: Video Camera / Headset.
- [x] Action: Sets `locationId` to the ID of the "Online" location document.

**2. StepService.tsx**
- [x] Already filters services by `locationId`. No changes needed if data is set up correctly.

**3. Confirmation & Notifications**
- [x] **Success Page:** Show "Join Meeting" button (if immediate) or "Link sent to email".
- [x] **Platform Logic:** Respects `IntegrationSettings.defaultMeetingPlatform` (Google Meet / Zoom / Zalo / Internal / Jitsi).
- [x] **Multi-Platform:** Allow user to switch between enabled platforms on the success page.
- [x] **Email/Zalo:** Template must change from "Please arrive at [Address]" to "Join via [Link]".

### C. Staff Dashboard (Agent Inbox)

- [x] **Upcoming Appointments:** Highlight Online Bookings.
- [x] **Action:** "Start Video Call" button (uses the `VideoCallWindow` we just integrated).

## 4. Recommendation

**Immediate Action:**
1.  Create a `Location` document in Payload with slug `online` and type `virtual`.
2.  Create `Services` (e.g., "Online Skin Exam") linked to this location.
3.  Update `StepLocation.tsx` to visually distinguish this option (e.g., separate section "Remote Services").

**Future:**
*   Integrate Google Calendar API to auto-generate Meet links.
*   Or use the internal WebRTC system (`/webapp/call/[bookingId]`).
*   **Jitsi Meet Integration:** Add Jitsi as a robust, open-source alternative for internal video calls without complex infrastructure.

## 5. Jitsi Meet Integration (Completed)

**Why Jitsi?**
- **Open Source:** Free, self-hostable, or use `meet.jit.si`.
- **No Infrastructure:** No need for custom SFU/MCU or complex WebRTC signaling servers.
- **Features:** Screen sharing, recording, chat, lobby mode out-of-the-box.

**Implementation:**
1.  **Settings:** Added `jitsi` to `IntegrationSettings`.
2.  **Link Generation:** `https://meet.jit.si/IVY-Booking-[bookingId]`.
3.  **Embedding:** Use `react-jitsi` or iframe to embed the call directly in the Staff Dashboard / Customer Portal.
4.  **Status:** ✅ Implemented in Phase 4.


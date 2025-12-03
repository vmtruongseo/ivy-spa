# Booking Journey Tracker - Advanced Analysis & Upgrade Plan

**Date:** November 25, 2025
**Status:** Draft
**Objective:** Upgrade Booking Data Structure and UI to support detailed performance tracking (KPIs), per-service staff assignment, and accurate wait-time measurement.

---

## 1. Current Limitations Analysis

| Feature | Current State | Limitation | Impact on KPI |
| :--- | :--- | :--- | :--- |
| **Staff Assignment** | Single Staff per Booking | Cannot track who did what in a multi-service booking (e.g., Facial + Massage). | Inaccurate staff performance & commission calculation. |
| **Time Tracking** | `startTime`, `endTime` (Planned) | No record of *actual* start/end times per service. | Cannot measure service efficiency or overruns. |
| **Status History** | Current Status Only | No log of when status changed (e.g., Check-in at 10:00, Service Start at 10:30). | Cannot measure **Wait Time** (Check-in → Service) or **Turnaround Time**. |
| **Service Details** | List of Services (Relationship) | No metadata (staff, time) attached to individual services. | Granular reporting is impossible. |

## 2. Proposed Data Structure (Schema Upgrade)

To address these limitations without breaking existing functionality, we will introduce two new fields to the `Bookings` collection: `serviceDetails` and `statusHistory`.

### A. `serviceDetails` (Array)
Replaces the simple `service` relationship for detailed tracking.
*   **service**: Relationship to `services` collection.
*   **staff**: Relationship to `staff` collection (Specific to this service).
*   **startTime**: DateTime (Actual start).
*   **endTime**: DateTime (Actual end).
*   **status**: 'pending' | 'in-progress' | 'completed'.
*   **notes**: Specific notes for this service.

### B. `statusHistory` (Array)
Tracks the lifecycle of the booking.
*   **status**: The status changed to.
*   **timestamp**: When it happened.
*   **updatedBy**: Who made the change (User ID).
*   **notes**: Optional context (e.g., "Client late").

## 3. Implementation Checklist

### Phase 1: Schema & Backend (Safe Upgrade)
- [ ] **Modify `Bookings.ts`**: Add `serviceDetails` and `statusHistory` fields.
- [ ] **Preserve Backward Compatibility**: Keep existing `service` and `staff` fields as "Primary/Lead" fields.
- [ ] **Update Hooks**: Ensure `statusHistory` is automatically appended when `status` changes.

### Phase 2: UI/UX Updates
- [ ] **Update `BookingJourneyTracker.tsx`**:
    - [ ] Visualize time gaps between statuses (e.g., "Wait: 15m").
    - [ ] Show actual vs planned duration.
- [ ] **Update `POSBookingList.tsx` / Check-in**:
    - [ ] Allow assigning staff *per service* during check-in or booking creation.
    - [ ] Display breakdown of services with assigned staff.

## 4. KPI Metrics Enabled

1.  **Average Wait Time**: `Time(In-Service) - Time(Checked-In)`
2.  **Service Efficiency**: `Actual Duration / Standard Duration`
3.  **Staff Utilization**: Total minutes in `serviceDetails` per staff member.
4.  **Room Turnaround**: Time between `Completed` (Booking A) and `In-Service` (Booking B) for same room (future).

---

## 5. Execution Plan (Immediate)

1.  **Schema Update**: Add fields to `Bookings.ts`.
2.  **UI Update**: Modify `BookingJourneyTracker` to read `statusHistory` if available.
3.  **Staff Assignment**: Add "Assign Staff" modal/popover for individual services in POS.

## 6. Additional Enhancements (Phase 2)

### A. Review Submission Page (`/reviews/new`)
*   **Objective:** Allow customers to submit reviews via a dedicated link sent in emails.
*   **Features:**
    *   Validate `bookingId` from URL.
    *   Star rating (1-5).
    *   Comment text area.
    *   Photo upload (optional).

### B. Visual Overtime Indicator (POS)
*   **Objective:** Provide immediate visual feedback for staff when a service is running late.
*   **UI:**
    *   Red border/background for Booking Card.
    *   "Overtime: +X min" badge.

### C. Split Staff Assignment (POS)
*   **Objective:** Assign different staff to different services within a single booking.
*   **UI:**
    *   Update `CheckInModal` to list services individually.
    *   Dropdown for "Staff" next to each service.

### D. Online Consultation Tracking
*   **Objective:** Track the lifecycle of virtual appointments.
*   **Metrics:**
    *   **Join Rate:** % of users who join the video call.
    *   **No-Show (Online):** Users who booked but didn't join.
    *   **Tech Issues:** Flag bookings where connection failed (short duration < 1min).
*   **Data:**
    *   `meetingPlatform`: 'internal' | 'google-meet' | 'zalo'.
    *   `meetingLink`: URL sent to user.


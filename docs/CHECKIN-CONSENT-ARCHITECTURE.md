# Check-in & Consent Form Architecture Analysis

## 1. Context & Problem Statement

Currently, the system maintains two separate workflows for the Check-in and Consent Form process:

1.  **POS System (`src/modules/sales/...`)**: Used on tablets/touch devices.
2.  **Dashboard (`src/modules/service-ops/...`)**: Used on desktop/laptops.

This document analyzes the reasons for this separation and outlines the strategy for maintaining code quality while respecting User Experience (UX) requirements.

## 2. Analysis: Why Separate UIs?

### POS (Point of Sale)
*   **Target User**: Customer (signing directly) & Receptionist (handing over device).
*   **Device**: Tablet (iPad), Touchscreens.
*   **UX Goal**: **"Handover Mode"**.
    *   Large touch targets.
    *   Focused view (Modal overlays) to prevent accidental navigation.
    *   Simplified flow to minimize customer confusion.
*   **Flow**: Sequential (Assign Staff -> Hand to Customer -> Sign -> Finish).

### Dashboard (Service Ops)
*   **Target User**: Manager / Receptionist.
*   **Device**: Desktop, Mouse & Keyboard.
*   **UX Goal**: **"Admin Mode"**.
    *   High information density.
    *   Flexibility to jump between steps.
    *   Ability to edit data on behalf of the customer (e.g., typing intake answers).
*   **Flow**: Flexible (Assign Staff -> Fill Intake (optional) -> Sign (optional) -> Check-in).

### Conclusion
**Decision: Keep UIs Separate.**
Merging them would degrade the experience for both:
*   POS would become too cluttered with admin controls.
*   Dashboard would become too tedious with wizard-style steps.

## 3. Architecture Strategy: "Separate UI, Shared Logic"

While Views (UI) remain separate, the Business Logic and Data Layer must be unified to ensure consistency and reduce maintenance burden.

### Component Sharing Status

| Component | Status | Description | Action Required |
| :--- | :--- | :--- | :--- |
| **IntakeFields** | ✅ Shared | Renders dynamic form inputs (Text, Date, Boolean). | None. |
| **StaffSelect** | ✅ Shared | Standard UI component for selecting staff. | None. |
| **SignaturePad** | ⚠️ Duplicated | POS uses `react-signature-canvas` directly. Dashboard uses a wrapper component. | **Refactor to Shared Component.** |
| **Check-in Logic** | ⚠️ Duplicated | API calls and state management (Staff Map) repeated in both files. | **Extract to Custom Hook.** |

## 4. Implementation Todos

### Phase 1: Component Standardization (Immediate)
- [x] **Refactor `SignaturePad`**:
    - Move `src/modules/service-ops/components/Consent/SignaturePad.tsx` to `src/components/shared/SignaturePad.tsx` (or `src/components/ui/signature-pad.tsx`).
    - Update POS `ConsentSigningModal.tsx` to use this shared component.
    - Update Dashboard `ConsentFlow.tsx` to use the new path.
    - Ensure "Clear" and "Save" logic is identical.

### Phase 2: Logic Extraction (Refactoring)
- [x] **Create `useCheckIn` Hook**:
    - Create `src/hooks/useCheckIn.ts`.
    - Extract staff assignment logic (handling single vs multi-service mapping).
    - Extract API calls (`PATCH /api/bookings/${id}`).
    - Handle error states centrally.
    - **Goal**: Both `CheckInModal` (POS) and `CheckInModal` (Dashboard) should call this hook.

- [x] **Create `useConsentForms` Hook**:
    - Create `src/hooks/useConsentForms.ts`.
    - Extract fetching logic for required forms based on Service ID.
    - Manage signature submission state (`POST /api/signed-consents`).

### Phase 3: API & Data Consistency
- [x] **Verify Payload Structure**:
    - Ensure both POS and Dashboard send the exact same payload structure for `staffAssignments` (Map<ServiceId, StaffId>) and `intakeData`.
    - Backend should validate this structure strictly.

### Phase 4: UX Enhancements (Completed)
- [x] **Prefill Intake Data**:
    - **Feature**: Auto-populate Name, Phone, and Email from the Booking/Customer record into the Consent Form intake fields.
    - **UI**: Added "Prefilled from booking" badge to indicate source.
    - **Logic**: Implemented in both `ConsentFlow.tsx` (Dashboard) and `ConsentSigningModal.tsx` (POS).
    - **Benefit**: Reduces friction for customers and ensures data consistency.

---
*Last Updated: November 26, 2025*

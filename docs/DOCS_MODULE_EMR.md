# EMR Module (Electronic Medical Records)

> 🏠 **Architecture:** [Modular Monolith Architecture](./DOCS_ARCHITECTURE_MODULAR_MONOLITH.md)

## Overview
Manages clinical data, treatment plans, and medical compliance.

## Current Assessment
**Status:** ✅ Operational
- **Treatment Records:** Secure storage of clinical notes with versioning.
- **Treatment Courses:** Long-term treatment planning and tracking.
- **Compliance:** Record locking and digital signatures implemented.
- **Privacy:** Strict RBAC ensuring only authorized staff can view medical data.

## Features
1.  **Treatment Records**:
    - Detailed clinical notes (Diagnosis, Treatment, Reactions).
    - Photo documentation (Before/After).
    - Consumables tracking.
    - **Record Locking:** Auto-lock after 24 hours.
    - **Digital Signature:** Therapist sign-off to finalize records.
2.  **Treatment Courses**:
    - Track multi-session treatments (e.g., "Acne Package - 10 Sessions").
    - Monitor progress and completion status.
3.  **Compliance Controls**:
    - Configurable lock timers.
    - Audit trails for all modifications.

## Data Schema
- **Collection**: `TreatmentRecords`
    - `booking`: Link to the appointment.
    - `customer`, `staff`: Linked entities.
    - `diagnosis`, `treatmentDetails`: Clinical notes (SOAP).
    - `parameters`: Device settings (Machine, Energy, Spot Size).
    - `consumablesUsed`: Inventory tracking linked to treatment.
    - `images`: Before/After photos with captions.
    - `medicalHistorySnapshot`: Frozen copy of patient's history at time of treatment.
    - `signedByTherapist`, `signedAt`, `isLocked`: Compliance fields.
- **Collection**: `TreatmentCourses`
    - `customer`
    - `service`
    - `totalSessions`, `completedSessions`
    - `status`: Planned, Active, Completed.
- **Global**: `ClinicalSettings`
    - `enableRecordLocking`
    - `lockAfterHours`

## Folder Structure
```
src/modules/emr/
├── collections/
│   ├── TreatmentRecords.ts # Clinical notes
│   └── TreatmentCourses.ts # Treatment plans
├── globals/
│   └── ClinicalSettings.ts # Compliance config
├── components/
│   └── TreatmentHistory.tsx # Patient view
└── hooks/
    └── useRecordLocking.ts # Validation logic
```

## Quickstart
**For Developers:**
1.  **Enable Module:** Go to Admin > Settings > Modules > Enable EMR.
2.  **Configure Compliance:** Go to Admin > Settings > Clinical & EMR.
3.  **Create Record:** Create a `TreatmentRecord` linked to a Booking.
4.  **Test Lock:** Sign the record or wait 24h (configurable) and try to edit.

**For Users:**
- **Therapists:** Use "My Tasks" to access bookings and add treatment notes. Remember to "Sign" to finalize.
- **Managers:** View "Treatment Courses" to track patient progress.

## Marketing Integration & Consent

The EMR module integrates with the Marketing (Beauty Journey) module while strictly adhering to patient privacy:

1. **Consent Enforcement:**
    - **Signed Consents:** Now track `mediaConsentScope` (Internal vs. Marketing).
    - **Beauty Journeys:** Cannot be marked `Public` unless the customer has explicitly granted "Marketing" consent in their latest signed form.

2. **Workflow:**
    - **Internal:** Clinical photos in `TreatmentRecords` are private by default.
    - **Marketing:** To use a photo for a "Beauty Journey", the system verifies the `SignedConsent`. If valid, the photo can be published. If not, the system blocks publication.

## Expansion Proposals (Roadmap)

- **Phase 2**: Contraindication Alerts (Auto-check against Medical History).
- **Phase 3**: Diff View for audit logs (See exactly what changed).
- **Phase 4**: Anonymized Data Export for research.

# Consent Forms Snapshot & PDF Implementation

**Date:** December 9, 2025
**Status:** Implemented

## 1. Overview

We have implemented a robust "Snapshot" system for Consent Forms to ensure data integrity and legal compliance. This prevents historical signed forms from changing when the original template is updated.

## 2. Data Integrity (Backend)

- **Collection:** `SignedConsents`
- **New Field:** `intakeFieldsSnapshot` (JSON)
- **Mechanism:** When a consent is signed (`POST /api/signed-consents`), the current `intakeFields` from the template are copied into `intakeFieldsSnapshot`.
- **Benefit:** Even if the template questions change later, the signed record retains the exact questions asked at the time of signing.

## 3. UI Consistency (Frontend)

We have unified the "Signing" and "Viewing" interfaces using a shared layout component.

- **Component:** `ConsentDocumentLayout.tsx`
- **Location:** `src/modules/service-ops/components/Consent/ConsentDocumentLayout.tsx`
- **Usage:**
    1. **Signing Mode (`ConsentFlow.tsx`):** Uses the layout with an interactive `SignaturePad`.
    2. **Viewing Mode (`SignedConsentDetailView.tsx`):** Uses the layout with a static signature image and "Read Only" fields.
    3. **Printing/PDF:** The layout is optimized for printing (`@media print`), hiding UI elements like buttons and headers.

## 4. PDF Generation & Digital Signature Metadata

- **Current Solution:** "Print to PDF" via browser.
- **Implementation:** Added a "Print / Save PDF" button in the Detail View.
- **Digital Certificate:** The print layout includes a footer with:
    -   Document ID
    -   Timestamp
    -   IP Address
    -   Signature Hash (SHA-256)
-   **Compliance:** This ensures the printed/PDF version contains all necessary metadata for legal verification.

## 5. Staff Countersignature

-   **Schema:** Added `staffSignature` and `staffSignedAt` to `SignedConsents`.
-   **UI:** Added "Staff Countersign" button in the Detail View.
-   **Workflow:** Staff can open a signed consent and add their signature to verify they witnessed the consent.

## 6. Verification

- **Check:** Open a signed consent.
- **Verify:** It looks exactly like a paper document.
- **Verify:** Clicking "Print" produces a clean document with a "Digital Certificate" footer.
- **Verify:** Staff can click "Staff Countersign" to add their signature.

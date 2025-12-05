# EMR (Electronic Medical Records) Analysis & Improvement Plan

**Date:** November 2025
**Status:** Draft / Analysis
**Module:** `src/modules/crm` & `src/modules/service-ops`

## 1. Current State Analysis

The current EMR system is **Basic** and primarily focused on **Intake & Compliance** rather than **Clinical Management**.

### Existing Components:

1.  **Customer Medical History (`src/modules/crm/collections/Customers.ts`)**
    *   **Structure:** A `medicalHistory` group field within the Customer document.
    *   **Fields:** Allergies, Medications, Conditions, Surgeries, Skincare Routine, Lifestyle, Contraindications (Enum), Skin Type (Fitzpatrick).
    *   **Security:** Field-level access control (Read/Update) restricted to `doctor`, `nurse`, `admin`, `manager`.
    *   **Limitation:** It is a **static snapshot**. It does not easily track changes over time (e.g., "Patient stopped taking Accutane on [Date]").

2.  **Consent Synchronization (`src/modules/service-ops/collections/SignedConsents.ts`)**
    *   **Mechanism:** A `beforeChange` hook (`syncMedicalHistory`) parses answers from signed consent forms.
    *   **Logic:** It appends new information to the Customer's `medicalHistory` (e.g., `[New]: Answer`).
    *   **Benefit:** Automates data entry from iPad/Web forms.
    *   **Limitation:** The "Append" logic can lead to messy, unstructured text fields over time.

3.  **Beauty Journeys (`src/modules/crm/collections/BeautyJourneys.ts`)**
    *   **Purpose:** Visual tracking of progress (Before/After photos).
    *   **Compliance:** Checks for `SignedConsents` with `mediaConsentScope: 'marketing'` before allowing `isPublic: true`.
    *   **Limitation:** Loosely coupled with actual clinical treatment data.

## 2. Identified Gaps

| Feature | Current Status | Risk / Impact |
| :--- | :--- | :--- |
| **Clinical Notes (SOAP)** | ❌ Missing | Providers rely on unstructured "Notes" or memory. No legal record of *exact* treatment parameters (e.g., Laser Fluence, Shot Count). |
| **Treatment Logs** | ❌ Missing | Cannot track which specific batch of Botox was used (Safety/Recall risk). |
| **Face Mapping** | ❌ Missing | No visual record of injection sites or specific problem areas. |
| **Prescriptions** | ❌ Missing | No structured way to issue or track home-care product prescriptions. |
| **History Versioning** | ⚠️ Weak | Overwriting/Appending text fields makes it hard to see *when* a medical condition changed. |

## 3. Proposed Improvements (Phase 4 Implementation)

### 3.1. New Collection: `ClinicalRecords` (Treatment Notes)

Create a dedicated collection for clinical documentation of each visit.

*   **Location:** `src/modules/emr/collections/ClinicalRecords.ts` (New Module: `emr` or inside `service-ops`)
*   **Fields:**
    *   `booking`: Relationship to `bookings`.
    *   `customer`: Relationship to `customers`.
    *   `provider`: Relationship to `users` (Staff).
    *   `date`: Datetime.
    *   **SOAP Structure:**
        *   `subjective`: Patient's stated concerns/pain level.
        *   `objective`: Provider's observations (redness, swelling).
        *   `assessment`: Diagnosis / Skin Analysis.
        *   `plan`: Treatment performed.
    *   **Treatment Specifics (Array/Blocks):**
        *   *Laser:* Machine Name, Wavelength, Fluence (J/cm²), Pulse Width (ms), Spot Size, Shot Count.
        *   *Injectable:* Product Name, Batch #, Units/Volume, Injection Depth.
        *   *Facial:* Products used, Mask type, Peel strength.
    *   **Post-Care:** Instructions given, Next visit recommendation.

### 3.2. Enhanced Medical History Tracking

*   **Action:** Refactor `syncMedicalHistory` in `SignedConsents.ts`.
*   **Improvement:** Instead of just appending text, consider a `MedicalHistoryLog` collection to track *updates* with timestamps.
*   **Immediate Fix:** Improve the string appending logic to include dates (e.g., `[2025-11-27]: Stopped Accutane`).

### 3.3. Face Mapping (Future UI)

*   **Concept:** A canvas component in the Admin Dashboard.
*   **Function:** Allow providers to draw points/lines on a generic face template.
*   **Storage:** Save as a Base64 image or JSON coordinates attached to the `ClinicalRecord`.

### 3.4. Prescription / Home Care Advice

*   **Integration:** Link `ClinicalRecords` to `Products` (Inventory).
*   **Feature:** "Recommended Products" list in the Clinical Record, which can be emailed to the customer or pushed to their App.

## 4. Implementation Plan

1.  **Define Schema:** Create `ClinicalRecords` collection in Payload CMS.
2.  **Migrate Access:** Ensure strict RBAC (Doctors/Nurses/Admins ONLY).
3.  **UI Integration:** Add a "Clinical Note" tab to the **Booking Detail View** in the Admin Dashboard.
4.  **Linkage:** Show past `ClinicalRecords` in the **Customer Profile 360** view.

## 5. Next Steps

1.  Approve the `ClinicalRecords` schema structure.
2.  Implement the collection in `src/modules/service-ops`.
3.  Update `CustomerProfile360` to fetch and display these records.

# EMR (Electronic Medical Records) Analysis & Improvement Plan

**Date:** December 6, 2025
**Status:** Active / Phase 4 Planning
**Architecture:** Modular Monolith
**Modules Involved:** 
- `src/modules/emr` (Clinical Records)
- `src/modules/crm` (Medical History)
- `src/modules/service-ops` (Services, Bookings)
- `src/modules/sales` (Products/Inventory)

## 1. Current State Analysis

The EMR system has evolved from a basic intake system to a functional clinical management tool.

### Implemented Components:

1.  **Treatment Records (`src/modules/emr/collections/TreatmentRecords.ts`)**
    *   **Status:** ✅ Operational
    *   **Features:** SOAP Notes, Device Parameters, Consumables Tracking, Before/After Photos.
    *   **Compliance:** Record Locking (24h), Digital Signatures, Version History.
    *   **Safety:** Automatic `medicalHistorySnapshot` captures patient state at time of treatment.

2.  **Treatment Courses (`src/modules/emr/collections/TreatmentCourses.ts`)**
    *   **Status:** ✅ Operational
    *   **Features:** Tracking multi-session treatment plans (e.g., "Acne Protocol - 6 Sessions").

3.  **Consent Synchronization (`src/modules/service-ops/collections/SignedConsents.ts`)**
    *   **Status:** ✅ Operational
    *   **Features:** Auto-syncs answers from signed forms to Customer Medical History.

## 2. Identified Gaps & Risks

| Feature | Gap Description | Risk Level |
| :--- | :--- | :--- |
| **Safety Alerts** | No automated check between Patient Medical History (e.g., Pregnancy) and Service Contraindications (e.g., Laser). | 🔴 **CRITICAL** |
| **Prescriptions** | No structured way to prescribe home-care products. Therapists use free-text notes. | 🟡 High |
| **Face Mapping** | Injectors rely on text descriptions ("Forehead, 20 units") instead of visual mapping. | 🟢 Medium |
| **Architecture** | `Services` collection is currently in root `collections/` instead of `src/modules/service-ops`. | 🟢 Low (Tech Debt) |

## 3. Improvement Plan (Phase 4)

### 3.1. Safety: Contraindication Alerts (Blocking Warnings)

**Objective:** Prevent dangerous treatments by cross-referencing CRM data with Service definitions.

*   **Architecture:** Cross-Module Logic (`CRM` ↔ `Service-Ops`).
*   **Implementation Steps:**
    1.  **Update `Services` Schema:**
        *   Move `Services` to `src/modules/service-ops/collections/Services.ts` (Refactor).
        *   Add `contraindications` field (Select/Array) matching `Customer.medicalHistory.contraindications`.
    2.  **Implement Safety Hook:**
        *   **Location:** `src/modules/service-ops/hooks/checkContraindications.ts`.
        *   **Trigger:** `Bookings` (beforeChange) and `TreatmentRecords` (beforeChange).
        *   **Logic:**
            *   Fetch `Customer.medicalHistory.contraindications`.
            *   Fetch `Service.contraindications`.
            *   **Intersection Check:** If match found (e.g., "Pregnancy"), throw `ValidationError` blocking the action.

### 3.2. Clinical: Digital Prescriptions (Home Care)

**Objective:** Formalize home-care advice and link it to inventory for up-selling.

*   **Architecture:** `EMR` → `Sales` (Inventory).
*   **Implementation Steps:**
    1.  **Update `TreatmentRecords` Schema:**
        *   Add `prescriptions` field (Array).
        *   Fields: `product` (Relation to `products`), `dosage` (Text), `duration` (Text), `notes` (Text).
    2.  **Customer App Integration:**
        *   Expose prescriptions via API for the Customer Mobile App ("My Care" section).

### 3.3. UI: Face Mapping (Canvas)

**Objective:** Precise documentation for injectables (Botox/Filler).

*   **Implementation Steps:**
    1.  **Admin UI:** Create a custom Payload Field Component (`FaceMapField`).
    2.  **Function:** Canvas overlay on a generic face template.
    3.  **Storage:** Save as Base64 image in `images` array with `type: 'face-map'`.

## 4. Implementation Roadmap

| Task | Module | Effort | Priority |
| :--- | :--- | :--- | :--- |
| **1. Refactor Services to Module** | `service-ops` | Low | 🟢 Tech Debt |
| **2. Add Contraindications to Services** | `service-ops` | Low | 🔴 Critical |
| **3. Implement Safety Hook** | `service-ops` | Medium | 🔴 Critical |
| **4. Add Prescriptions to Records** | `emr` | Low | 🟡 High |
| **5. Develop Face Map UI** | `emr` | High | 🟢 Future |

## 5. Next Actions

1.  **Approve** this plan.
2.  **Execute Task 1 & 2:** Move `Services` collection and add `contraindications` field.
3.  **Execute Task 3:** Implement the safety hook.


# 📝 Informed Consent System - Analysis & Implementation Plan

**Last Updated:** November 24, 2025
**Status:** Approved for Implementation
**Context:** Replacement of generic Form Builder with a specialized Medical Consent System with E-Signature.

---

## 1. Executive Summary & Recommendation

**Decision:** **DO NOT use Payload Form Builder Plugin.**
**Solution:** Implement a **Custom Collection (Hybrid Approach)**.

**Core Rationale:**
The Form Builder plugin is designed for transient data (Contact Us, Surveys) with loose structure. Medical Informed Consent requires:
1.  **Legal Integrity:** Exact snapshot of the text *at the moment of signing* (Versioning).
2.  **Strict Relations:** Direct mapping to `Services` and `Bookings`.
3.  **E-Signature:** Native support for signature capture (Canvas/SVG) which is not a default feature of the plugin.
4.  **UX Control:** A "Luxury" signing experience on tablets, distinct from standard input forms.

---

## 2. Detailed Analysis

### 2.1 Feature Comparison

| Feature Criteria | Payload Form Builder Plugin | Custom Collection (Selected) |
| :--- | :--- | :--- |
| **Primary Purpose** | Dynamic forms (Lead Gen, Survey). | Legal documents, Medical records. |
| **Data Structure** | Generic JSON in `FormSubmissions`. | Structured Schema in `SignedConsents`. |
| **Service Linking** | Weak. Requires custom logic to map Form ID to Service ID. | **Strong.** Direct `relationship` field linking Template to Service. |
| **E-Signature** | Requires complex custom field injection. | Native `upload` or `base64` field in schema. |
| **Versioning** | Difficult to track form content version at submission time. | **Built-in.** Saves text snapshot to record upon signing. |
| **Querying** | Hard to filter ("Get consents for Customer A"). | Easy: `where: { customer: { equals: id } }`. |

### 2.2 Operational Flow Analysis (UI/UX)

Based on `OPERATIONAL-USER-FLOW.md`:

#### Phase 2: Check-in (Receptionist & Customer)
*   **Scenario:** Customer arrives. Receptionist checks booking. System alerts: "Laser Service requires Consent Form #3".
*   **UX Requirement:**
    *   **Device:** Tablet/iPad (Kiosk mode).
    *   **Interaction:** Read RichText (Terms) -> Sign (Canvas) -> Confirm.
    *   **Constraint:** Must be clean, branded (Tiffany style), and distraction-free.
*   **Why Custom Wins:** We can build a dedicated `/checkin/consent/[bookingId]` page that renders *only* the necessary legal text and signature pad, without the overhead of a generic form renderer.

#### Phase 3: Service Execution (Staff/Doctor)
*   **Scenario:** Doctor reviews patient profile before procedure.
*   **Requirement:** Doctor needs to see the *signed* document and any medical history answers immediately.
*   **Why Custom Wins:** In `TreatmentRecords`, we can directly link to the `SignedConsent` document. A single click retrieves the specific legal proof for that session.

---

## 3. Technical Architecture

We will implement two core collections in Payload CMS.

### 3.1 Collection: `ConsentForms` (Refactored from existing)
*Managed by Admin/Manager to define legal content templates.*

**Note:** We are reusing the existing `consent-forms` collection but enhancing it to serve as the "Template" system.

```typescript
// collections/ConsentForms.ts
import { CollectionConfig } from 'payload';

const ConsentForms: CollectionConfig = {
  slug: 'consent-forms', // Acts as "Consent Templates"
  admin: {
    useAsTitle: 'title',
    group: 'Operations',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      name: 'content',
      type: 'richText',
      required: true,
    },
    {
      name: 'requiredServices',
      type: 'relationship',
      relationTo: 'services',
      hasMany: true, // This form applies to these services
      index: true,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'version',
      type: 'text',
      defaultValue: '1.0',
    },
    {
      name: 'isActive',
      type: 'checkbox',
      defaultValue: true,
      admin: {
        position: 'sidebar',
      },
    }
  ]
}
```

### 3.2 Collection: `SignedConsents`
*Immutable records of signed forms.*

```typescript
// src/modules/service-ops/collections/SignedConsents.ts
import { CollectionConfig } from 'payload';

export const SignedConsents: CollectionConfig = {
  slug: 'signed-consents',
  admin: {
    group: 'Service Ops',
    defaultColumns: ['customer', 'booking', 'template', 'signedAt'],
  },
  access: {
    create: () => true, // Allow creation via API (Check-in app)
    update: () => false, // IMMUTABLE: Cannot change after signing
    delete: ({ req: { user } }) => user?.roles?.includes('admin'),
  },
  fields: [
    {
      name: 'booking',
      type: 'relationship',
      relationTo: 'bookings',
      required: true,
    },
    {
      name: 'customer',
      type: 'relationship',
      relationTo: 'users',
      required: true,
    },
    {
      name: 'template',
      type: 'relationship',
      relationTo: 'consent-forms', // Links back to the template used
      required: true,
    },
    {
      name: 'contentSnapshot', 
      type: 'richText',
      required: true,
      // CRITICAL: Copy 'content' from ConsentForms here upon creation.
      // This ensures we have the exact text the user agreed to, even if the template changes later.
    },
    {
      name: 'medicalHistoryAnswers',
      type: 'json',
      // Stores Yes/No answers to specific health questions if embedded in the form
    },
    {
      name: 'signature',
      type: 'upload',
      relationTo: 'media',
      required: true, // The visual signature (PNG/SVG)
    },
    {
      name: 'signedAt',
      type: 'date',
      required: true,
    }
  ]
}
```

---

## 4. Integration Guide: Staff Service Execution

**Target UI:** `app/(staff)/dashboard/service-execution/[id]/page.tsx`

### 4.1 Workflow Integration
1.  **Pre-Service Check:**
    *   When Staff opens the Service Execution view, the system checks `SignedConsents` for the current `bookingId`.
    *   **Logic:** `GET /api/signed-consents?where[booking][equals]=${bookingId}`.

2.  **UI Components:**
    *   **Status Indicator:** Add a "Consent Status" badge in the Patient Header.
        *   🟢 **Signed:** "Consent Verified" (Click to view).
        *   🔴 **Missing:** "Consent Required" (Click to trigger).
    *   **Action:** If missing, show a "Open Signing Pad" button. This generates a QR code or opens the signing view on the current device (if tablet).

3.  **Blocking Logic (Optional but Recommended):**
    *   Disable the "Start Timer" / "Start Service" button if a required Consent Form is missing.
    *   *Override:* Allow Manager/Admin to override with a PIN/Reason.

### 4.2 Detailed UI Changes
*   **Tabs:** Add a `Consents` tab next to `Treatment Notes` and `History`.
*   **Preview:** Inside the `Consents` tab, render the `contentSnapshot` and the `signature` image side-by-side.

---

## 5. Implementation Checklist (Todos)

### Phase 1: Backend (Payload CMS)
- [ ] **Create Collection:** `src/modules/service-ops/collections/ConsentTemplates.ts`
- [ ] **Create Collection:** `src/modules/service-ops/collections/SignedConsents.ts`
- [ ] **Register Collections:** Update `payload.config.ts`
- [ ] **Seed Data:** Create standard templates (e.g., "General Spa Consent", "Laser Treatment Consent").
- [ ] **API Endpoint:** Create `GET /api/bookings/[id]/required-consents` to resolve which forms are needed based on the service.

### Phase 2: Frontend (Check-in / POS)
- [ ] **Route:** Create `app/(staff)/checkin/consent/[bookingId]/page.tsx`.
- [ ] **UI - Template Viewer:** Component to render RichText content cleanly.
- [ ] **UI - Signature Pad:** Integrate `react-signature-canvas`.
- [ ] **Logic:** Handle submission (Upload signature image -> Create SignedConsent record).

### Phase 3: Staff App Integration
- [ ] **Service Execution Page:** Update `app/(staff)/dashboard/service-execution/[id]/page.tsx`.
- [ ] **Fetch Logic:** Check for existing signed consents on load.
- [ ] **UI Update:** Add Status Badge (Signed/Missing).
- [ ] **Blocking:** Prevent "Start Service" if consent is missing (configurable).

### Phase 4: Testing
- [ ] **Flow Test:** Create Booking -> Check-in (Sign) -> Verify Record created.
- [ ] **Integrity Test:** Change Template text -> Verify old SignedConsent retains original text.
- [ ] **Display Test:** Verify signature image renders correctly on Staff App.

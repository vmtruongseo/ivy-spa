# 🛡️ Consent Forms Audit & Revision Report (Canadian Medi-Spa Standards)

**Date:** November 26, 2025
**Status:** ✅ Implemented
**Related Script:** `scripts/update-consent-forms.ts`

---

## 1. 🛡️ Audit & Analysis Report (Canadian Medi-Spa Standards)

We performed a comprehensive audit of the existing consent forms against Health Canada guidelines and PIPEDA (Personal Information Protection and Electronic Documents Act) requirements.

### Compliance Gaps Identified

| Area | Status | Issue Identified | Fix Implemented |
| :--- | :--- | :--- | :--- |
| **Privacy** | ⚠️ Partial | Missing explicit PIPEDA/Privacy Policy statement. | Added **Privacy Policy (PIPEDA/GDPR)** section to General Intake. |
| **Marketing** | ❌ Missing | No consent for "Before/After" photos (critical for spas). | Added **Photo & Video Release** (Medical vs. Marketing options). |
| **Safety** | ❌ Missing | No Emergency Contact field. | Added **Emergency Contact Name/Phone** to General Intake. |
| **PMU** | ❌ Missing | No form for Microblading/Lips despite `pmu` category. | Created **PMU Consent** (MRI risks, fading, infection). |
| **Lashes** | ❌ Missing | No form for Extensions despite `lashes` category. | Created **Eyelash Extension Consent** (Adhesive allergy risks). |
| **Skin** | ⚠️ Generic | "General" form too vague for chemical peels/microneedling. | Created **Advanced Skin Treatment Consent** (Retinol/Accutane checks). |

---

## 2. 📝 Proposed Revisions & New Forms

Based on the audit, we have standardized the system to **8 Core Forms**:

1.  **General Client Intake (Mandatory)**
    *   *New Fields:* Emergency Contact, Photo Release (Medical vs Marketing), PIPEDA Privacy Statement.
    *   *Medical History:* Allergies, Medications, Pregnancy, Chronic Conditions.

2.  **Advanced Skin Treatment Consent**
    *   *Scope:* Facials, Chemical Peels, Microneedling.
    *   *Critical Checks:* Accutane usage (last 6 months), Retinol usage (last 3-5 days).

3.  **Permanent Makeup (PMU) Consent**
    *   *Scope:* Microblading, Lip Blush, Eyeliner.
    *   *Risks:* MRI interference, asymmetry, pigment fading.

4.  **Eyelash Extension Consent**
    *   *Scope:* Classic, Volume, Hybrid.
    *   *Risks:* Adhesive allergies, eye irritation.

5.  **Waxing & Hair Removal Consent**
    *   *Scope:* All waxing services.
    *   *Contraindications:* Skin lifting risks with Retin-A/Accutane.

6.  **Laser Hair Removal Consent**
    *   *Scope:* Laser/IPL.
    *   *Updates:* Added Fitzpatrick Skin Type selection (I-VI) for safety.

7.  **Body Treatment & Massage Consent**
    *   *Scope:* Massage, Body Contouring, Head Spa.
    *   *Policy:* Draping policy and inappropriate conduct warning.

8.  **Injectables (Botox/Filler)**
    *   *Status:* Included for future use/medical expansion.
    *   *Forms:* Botulinum Toxin Consent, Dermal Filler Consent.

---

## 3. 🚀 Implementation Summary

The implementation was carried out in `website-next/scripts/update-consent-forms.ts`.

### Key Technical Changes:

1.  **Automatic Service Linking:**
    *   The script now fetches all **Categories** from Payload CMS first.
    *   It creates a map of `slug` -> `id`.
    *   Forms are automatically linked to their required categories (e.g., "Advanced Skin" form links to `facial`, `medical-treatment` categories).

2.  **Structured Intake Fields:**
    *   All forms now use the `intakeFields` array structure.
    *   Fields are mapped to Customer Profile data where applicable (e.g., `mapToProfile: 'medicalHistory.allergies'`).

3.  **Bilingual Support Ready:**
    *   The structure supports `createLexicalContent` which can be expanded for bilingual text in the future.

---

## 4. Next Steps

1.  **Run Migration:** Execute the script to seed the database.
    ```bash
    npx tsx scripts/update-consent-forms.ts
    ```
2.  **Verify in Admin Panel:** Check Payload CMS to ensure forms are created and linked to categories correctly.
3.  **Frontend Integration:** Update the Booking Flow to query `consent-forms` based on the selected service's category.

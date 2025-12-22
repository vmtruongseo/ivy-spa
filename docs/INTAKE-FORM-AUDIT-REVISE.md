# INTAKE FORM AUDIT & REVISION PLAN

## Overview
This document audits the current implementation of Intake Forms against the original Markdown source files to ensure 1:1 fidelity and improved UX (converting text lists to checkboxes).

## 1. General Medical History Form (XERF)
**Source:** `Brief_Information/Consent Form/ref/CLIENT INTAKE FORM - XERF In Office Documents.md`
**Target:** `General Medical History Form` in `seed-markdown-consent-forms.ts`

### Discrepancies & Revision Plan

| Section / Question | Original Content | Current Seed Status | Revision Action |
| :--- | :--- | :--- | :--- |
| **Client Info** | Address, City, State, Zip, Phone (Home/Work/Cell), Family Doctor, Pharmacy | Simplified to Name, DOB, Phone, Gender, Emergency Contact | **Keep Simplified** (per user instruction to disable unnecessary fields). Ensure `Sex` -> `Gender`. |
| **Q1. Medical Illnesses** | "Disclose any history of heat urticaria, diabetes, autoimmune disorders..." + "Please List" | Boolean + Textarea | **Convert to Checkbox Group**: Heat urticaria, Diabetes, Autoimmune, Immunosuppression, Blood disorders, Cancer, Infections, Healing issues, Photosensitivity. |
| **Q2. Skin Conditions** | "Also disclose any history of vitiligo, eczema, melasma, psoriasis..." + "Please List" | Boolean + Textarea | **Convert to Checkbox Group**: Vitiligo, Eczema, Melasma, Psoriasis, Allergic dermatitis, Collagen diseases, Skin cancer. |
| **Q3. Doctor's Care** | Boolean + Reason | Boolean + Text | Keep as Boolean + Text (Reason). |
| **Q4. Medications** | Boolean + Please List | Boolean + Text | Keep as Boolean + Text (List). |
| **Q5. Gold Therapy** | Boolean | Boolean | Keep. |
| **Q6. Topical Products** | Please List | Textarea | Keep. |
| **Q7. Oral Steroids** | Boolean | Boolean | Keep. |
| **Q8. Allergies** | Boolean + Please List | Boolean + Text | Keep as Boolean + Text. |
| **Q9-15. History** | Boolean (Pregnant, PCOS, Herpes, Keloids, Seizures, Sores, Radiation) | Booleans | Keep. |
| **Q16. Blood Thinners** | Boolean + List Product/Date | Boolean | Add Text field for "Product name and date". |
| **Q17. Acids/Exfoliants** | Boolean + List Product/Date | Boolean | Add Text field for "Product name and date". |
| **Q18. Tattoos/Fillers** | Boolean + List Locations/Dates | Boolean | Add Text field for "Locations and dates". |
| **Q19. Botox** | Boolean + List Locations/Dates | Boolean | Add Text field for "Locations and dates". |
| **Q20-22. Accutane/Sun** | Boolean | Booleans | Keep. |

## 2. Acne Treatment / Chemical Peel
**Source:** `CLIENT INTAKE FORM - ACNE TREATMENT _ CHEMICAL PEEL.md`
**Status:** Mostly aligned.
**Action:** Verify "Medical History" is a checkbox group (already implemented).

## 3. CO2 Fractional Laser
**Source:** `CLIENT INTAKE FORM - CO2 FRACTIONAL LASER TREATMENT.md`
**Status:** Mostly aligned.
**Action:** Verify "Medical History" is a checkbox group.

## 4. Facial Treatment
**Source:** `CLIENT INTAKE FORM - FACIAL TREATMENT.md`
**Status:** Mostly aligned.
**Action:** Ensure "Medical & Skin History" questions are 1:1.

## 5. Massage & Hairwash
**Source:** `CLIENT INTAKE FORM - MASSAGE & HAIRWASH THERAPY.md`
**Status:** Mostly aligned.
**Action:** Verify "Medical Conditions" is a checkbox group.

---

## Implementation Notes
- **Multi-Checkbox Conversion:** For Q1 and Q2 of XERF, we will parse the descriptive text into structured options.
- **Conditional Fields:** Where "Please List" follows a "Yes/No", we will ensure the text field is available (UI handles logic, seed defines structure).
- **Labels:** Ensure all labels are bilingual (EN/VI).

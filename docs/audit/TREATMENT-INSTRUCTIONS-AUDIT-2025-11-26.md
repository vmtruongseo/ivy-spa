# 📝 Treatment Instructions Audit & Revision Report

**Date:** November 26, 2025
**Status:** ✅ Implemented
**Related Script:** `scripts/update-treatment-instructions.ts`

---

## 1. 🛡️ Audit & Analysis Report

We analyzed the requirements for **Pre-Treatment** and **After-Care** instructions across all service categories.

### Compliance & Safety Gaps Identified

| Category | Gap Identified | Risk Level | Fix Implemented |
| :--- | :--- | :--- | :--- |
| **Facials** | No specific instruction for Retinol/Acid usage before treatment. | 🟠 Medium | Added "Stop Retinol 1 week before" rule. |
| **Chemical Peels** | Missing strict "No Sun" and "No Picking" warnings. | 🔴 High | Added explicit "Do NOT pick or peel" warnings. |
| **Laser** | Missing "Shave 24h before" instruction. | 🟠 Medium | Added mandatory shaving instruction. |
| **PMU** | Missing "No Alcohol/Blood Thinners" rule. | 🔴 High | Added 24h prohibition on alcohol/aspirin. |
| **Lashes** | Missing "Keep dry for 24h" rule. | 🟠 Medium | Added standard lash retention rules. |

### Comparison: Before vs After Update

| Category | Before Update (Current State) | After Update (New Standard) |
| :--- | :--- | :--- |
| **Facials** | Generic skincare advice. Missing specific medical warnings. | **Specific Pre-Care:** Stop Retinol/Acids (1 week).<br>**Specific Post-Care:** No washing (6h), SPF 30+. |
| **Chemical Peels** | Vague "avoid sun" advice. No emergency protocols. | **Strict Protocols:** Mandatory "No Picking" rule.<br>**Emergency:** Contact info for infection/burns. |
| **Laser Hair Removal** | ❌ Missing entirely. | **Safety First:** Shave 24h prior (mandatory).<br>**Post-Care:** Cool compress, avoid heat (24h). |
| **PMU (Brows/Lips)** | ❌ Missing entirely. | **Medical Safety:** No Alcohol/Aspirin (24h prior).<br>**Healing:** Dry healing method enforced. |
| **Eyelash Extensions** | ❌ Missing entirely. | **Retention Rules:** Keep dry (24h), oil-free products only. |
| **Waxing** | Generic advice. | **Optimization:** Hair length check (1/4 inch).<br>**Safety:** No hot baths/tight clothes (24h). |
| **System Integration** | Manual text in descriptions. | **Automated:** Linked to Service Categories.<br>**Bilingual:** Fully translated (EN/VI). |

---

## 2. 📝 Proposed Revisions & New Instructions

We have standardized the instructions into **6 Core Sets**, covering both Pre-Care and After-Care where applicable.

### 1. Facials & Skincare (General)
*   **Applies to:** `facial`, `anti-aging`
*   **Pre:** Stop Retinol/Exfoliants (1 week).
*   **Post:** No washing face (6 hours), SPF 30+ daily.

### 2. Chemical Peels (Medical)
*   **Applies to:** `medical-treatment`, `advanced-treatment`
*   **Pre:** No sun exposure (2 weeks), Stop Retin-A (1 week).
*   **Post:** **Strict No Picking**, Hydrate, No Sun.
*   **Emergency:** Contact if pus or extreme heat occurs.

### 3. Laser Hair Removal
*   **Applies to:** `laser`, `laser-hair-removal`
*   **Pre:** Shave 24h before, No waxing/plucking (4 weeks).
*   **Post:** Cool compress, No hot showers (24h), SPF 50+.

### 4. Permanent Makeup (PMU)
*   **Applies to:** `pmu`
*   **Pre:** No Alcohol/Caffeine/Aspirin (24h).
*   **Post:** Dry healing (keep water off), No picking scabs.

### 5. Eyelash Extensions
*   **Applies to:** `lashes`
*   **Post Only:** Keep dry (24h), Clean daily with lash shampoo, No oil-based products.

### 6. Waxing
*   **Applies to:** `waxing`
*   **Pre:** Hair length check (1/4 inch), Exfoliate.
*   **Post:** No tight clothing, No hot baths (24h).

---

## 3. 🚀 Implementation Summary

The implementation was carried out in `website-next/scripts/update-treatment-instructions.ts`.

### Key Technical Features:

1.  **Bilingual Content:**
    *   All titles, descriptions, and timeline items are fully bilingual (English/Vietnamese).
    *   Example: "Immediately After" / "Ngay Sau Khi Làm".

2.  **Automatic Category Linking:**
    *   The script fetches Categories from the database and maps them by slug.
    *   Instructions are automatically linked to the correct Category IDs.

3.  **Type Separation:**
    *   The script automatically splits "Both" type instructions into separate `pre-treatment` and `after-care` entries in the database for better UI filtering.

---

## 4. Next Steps

1.  **Run Migration:** Execute the script to seed the database.
    ```bash
    npx tsx scripts/update-treatment-instructions.ts
    ```
2.  **Verify in Admin Panel:** Check Payload CMS under "Treatment Instructions".
3.  **Frontend Integration:** Update the Service Detail page to display these instructions dynamically.

# AUDIT ALL PAGE UI DESIGN & CHECKLIST

**Date:** December 1, 2025
**Status:** In Progress
**Goal:** Ensure UI/UX consistency with original design, feature completeness, and production readiness.

## 1. Overview Checklist

| Feature | Status | Notes |
| :--- | :--- | :--- |
| **Responsive Design** | ⚠️ Partial | Mobile menu needs polish; Grid layouts need testing on tablet. |
| **Dark Mode** | ⚠️ Partial | Text contrast issues in some cards; Backgrounds need verification. |
| **i18n (Lang Switcher)** | ⚠️ Partial | Content is localized, but some static labels are hardcoded. |
| **Performance** | ⏳ Pending | Images need `sizes` prop optimization; LCP check needed. |
| **SEO** | ⏳ Pending | Meta tags dynamic generation needs verification. |
| **Design System** | ✅ Mostly | Colors and Fonts are consistent (Tiffany Blue, Playfair, Futura). |

---

## 2. Page-Specific Audit

### 2.1. Service Category Page (`/services/category/[slug]`)
*   **URL Structure:** ✅ Fixed. Code supports slugs. Migration API created at `/api/migrate-slugs`.
*   **Hero Section:** ✅ Fixed. Added Price Range stats.
*   **Service Grid:** ✅ Fixed. Data fetching logic corrected.
*   **UI Spacing:** ✅ Fixed. Padding reduced to 16px.
*   **Meta Data:** ✅ Fixed. Dynamic title implemented.

### 2.2. Service Details Page (`/services/[slug]`)
*   **Components:** ✅ Fixed. Added `StickyBookingBar`, `ServiceProcess` (Dynamic), and `ServiceFAQ`.
*   **Content:** ✅ Schema updated. `Services` collection now supports `process`, `faqs`, and `relatedServices`.

### 2.3. Product Pages (Shop)
*   **Status:** ✅ Fixed.
*   **Requirements:** ✅ Category Grid added. Product List, Filter Sidebar, and Product Detail view verified.

### 2.4. Core Pages (About, Contact, Location)
*   **Contact:** ✅ Fixed. Connected to Payload CMS `contact-submissions` collection.
*   **Location:** ✅ Verified. Map integration uses iframe embed (no API key needed on client).

---

## 3. Refactoring Plan: Dynamic Pages

**Objective:** Move hardcoded page content into Payload CMS `pages` collection.

### 3.1. Schema Design (`collections/Pages.ts`)
*   **Status:** ✅ Completed.
*   **Blocks Implemented:** `HeroBlock`, `ContentBlock`, `GalleryBlock`, `CTABlock`, `ServiceGridBlock`.

### 3.2. Implementation Steps
1.  ✅ Define `Pages` collection in Payload.
2.  ✅ Create `app/(website)/[slug]/page.tsx` to render dynamic pages.
3.  ⏳ Migrate content from `about.tsx`, `contact.tsx` to CMS (Requires Content Entry).

---

## 4. Immediate Action Items (Next 2 Hours)

1.  [x] **Fix CSS:** Reduce padding in `CategoryCardOverlay`.
2.  [x] **Fix Logic:** Debug Service Category data fetching.
3.  [x] **Update UI:** Add Price Range & Quick Links to Category Hero.
4.  [x] **Data:** Run script to populate missing slugs (API Route created).
5.  [x] **Service Details:** Add Sticky Booking Bar.
6.  [x] **Contact:** Connect form to CMS.
7.  [x] **Shop:** Implement Category Grid and update Product Pages.
8.  [x] **Dynamic Pages:** Set up `Pages` collection and Block components.

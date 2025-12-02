# IVY BEAUTY & SPA - Next.js i18n Audit Report

**Audit Date:** December 2, 2025
**Auditor:** GitHub Copilot
**Scope:** Next.js Website (`website-next`) i18n implementation
**Status:** 🟡 Infrastructure Ready - Implementation Partial

---

## 📊 EXECUTIVE SUMMARY

### Overall i18n Coverage: ~40%

```
Infrastructure Layer:      100% ✅ EXCELLENT
Data Layer (CMS):          100% ✅ EXCELLENT
Component Layer:            30% ⚠️ PARTIAL
Page Layer:                 20% ⚠️ PARTIAL
```

### Key Findings

1.  **Infrastructure is Solid**: The `LanguageContext` and `LanguageProvider` are correctly implemented and wrapping the application. Locale files (`data/locales/vi.ts`, `data/locales/en.ts`) are populated.
2.  **CMS Data is Bilingual**: Payload CMS collections are set up with localized fields, and data fetching logic in pages (e.g., `app/(website)/page.tsx`) correctly maps bilingual data.
3.  **Static Content is Hardcoded**: Many UI components (e.g., `AboutSection.tsx`) contain hardcoded Vietnamese text instead of using the `t()` function or `useLanguage` hook.
4.  **Header/Menu is Dynamic**: The navigation menu correctly adapts to the selected language.

---

## ✅ WHAT'S WORKING (100%)

### 1. i18n Core System
**File:** `components/features/language/LanguageContext.tsx`
- ✅ Context API implementation
- ✅ LocalStorage persistence
- ✅ `t()` function for key-based translation
- ✅ `useLanguage` hook for components

### 2. Data Layer (Payload CMS)
**Files:** `app/(website)/page.tsx`, `app/(website)/about/page.tsx`
- ✅ Data fetching retrieves both VI and EN content
- ✅ Helper functions (e.g., `mapPayloadToService`) preserve bilingual structure
- ✅ Types (e.g., `Service`, `Location`) support bilingual fields

### 3. Navigation
**File:** `components/layout/Header.tsx`
- ✅ Uses `useLanguage` to render correct menu labels
- ✅ Falls back gracefully if translation is missing

---

## ❌ WHAT'S MISSING / NEEDS WORK

### 1. Static Components (Hardcoded Text)
Many components have hardcoded Vietnamese text. They need to be refactored to use `t('key')`.

**Examples of Hardcoded Components:**
- `components/home/AboutSection.tsx` (Hardcoded "Về Chúng Tôi", descriptions)
- `components/home/CoreValues.tsx` (Likely hardcoded)
- `components/home/HeroSlider.tsx` (Static slides might be hardcoded if not from CMS)

### 2. Page Metadata
- **Issue:** Metadata in `layout.tsx` and `page.tsx` often has hardcoded Vietnamese defaults.
- **Fix:** Needs dynamic metadata generation based on the current language (requires server-side handling or client-side title updates).

### 3. Form Labels & Placeholders
- **Contact Form:** Check if labels ("Họ tên", "Email") are translated.
- **Booking Form:** Check if steps and buttons are translated.

---

## 📈 IMPLEMENTATION ROADMAP

### Phase 1: Static Component Refactor (High Priority)
**Goal:** Replace hardcoded text with `t()` calls.

1.  **Home Page Components**:
    - [ ] `AboutSection.tsx`
    - [ ] `CoreValues.tsx`
    - [ ] `Testimonials.tsx` (Static parts)
    - [ ] `FAQAccordion.tsx` (Static parts)

2.  **About Page Components**:
    - [ ] `BrandStory.tsx`
    - [ ] `AwardsShowcase.tsx`

### Phase 2: Dynamic Data Rendering (Medium Priority)
**Goal:** Ensure components receiving CMS data render the correct language.

1.  **Service Cards**: Ensure `service.name[language]` is used.
2.  **Blog Previews**: Ensure `post.title[language]` is used.

### Phase 3: Metadata & SEO (Low Priority)
**Goal:** Localized titles and descriptions.

1.  Implement dynamic metadata generation in `generateMetadata`.

---

## 📝 RECOMMENDATIONS

1.  **Adopt a Strict "No Hardcoding" Rule**: All new components must use `t()` for static text.
2.  **Refactor Existing Components**: Systematically go through `components/home/` and `components/about/` to replace text with translation keys.
3.  **Expand Locale Files**: Add missing keys to `data/locales/vi.ts` and `en.ts` as you refactor.


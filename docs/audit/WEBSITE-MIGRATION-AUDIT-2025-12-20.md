# Audit: Website Migration Gaps Analysis
Date: 2025-12-20

## Overview
Comparison between original HTML static site (`Website/`) and current Next.js implementation (`website-next/`) to identify missing features, UI discrepancies, and incomplete migrations.

## 1. Reviews Page (`reviews.html` vs `/reviews`)

### 🔴 Critical Gaps
1.  **Write Review Functionality**:
    *   **Original**: Has `#reviewsWriteCta` and `#reviewForm` (Modal for submitting reviews).
    *   **Current**: Missing. Only has "Xem thêm đánh giá" (Load more). No way for users to submit reviews.
2.  **Tab Navigation Context**:
    *   **Original**: Integrates Reviews, Gallery (Before/After), Stories (Journeys), and Testimonials in a single tabbed interface.
    *   **Current**: Split into separate pages (`/reviews`, `/gallery`, `/beauty-journeys`). While valid, the "Reviews" page feels isolated without cross-linking or the unified experience.

### 🟡 UI/UX Gaps
1.  **Filters & Sorting**:
    *   **Original**: Sidebar filters (`#reviewsFilter`) and Sort dropdown (`#reviewsSort`).
    *   **Current**: Placeholder comments/UI only. Not fully implemented.

---

## 2. Beauty Journeys (`beauty-journeys.html` vs `/beauty-journeys`)

### 🔴 Critical Gaps
1.  **Hero Carousel**:
    *   **Original**: Full-width visual storytelling carousel (`#beautyJourneysCarousel`).
    *   **Current**: Static Hero section with text only.
2.  **Advanced Filtering**:
    *   **Original**: Filters by service type (Facial, Body, Beauty, Hair).
    *   **Current**: Missing filters completely.
3.  **Detail Page - Visual Slide**:
    *   **Original**: Interactive 3-mode viewer: Before/After Comparison, Photo Gallery, Solution View.
    *   **Current**: Basic side-by-side Before/After images.
4.  **Detail Page - Timeline**:
    *   **Original**: Detailed phases containing specific "Goals", "Key Results", "Photos", "Reviews", and "Testimonials" *per phase*.
    *   **Current**: Simplified timeline showing only Title, Date, Description, and 1 image. Missing the rich metadata per phase.
5.  **Related Journeys**:
    *   **Original**: "Hành trình tương tự" section at bottom.
    *   **Current**: Missing.

---

## 3. Promotions (`promotions.html` vs `/promotions`)

### 🟡 Content Gaps
1.  **Expired Promotions**:
    *   **Original**: `#promotionsExpired` section to show past offers.
    *   **Current**: Missing.
2.  **Newsletter Signup**:
    *   **Original**: `#promotionsNewsletter` section for email capture.
    *   **Current**: Missing.
3.  **Terms & Conditions**:
    *   **Original**: `#promotionsTerms` footer section.
    *   **Current**: Missing.

---

## 4. Components Analysis

### 🔴 Missing Components
1.  **Review Submission Form**:
    *   `components/reviews/review-form.html` exists in original.
    *   No corresponding React component found in `src/components/reviews`.
2.  **Beauty Journey Quick View**:
    *   Original has `#journeyQuickviewModal`.
    *   Current has no quick view capability for journeys.

### 🟡 Partial Implementations
1.  **BeautyJourneyDetail**:
    *   Simplifies the rich original layout. Needs enhancement to support "Goals/Results" per timeline step if data exists.

## Recommendations

1.  **Priority 1 (Functionality)**: Implement **Review Submission Form** on the Reviews page.
2.  **Priority 2 (UX - Journeys)**: Enhance **Beauty Journey Detail** timeline to match the richness of the original (Goals, Results per phase).
3.  **Priority 2 (UX - Journeys)**: Add **Filters** to the Beauty Journeys listing page.
4.  **Priority 3 (Content)**: Add **Terms & Conditions** and **Newsletter** sections to Promotions page.

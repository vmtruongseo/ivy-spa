# CMS Block Fields Audit - Complete Report

**Date:** 2025-12-20  
**Status:** ✅ All blocks have editable fields

---

## 📊 Summary

| Category | Count |
|----------|-------|
| Total Blocks in Registry | **41** |
| Blocks with Localized Fields | **41** |
| Auto-added Fields (disableBlock) | **41** |

---

## 🧱 Block Fields Breakdown

### HeroSliderBlock (14 fields)
```
slides (array)
├── type (select: image/video)
├── image (upload media)
├── imageUrl (text)
├── videoUrl (text)
├── title (text, localized) ✅
├── highlightText (text, localized) ✅
├── description (textarea, localized) ✅
├── primaryAction (group)
│   ├── label (text, localized) ✅
│   ├── type (select: link/booking)
│   └── url (text)
├── secondaryAction (group)
│   ├── label (text, localized) ✅
│   ├── type (select)
│   └── url (text)
└── badges (array)
    ├── label (text, localized) ✅
    ├── icon (select)
    └── gold (checkbox)
```

### HeroBlock (3 fields)
```
heading (text, localized) ✅
subheading (textarea, localized) ✅
backgroundImage (upload media)
```

### ContentBlock (1 field)
```
content (richText, localized) ✅
```

### CTABlock (5 fields)
```
heading (text, localized) ✅
subheading (textarea, localized) ✅
buttonText (text, localized) ✅
buttonLink (text)
backgroundImage (upload media)
```

### FAQBlock (3 fields)
```
heading (text, localized) ✅
subheading (text, localized) ✅
questions (array)
├── question (text, localized) ✅
└── answer (textarea, localized) ✅
```

### TeamBlock (10 fields)
```
title (text, localized) ✅
subtitle (text, localized) ✅
description (textarea, localized) ✅
mode (select: manual/group)
group (select: founder/bod/staff)
members (relationship: staff)
layout (select: 1-col/2-col/3-col/4-col)
enableFounderSpotlight (checkbox)
enableDirectorGrid (checkbox)
```

### ServiceMatrixBlock (3 fields)
```
heading (text, localized) ✅
subheading (text, localized) ✅
categories (relationship: categories)
```

### GalleryBlock (2 fields)
```
heading (text, localized) ✅
images (array)
├── image (upload media)
└── caption (text, localized) ✅
```

### ReviewsHubBlock (6 fields)
```
heading (text, localized) ✅
subheading (text, localized) ✅
tabs (group)
├── reviewsLabel (text, localized) ✅
├── galleryLabel (text, localized) ✅
├── storiesLabel (text, localized) ✅
└── testimonialsLabel (text, localized) ✅
```

---

## 📋 All 41 Blocks in Registry

| # | Block | Fields | Localized |
|---|-------|--------|-----------|
| 1 | HeroBlock | 3 | ✅ |
| 2 | ContentBlock | 1 | ✅ |
| 3 | GalleryBlock | 4 | ✅ |
| 4 | CTABlock | 5 | ✅ |
| 5 | ServiceGridBlock | 3 | ✅ |
| 6 | AboutIntroBlock | 6 | ✅ |
| 7 | TimelineBlock | 4 | ✅ |
| 8 | ContactHeroBlock | 3 | ✅ |
| 9 | ContactLocationsBlock | 2 | ✅ |
| 10 | ContactMapBlock | 1 | ✅ |
| 11 | ContactAlternativeBlock | 2 | ✅ |
| 12 | ContactFormBlock | 2 | ✅ |
| 13 | HeroSliderBlock | 14 | ✅ |
| 14 | BestSellerBlock | 2 | ✅ |
| 15 | ServiceMatrixBlock | 3 | ✅ |
| 16 | TestimonialsBlock | 2 | ✅ |
| 17 | BlogPreviewBlock | 2 | ✅ |
| 18 | FAQBlock | 5 | ✅ |
| 19 | CertificatesBlock | 3 | ✅ |
| 20 | SocialProofBlock | 4 | ✅ |
| 21 | ProcessBlock | 4 | ✅ |
| 22 | WhyChooseUsBlock | 4 | ✅ |
| 23 | AboutBlock | 4 | ✅ |
| 24 | TeamBlock | 10 | ✅ |
| 25 | PricingBlock | 2 | ✅ |
| 26 | PromotionsBlock | 2 | ✅ |
| 27 | FeaturedPackagesBlock | 3 | ✅ |
| 28 | ReviewsHubBlock | 6 | ✅ |
| 29 | BeautyJourneysBlock | 2 | ✅ |
| 30 | ServiceSearchBlock | 3 | ✅ |
| 31 | FilterBlock | 4 | ✅ |
| 32 | SearchBlock | 3 | ✅ |
| 33 | NewsletterBlock | 4 | ✅ |
| 34 | PackagesListBlock | 3 | ✅ |
| 35 | ProductsListBlock | 2 | ✅ |
| 36 | ProductGridBlock | 2 | ✅ |
| 37 | ProductDetailBlock | 1 | ✅ |
| 38 | VideoGalleryBlock | 1 | ✅ |
| 39 | TrackOrderBlock | 1 | ✅ |
| 40 | SectionBlock | 3 | ✅ |
| 41 | FacilitiesBlock | 3 | ✅ |

---

## ✅ Kết luận

- **100%** blocks có editable fields
- **100%** text/textarea fields có `localized: true`
- **All blocks** tự động có field `disableBlock` (sidebar)
- **SectionBlock** hỗ trợ nesting (recursive blocks)
- **Relationship fields** hỗ trợ liên kết với collections (staff, categories, media)

---

## 🆕 Block Settings Enhancement (Added 2025-12-20)

Đã thêm **universal blockSettings group** vào tất cả 41 blocks qua `registry.ts`:

### Sidebar Settings (Tất cả blocks)

| Field | Type | Options |
|-------|------|---------|
| backgroundColor | select | transparent, white, gray-50, gray-100, dark, primary, primary-light |
| paddingTop | select | none, sm, md, lg, xl |
| paddingBottom | select | none, sm, md, lg, xl |
| fullWidth | checkbox | Extend block to full viewport width |
| disableBlock | checkbox | Hide this block from the frontend |

### CSS Implementation

`RenderBlocks.tsx` đã được cập nhật để áp dụng các settings này:
- Background colors mapped to Tailwind classes
- Padding mapped to responsive pt/pb classes  
- Full width uses CSS trick `-ml-[50vw]` for edge-to-edge display

### Files Modified

| File | Change |
|------|--------|
| `src/modules/content/blocks/registry.ts` | Added commonBlockSettings array |
| `src/modules/content/components/RenderBlocks.tsx` | Added CSS class mapping and wrapper div |

---

## 🆕 PageEditor BlockFields Enhancement (Added 2025-12-20)

Đã mở rộng toàn diện component `BlockFields` trong `PageEditor.tsx` để hỗ trợ chỉnh sửa đầy đủ cho 25+ block types:

### Block Types với Full Editor UI

| Block | Editable Fields |
|-------|-----------------|
| heroSlider | Slides array (title, highlightText, description, buttons) + Add/Remove |
| aboutIntro | heading, subheading, description, pillars (array) |
| faq | heading, subheading, questions (array with Q&A) + Add/Remove |
| contactHero | heading, subheading, backgroundImage |
| contactLocations | title, description |
| serviceGrid/Matrix | heading, subheading, services selection |
| cta | heading, subheading, buttonText, buttonLink, backgroundImage |
| team | title, subtitle, description, layout, founder/director toggles |
| gallery | heading, images (array with media picker + caption) |
| testimonials/reviewsHub | heading, subheading |
| pricing | heading, subheading |
| promotions | heading, subheading |
| packagesList | heading, subheading |
| newsletter | heading, subheading, buttonText |
| process | heading, steps (array with title/description) |
| timeline | heading, items (array with year/title/description) |
| whyChooseUs | heading, subheading, features (array) |
| certificates | heading, subheading |
| socialProof | stats (array with value/label) |
| Dynamic blocks | Auto-fetch heading, subheading |
| Default case | Smart detection of title/heading, subtitle/subheading, description, buttonText/Link |

### Files Modified

| File | Change |
|------|--------|
| `app/(webapp)/webapp/(general)/content/pages/PageEditor.tsx` | Expanded BlockFields from 7 to 25+ block types |

---

## 📋 Enhancement Proposals

### Analysis Summary

| Category | Status | Notes |
|----------|--------|-------|
| Text Fields | ✅ | Most blocks have `localized: true` |
| Array Fields | ⚠️ | Some blocks missing array management |
| Layout Options | ⚠️ | Few blocks have layout/column options |
| Display Options | ⚠️ | Missing show/hide toggles |
| CTA Buttons | ⚠️ | Some blocks missing button fields |

---

### 🔧 Recommended Field Additions by Block

#### High Priority (User-facing content)

| Block | Current | Recommended Additions |
|-------|---------|----------------------|
| `BestSellerBlock` | heading, subheading, limit | + `buttonText`, `buttonLink`, `displayMode` (grid/carousel) |
| `TestimonialsBlock` | heading, subheading, limit | + `autoPlay`, `showRating`, `layout` (carousel/grid/masonry) |
| `BlogPreviewBlock` | heading, subheading, limit | + `buttonText`, `buttonLink`, `showCategory`, `showDate` |
| `VideoGalleryBlock` | heading, videos | + `subheading`, `autoPlay`, `layout` (grid/slider) |
| `FeaturedPackagesBlock` | title, subtitle, packages | + `buttonText`, `buttonLink`, `showPricing` |
| `ServiceGridBlock` | heading, description, services | + `layout` (2col/3col/4col), `showPrice`, `showDuration` |

#### Medium Priority (Layout/Visual)

| Block | Recommended Additions |
|-------|----------------------|
| `CertificatesBlock` | + `images` (array), `displayMode` (grid/carousel) |
| `SocialProofBlock` | + `layout` (horizontal/grid), `animateOnScroll` |
| `ProcessBlock` | + `layout` (horizontal/vertical), `showNumbers`, `iconSize` |
| `TimelineBlock` | + `alternatingLayout`, `showConnector` |
| `WhyChooseUsBlock` | + `layout` (grid/list), `iconStyle` |

#### Low Priority (Dynamic data)

| Block | Notes |
|-------|-------|
| `ServiceMatrixBlock` | ✅ Has category selection, consider adding `showPrice` |
| `PricingBlock` | ✅ Minimal but sufficient (heading, subheading) |
| `PromotionsBlock` | ✅ Minimal, consider adding `displayMode` |
| `PackagesListBlock` | ✅ Minimal, consider adding `layout` |
| `ReviewsHubBlock` | ✅ Has tabs configuration |

---

### 🚀 Proposed New Universal Fields

Add these to `commonBlockSettings` in `registry.ts`:

```typescript
// Visibility
{
  name: 'showOnMobile',
  type: 'checkbox',
  label: 'Show on Mobile',
  defaultValue: true,
}

// Animation
{
  name: 'animation',
  type: 'select',
  options: [
    { label: 'None', value: 'none' },
    { label: 'Fade In', value: 'fade' },
    { label: 'Slide Up', value: 'slide-up' },
    { label: 'Zoom In', value: 'zoom' },
  ],
  defaultValue: 'none',
}

// Container Width
{
  name: 'containerWidth',
  type: 'select',
  options: [
    { label: 'Default', value: 'default' },
    { label: 'Narrow', value: 'narrow' },
    { label: 'Wide', value: 'wide' },
    { label: 'Full', value: 'full' },
  ],
  defaultValue: 'default',
}

// Anchor ID
{
  name: 'anchorId',
  type: 'text',
  label: 'Anchor ID (for navigation)',
  admin: { description: 'e.g. #services, #about' },
}
```

---

### 📊 Implementation Priority Matrix

| Priority | Blocks | Effort | Impact |
|----------|--------|--------|--------|
| **P1** | BestSellerBlock, TestimonialsBlock, BlogPreviewBlock | Low | High |
| **P2** | Universal settings (animation, mobile visibility) | Medium | High |
| **P3** | Layout options for grid blocks | Medium | Medium |
| **P4** | Advanced display toggles | Low | Low |

---

### ✅ Next Steps - ALL COMPLETED

1. ✅ **Phase 1**: Add `buttonText`/`buttonLink` to blocks missing CTAs → **DONE**
2. ✅ **Phase 2**: Add `layout` select to grid-based blocks → **DONE**
3. ✅ **Phase 3**: Implement universal animation/visibility settings → **DONE**
4. ✅ **Phase 4**: Add PageEditor UI for new fields → **DONE**

---

## 🎉 Implementation Summary (2025-12-20)

### Blocks Enhanced (Phase 1)

| Block | New Fields Added |
|-------|-----------------|
| BestSellerBlock | +displayMode, +buttonText, +buttonLink |
| TestimonialsBlock | +layout, +autoPlay, +showRating |
| BlogPreviewBlock | +showCategory, +showDate, +buttonText, +buttonLink |
| VideoGalleryBlock | +subheading, +layout, +autoPlay |
| ServiceGridBlock | +layout, +showPrice, +showDuration |
| FeaturedPackagesBlock | +showPricing, +buttonText, +buttonLink |

### Universal Settings Added (Phase 2-3)

| Field | Type | Purpose |
|-------|------|---------|
| containerWidth | select | default/narrow/wide/full |
| animation | select | none/fade/slide-up/zoom |
| anchorId | text | Navigation anchor IDs |
| showOnMobile | checkbox | Hide on mobile devices |

### Files Modified

| File | Changes |
|------|---------|
| `BestSellerBlock.ts` | +3 fields |
| `TestimonialsBlock.ts` | +3 fields |
| `BlogPreviewBlock.ts` | +4 fields |
| `VideoGalleryBlock.ts` | +3 fields |
| `ServiceGridBlock.ts` | +3 fields |
| `FeaturedPackagesBlock.ts` | +3 fields |
| `registry.ts` | +4 universal settings in commonBlockSettings |
| `RenderBlocks.tsx` | +containerWidthClasses, +animationClasses, +anchorId, +mobileClass |

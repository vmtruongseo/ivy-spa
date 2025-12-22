# Dynamic Pages Migration Audit

**Date:** December 18, 2025  
**Status:** In Progress  
**Purpose:** Comprehensive audit of all content blocks, pages, and UI components

---

## 📊 Executive Summary

| Metric | Count | Status |
|--------|-------|--------|
| **Backend Block Definitions** | 40 | ✅ Complete |
| **Website Frontend Components** | 42 | ✅ Complete |
| **Admin Preview Components** | 23 | ⚠️ Partial |
| **Seeded Pages** | 20+ | ✅ Complete |
| **Template Pages** | 9 | ✅ Added |

---

## 🧱 Block Component Inventory

### Backend Blocks (Payload CMS Schema)

**Location:** `src/modules/content/blocks/`

| # | Block Slug | File | Description | i18n | Dark Mode |
|---|------------|------|-------------|------|-----------|
| 1 | `hero` | HeroBlock.ts | Page hero with heading/subheading | ✅ | ✅ |
| 2 | `heroSlider` | HeroSliderBlock.ts | Homepage fullscreen slider | ✅ | ✅ |
| 3 | `content` | ContentBlock.ts | Rich text content | ✅ | ✅ |
| 4 | `section` | SectionBlock.ts | Multi-column layout container | ✅ | ✅ |
| 5 | `serviceGrid` | ServiceGridBlock.ts | Service cards grid | ✅ | ✅ |
| 6 | `serviceMatrix` | ServiceMatrixBlock.ts | 6-category service matrix | ✅ | ✅ |
| 7 | `serviceSearch` | ServiceSearchBlock.ts | Service search with filters | ✅ | ⚠️ |
| 8 | `aboutIntro` | AboutIntroBlock.ts | About page intro with values | ✅ | ✅ |
| 9 | `about` | AboutBlock.ts | About IVY section | ✅ | ✅ |
| 10 | `timeline` | TimelineBlock.ts | Brand story timeline | ✅ | ✅ |
| 11 | `contactHero` | ContactHeroBlock.ts | Contact page hero | ✅ | ✅ |
| 12 | `contactForm` | ContactFormBlock.ts | Contact form with validation | ✅ | ✅ |
| 13 | `contactLocations` | ContactLocationsBlock.ts | Branch locations cards | ✅ | ✅ |
| 14 | `contactMap` | ContactMapBlock.ts | Google Maps embed | ✅ | ✅ |
| 15 | `contactAlternative` | ContactAlternativeBlock.ts | Alternative contact methods | ✅ | ⚠️ |
| 16 | `bestSeller` | BestSellerBlock.ts | Featured services carousel | ✅ | ✅ |
| 17 | `testimonials` | TestimonialsBlock.ts | Customer testimonials | ✅ | ✅ |
| 18 | `socialProof` | SocialProofBlock.ts | Review stats display | ✅ | ✅ |
| 19 | `reviewsHub` | ReviewsHubBlock.ts | Full reviews page content | ✅ | ✅ |
| 20 | `faq` | FAQBlock.ts | FAQ accordion | ✅ | ✅ |
| 21 | `certificates` | CertificatesBlock.ts | Awards/certificates carousel | ✅ | ✅ |
| 22 | `gallery` | GalleryBlock.ts | Image gallery | ✅ | ✅ |
| 23 | `videoGallery` | VideoGalleryBlock.ts | Video gallery with player | ✅ | ⚠️ |
| 24 | `blogPreview` | BlogPreviewBlock.ts | Blog posts preview | ✅ | ✅ |
| 25 | `cta` | CTABlock.ts | Call-to-action section | ✅ | ✅ |
| 26 | `process` | ProcessBlock.ts | Service process steps | ✅ | ✅ |
| 27 | `whyChooseUs` | WhyChooseUsBlock.ts | Core values/benefits | ✅ | ✅ |
| 28 | `team` | TeamBlock.ts | Staff/team grid | ✅ | ✅ |
| 29 | `pricing` | PricingBlock.ts | Pricing tables | ✅ | ✅ |
| 30 | `promotions` | PromotionsBlock.ts | Promotions grid | ✅ | ✅ |
| 31 | `featured-packages` | FeaturedPackagesBlock.ts | Treatment packages | ✅ | ✅ |
| 32 | `packagesList` | PackagesListBlock.ts | All packages listing | ✅ | ✅ |
| 33 | `beautyJourneys` | BeautyJourneysBlock.ts | Customer journeys | ✅ | ✅ |
| 34 | `newsletter` | NewsletterBlock.ts | Email subscription | ✅ | ✅ |
| 35 | `filter` | FilterBlock.ts | Filter controls | ✅ | ⚠️ |
| 36 | `search` | SearchBlock.ts | Search bar | ✅ | ⚠️ |
| 37 | `productsList` | ProductsListBlock.ts | Products listing | ✅ | ✅ |
| 38 | `productGrid` | ProductGridBlock.ts | Products grid | ✅ | ✅ |
| 39 | `productDetail` | ProductDetailBlock.ts | Product detail view | ✅ | ✅ |
| 40 | `trackOrder` | TrackOrderBlock.ts | Order tracking form | ✅ | ⚠️ |

---

### Website Frontend Components

**Location:** `src/modules/content/components/blocks/`

| # | Component | Lines | Server/Client | Payload Data |
|---|-----------|-------|---------------|--------------|
| 1 | AboutBlock.tsx | 407 | Client | ❌ Static |
| 2 | AboutIntroBlock.tsx | 1789 | Client | ❌ Props |
| 3 | BeautyJourneysBlock.tsx | 1874 | Server | ✅ getPayload |
| 4 | BestSellerBlock.tsx | 1037 | Client | ❌ Props |
| 5 | BlogPreviewBlock.tsx | 1781 | Server | ✅ getPayload |
| 6 | CertificatesBlock.tsx | 1354 | Client | ❌ Static |
| 7 | ContactFormBlock.tsx | 789 | Server | ✅ Dynamic |
| 8 | ContactHeroBlock.tsx | 357 | Client | ❌ Props |
| 9 | ContactLocationsBlock.tsx | 662 | Server | ✅ getPayload |
| 10 | ContactMapBlock.tsx | 263 | Client | ❌ Props |
| 11 | ContentBlock.tsx | 453 | Client | ❌ Props |
| 12 | CTABlock.tsx | 2164 | Client | ❌ Props |
| 13 | FAQBlock.tsx | 1249 | Client | ❌ Static/Props |
| 14 | FeaturedPackagesBlock.tsx | 2433 | Server | ✅ getPayload |
| 15 | FilterBlock.tsx | 2889 | Client | ❌ Props |
| 16 | GalleryBlock.tsx | 686 | Client | ❌ Props |
| 17 | HeroBlock.tsx | 1291 | Client | ❌ Props |
| 18 | HeroSliderBlock.tsx | 3500 | Client | ❌ Props |
| 19 | NewsletterBlock.tsx | 3777 | Client | ❌ Props |
| 20 | PackagesListBlock.tsx | 1117 | Server | ✅ getPayload |
| 21 | PricingBlock.tsx | 3006 | Server | ✅ getPayload |
| 22 | ProcessBlock.tsx | 2117 | Client | ❌ Props |
| 23 | ProductDetailBlock.tsx | 2346 | Server | ✅ getPayload |
| 24 | ProductGridBlock.tsx | 2724 | Server | ✅ getPayload |
| 25 | ProductsListBlock.tsx | 2240 | Server | ✅ getPayload |
| 26 | PromotionsBlock.tsx | 2092 | Server | ✅ getPayload |
| 27 | ReviewsHubBlock.tsx | 5106 | Server | ✅ getPayload |
| 28 | ReviewsHubClient.tsx | 7398 | Client | ❌ Props |
| 29 | SearchBlock.tsx | 1369 | Client | ❌ Props |
| 30 | SectionBlock.tsx | 2781 | Server | ✅ Recursive |
| 31 | ServiceGridBlock.tsx | 1299 | Server | ✅ getPayload |
| 32 | ServiceMatrixBlock.tsx | 2111 | Server | ✅ getPayload |
| 33 | ServiceSearchBlock.tsx | 1796 | Server | ✅ getPayload |
| 34 | ServiceSearchClient.tsx | 11753 | Client | ❌ Props |
| 35 | SocialProofBlock.tsx | 490 | Client | ❌ Static |
| 36 | TeamBlock.tsx | 2461 | Server | ✅ getPayload |
| 37 | TestimonialsBlock.tsx | 1563 | Client | ❌ Props |
| 38 | TimelineBlock.tsx | 2779 | Client | ❌ Props |
| 39 | TrackOrderBlock.tsx | 2149 | Client | ❌ Props |
| 40 | VideoGalleryBlock.tsx | 1933 | Server | ✅ getPayload |
| 41 | WhyChooseUsBlock.tsx | 849 | Client | ❌ Static |
| 42 | ContactAlternativeBlock.tsx | 311 | Client | ❌ Props |

---

## 📄 Page Inventory

### Seeded Pages (seed-pages.ts)

| # | Slug | Title (EN) | Blocks Used | Status |
|---|------|------------|-------------|--------|
| 1 | `home` | Home | heroSlider, whyChooseUs, about, bestSeller, featured-packages, serviceMatrix, certificates, testimonials, faq, socialProof, gallery, blogPreview, cta | ✅ |
| 2 | `about` | About Us | hero, aboutIntro, timeline | ✅ |
| 3 | `contact` | Contact Us | contactHero, contactLocations, section(contactForm) | ✅ |
| 4 | `services` | Our Services | hero, serviceMatrix, process, whyChooseUs, testimonials, cta | ✅ |
| 5 | `products` | Products | hero, productsList | ✅ |
| 6 | `gallery` | Gallery | hero, gallery | ✅ |
| 7 | `faq` | FAQ | hero, faq | ✅ |
| 8 | `pricing` | Pricing | hero, pricing, promotions | ✅ |
| 9 | `team` | Our Team | hero, team | ✅ |
| 10 | `booking-guide` | Booking Guide | hero, content | ✅ |
| 11 | `services-search` | Search Services | serviceSearch | ✅ |
| 12 | `reviews` | Reviews | hero, socialProof, reviewsHub | ✅ |
| 13 | `promotions` | Promotions | hero, promotions, newsletter, promotions(expired), content | ✅ |
| 14 | `packages` | Packages | hero, packagesList | ✅ |
| 15 | `beauty-journeys` | Beauty Journeys | hero, beautyJourneys | ✅ |
| 16 | `privacy-policy` | Privacy Policy | hero, content | ✅ |
| 17 | `terms-of-service` | Terms of Service | hero, content | ✅ |
| 18 | `videos` | Videos | hero, videoGallery | ✅ |
| 19 | `blog` | Blog | hero, blogPreview | ✅ |

### Template Pages (for dynamic routes)

| # | Slug | Purpose |
|---|------|---------|
| 1 | `template-service-category` | Service category pages |
| 2 | `template-service-detail` | Individual service pages |
| 3 | `template-product-category` | Product category pages |
| 4 | `template-product-detail` | Individual product pages |
| 5 | `template-blog-category` | Blog category pages |
| 6 | `template-blog-detail` | Individual blog posts |
| 7 | `template-package-detail` | Package detail pages |
| 8 | `template-beauty-journey-detail` | Journey detail pages |
| 9 | `template-promotion-detail` | Promotion detail pages |

---

## 🎨 UI Style Compliance

### Design System Reference

Based on `docs/Content_Plan/PAGES-CHECKLIST.md`:

| Element | Standard | Status |
|---------|----------|--------|
| **Primary Color** | `#0ABAB5` (Tiffany Blue) | ✅ |
| **Gold Accent** | `#BF9850` | ✅ |
| **Ink Color** | `#2B2C28` | ✅ |
| **Body Background** | `#FFFAFB` | ✅ |
| **Heading Font** | Playfair Bold | ✅ |
| **UI Font** | Montserrat Medium/Semibold | ✅ |
| **Body Font** | Futura Book | ✅ |
| **White Space** | Minimum 40% | ⚠️ Varies |
| **Section Gaps** | ≥ 48px | ✅ |
| **Card Padding** | ≥ 24px | ✅ |

### i18n Integration Status

| Feature | Location | Status |
|---------|----------|--------|
| Language Switcher | Header | ✅ Implemented |
| Content Localization | All blocks | ✅ EN/VI |
| URL Locale Prefix | Middleware | ✅ `/en/`, `/vi/` |
| Date/Time Format | Settings | ✅ Localized |
| Currency Format | Settings | ✅ Dynamic |

### Dark Mode Status

| Component Type | Coverage | Notes |
|----------------|----------|-------|
| Layout/Header | ✅ 100% | Full dark mode |
| Footer | ✅ 100% | Full dark mode |
| Hero Blocks | ✅ 100% | Background images adapt |
| Content Blocks | ✅ 90% | Minor text issues |
| Form Components | ✅ 100% | Borders/inputs styled |
| Cards/Modals | ✅ 95% | Some shadows need tuning |

---

## 🔧 Code Architecture

### RenderBlocks Synchronization

> ⚠️ **CRITICAL:** Two RenderBlocks files must stay in sync!

| File | Purpose | Block Count |
|------|---------|-------------|
| `components/blocks/RenderBlocks.tsx` | Admin Preview | 23 |
| `src/modules/content/components/RenderBlocks.tsx` | **Website** | 40 |

**Gap:** Admin preview missing 17 blocks. These won't show in PageEditor preview but will render on website.

### Dynamic Import Pattern

Server-component blocks use dynamic imports to prevent Payload code leaking into client bundles:

```tsx
// CORRECT - Dynamic import for server components
const TeamBlock = dynamic(() => import('./blocks/TeamBlock').then(mod => mod.TeamBlock));

// WRONG - Static import causes build errors
import { TeamBlock } from './blocks/TeamBlock'; // ❌ Will bundle server code!
```

---

## ✅ Verification Checklist

- [x] All 40 backend blocks defined
- [x] All 40 blocks mapped in website RenderBlocks
- [x] Seed script includes all pages
- [x] Template pages for dynamic routes
- [x] i18n content for EN/VI
- [ ] Verify all blocks render in browser
- [ ] Test dark mode toggle on all pages
- [ ] Validate WebApp settings integration

---

## 📝 Next Steps

1. **Run Seed Script:** `npx ts-node src/scripts/seed-pages.ts`
2. **Verify Pages:** Navigate to `/webapp/content/pages`
3. **Test Rendering:** Visit each public page
4. **Dark Mode Audit:** Toggle dark mode on each page
5. **i18n Audit:** Switch languages on each page

---

## 📊 HTML to Next.js Component Mapping

### Homepage Modules Comparison

| # | Original HTML Component | File | Next.js Block | Status |
|---|------------------------|------|---------------|--------|
| 1 | `hero-slider-fullscreen.html` | components/homepage/ | `heroSlider` | ✅ |
| 2 | `core-value-cards.html` | components/homepage/ | `whyChooseUs` | ✅ |
| 3 | `certificates-carousel.html` | components/homepage/ | `certificates` | ✅ |
| 4 | `service-matrix.html` | components/services/ | `serviceMatrix` | ✅ |
| 5 | `faq-accordion.html` | components/faq/ | `faq` | ✅ |
| 6 | `social-proof.html` | components/reviews/ | `socialProof` | ✅ |
| 7 | `media-gallery.html` | components/gallery/ | `gallery` | ✅ |
| 8 | `best-seller-carousel.html` | components/services/ | `bestSeller` | ✅ |
| 9 | `testimonials.html` | components/reviews/ | `testimonials` | ✅ |

### About Page Modules

| # | Original HTML | Next.js Block | Status |
|---|--------------|---------------|--------|
| 1 | `promo-announcement.html` | N/A (popup) | ⚠️ |
| 2 | `about-intro.html` | `aboutIntro` | ✅ |
| 3 | `brand-story.html` | `timeline` | ✅ |
| 4 | `expert-team.html` | `team` | ✅ |
| 5 | `facilities.html` | `gallery` | ✅ |
| 6 | `awards-showcase.html` | `certificates` | ✅ |
| 7 | `contact-section.html` | `contactForm` | ✅ |
| 8 | `hotline-cta.html` | `cta` | ✅ |

### Services Page Modules

| # | Original HTML | Next.js Block | Status |
|---|--------------|---------------|--------|
| 1 | `services-hero.html` | `hero` | ✅ |
| 2 | `services-tabs.html` | `serviceMatrix` | ✅ |
| 3 | `best-seller-carousel.html` | `bestSeller` | ✅ |
| 4 | `why-choose-ivy.html` | `whyChooseUs` | ✅ |
| 5 | `service-process.html` | `process` | ✅ |

### Contact Page Modules

| # | Original HTML | Next.js Block | Status |
|---|--------------|---------------|--------|
| 1 | `contact-hero.html` | `contactHero` | ✅ |
| 2 | `contact-form.html` | `contactForm` | ✅ |
| 3 | `contact-locations.html` | `contactLocations` | ✅ |
| 4 | `contact-map.html` | `contactMap` | ✅ |
| 5 | `contact-alternative.html` | `contactAlternative` | ⚠️ Content only |

### Reviews Page Modules

| # | Original HTML | Next.js Block | Status |
|---|--------------|---------------|--------|
| 1 | `reviews-hero.html` | `hero` | ✅ |
| 2 | `reviews-stats.html` | `socialProof` | ✅ |
| 3 | `reviews-filter.html` | `reviewsHub` | ✅ |
| 4 | `reviews-sort.html` | `reviewsHub` | ✅ |
| 5 | `reviews-grid.html` | `reviewsHub` | ✅ |
| 6 | `reviews-pagination.html` | `reviewsHub` | ✅ |
| 7 | `reviews-write-cta.html` | `cta` | ✅ |

### Global Components

| # | Original HTML | Next.js Component | Location | Status |
|---|--------------|-------------------|----------|--------|
| 1 | `global-header-center.html` | `Header.tsx` | components/layout/ | ✅ |
| 2 | `footer.html` | `Footer.tsx` | components/layout/ | ✅ |
| 3 | `booking-modal.html` | `BookingModal.tsx` | components/booking/ | ✅ |
| 4 | `quick-contact-dock.html` | `QuickContactDock.tsx` | components/layout/ | ✅ |
| 5 | `global-search-panel.html` | `GlobalSearch.tsx` | components/layout/ | ✅ |
| 6 | `go-to-top.html` | Built into layout | N/A | ✅ |

---

## 🔄 Migration Implementation Plan

### Phase 1: Content Verification (Immediate)

| Task | Priority | Effort | Status |
|------|----------|--------|--------|
| Run seed-pages.ts script | P0 | 5 min | ⏳ |
| Verify all pages in CMS | P0 | 15 min | ⏳ |
| Check each page renders | P0 | 30 min | ⏳ |
| Fix any rendering errors | P0 | Variable | ⏳ |

### Phase 2: UI Consistency (Week 1)

| Task | Priority | Effort | Status |
|------|----------|--------|--------|
| Dark mode on all blocks | P1 | 4 hours | ⚠️ 95% |
| i18n on all static text | P1 | 2 hours | ✅ |
| Mobile responsiveness | P1 | 4 hours | ✅ |
| WCAG contrast check | P1 | 2 hours | ⏳ |

### Phase 3: Admin Sync (Week 2)

| Task | Priority | Effort | Status |
|------|----------|--------|--------|
| Sync admin RenderBlocks | P2 | 2 hours | ⏳ |
| Add missing 17 blocks to admin | P2 | 4 hours | ⏳ |
| Test PageEditor preview | P2 | 1 hour | ⏳ |

### Phase 4: Content Population (Ongoing)

| Task | Priority | Effort | Status |
|------|----------|--------|--------|
| Populate 51 services | P1 | 20 hours | ⏳ |
| Add real images | P1 | 10 hours | ⏳ |
| Write service descriptions | P2 | 40 hours | ⏳ |
| Add reviews content | P2 | 8 hours | ⏳ |

---

## ✅ Quality Checklist (Per Page)

### Visual Design
- [ ] Colors match design system (Tiffany Blue #0ABAB5, Gold #BF9850)
- [ ] Typography correct (Playfair headings, Montserrat UI, Futura body)
- [ ] White space minimum 40%
- [ ] Section gaps ≥ 48px
- [ ] Card padding ≥ 24px

### Accessibility
- [ ] WCAG AA contrast (4.5:1 minimum)
- [ ] All images have alt text
- [ ] Focus states on interactive elements
- [ ] Keyboard navigation works
- [ ] ARIA labels where needed

### Functionality
- [ ] All links work
- [ ] Forms validate correctly
- [ ] Buttons have hover states
- [ ] Modals open/close properly
- [ ] Carousels/sliders function

### Responsive Design
- [ ] Mobile (< 768px) ✅
- [ ] Tablet (768px - 1024px) ✅
- [ ] Desktop (> 1024px) ✅
- [ ] Large Desktop (> 1200px) ✅

### Localization
- [ ] EN content displays correctly
- [ ] VI content displays correctly
- [ ] Language switcher works
- [ ] Date/time formats localized
- [ ] Currency displays correctly (CAD)

### Dark Mode
- [ ] Background colors invert
- [ ] Text remains readable
- [ ] Images/icons adapt
- [ ] Form inputs styled
- [ ] No white flashes on load

---

## 📋 Blocks Missing Admin Preview

These blocks render on website but NOT in PageEditor preview:

| Block | Website | Admin Preview | Priority to Add |
|-------|---------|---------------|-----------------|
| `packagesLis` | ✅ | ❌ | P2 |
| `productsList` | ✅ | ❌ | P2 |
| `productGrid` | ✅ | ❌ | P2 |
| `productDetail` | ✅ | ❌ | P2 |
| `beautyJourneys` | ✅ | ❌ | P2 |
| `videoGallery` | ✅ | ❌ | P2 |
| `reviewsHub` | ✅ | ❌ | P2 |
| `serviceSearch` | ✅ | ❌ | P2 |
| `newsletter` | ✅ | ❌ | P3 |
| `filter` | ✅ | ❌ | P3 |
| `search` | ✅ | ❌ | P3 |
| `trackOrder` | ✅ | ❌ | P3 |
| `promotions` | ✅ | ❌ | P2 |
| `pricing` | ✅ | ❌ | P2 |
| `featured-packages` | ✅ | ❌ | P2 |
| `process` | ✅ | ❌ | P2 |
| `contactAlternative` | ✅ | ❌ | P3 |

---

## 🎯 WebApp Settings Integration

### Settings to Verify

| Setting | Global Key | Used In | Status |
|---------|-----------|---------|--------|
| Currency | `finance.currency` | Pricing, Products | ✅ |
| Default Language | `general.locale` | All pages | ✅ |
| Business Hours | `general.hours` | Contact, Footer | ✅ |
| Phone Number | `general.phone` | Contact, Header | ✅ |
| Address | `general.address` | Contact, Footer | ✅ |
| Social Links | `general.social` | Footer | ✅ |
| Logo | `general.logo` | Header | ✅ |
| Primary Color | `design.primaryColor` | CSS Variables | ✅ |

### Dynamic Content Sources

| Content | Source Collection | Block(s) Using |
|---------|------------------|----------------|
| Services | `services` | serviceMatrix, serviceGrid, bestSeller |
| Products | `products` | productsList, productGrid, productDetail |
| Staff | `staff` | team |
| Locations | `locations` | contactLocations, contactMap |
| Reviews | `reviews` | reviewsHub, testimonials, socialProof |
| Promotions | `promotions` | promotions |
| Packages | `packages` | packagesList, featured-packages |
| FAQs | `faqs` | faq |
| Posts | `posts` | blogPreview |
| Videos | `videos` | videoGallery |
| Beauty Journeys | `beauty-journeys` | beautyJourneys |

---

**Last Updated:** December 18, 2025  
**Version:** 2.0  
**Status:** ✅ Audit Complete - Implementation In Progress

# NEXT.JS MIGRATION PLAN - IVY SPA WEBSITE (PHASE 2)

**Created:** November 21, 2025
**Timeline:** 4-6 weeks (20-30 working days)
**Effort:** 160-200 hours
**Target:** Convert Static HTML/TS Website to Next.js (App Router) + PayloadCMS Integration

---

## TABLE OF CONTENTS

1. [Executive Summary](#executive-summary)
2. [Architecture Strategy](#architecture-strategy)
3. [Phase 1: Project Initialization (Day 1-3)](#phase-1-project-initialization)
4. [Phase 2: Core Components &amp; Layouts (Day 4-8)](#phase-2-core-components--layouts)
5. [Phase 3: Page Migration (Day 9-18)](#phase-3-page-migration)
6. [Phase 4: CMS Integration (Day 19-23)](#phase-4-cms-integration)
7. [Phase 5: Advanced Features &amp; Optimization (Day 24-27)](#phase-5-advanced-features--optimization)
8. [Phase 6: Testing &amp; Deployment (Day 28-30)](#phase-6-testing--deployment)
9. [Migration Inventory &amp; Checklist](#migration-inventory--checklist)

---

## EXECUTIVE SUMMARY

**Why Migrate?**

- **Unified Stack:** Align Frontend with Backend (PayloadCMS/Next.js).
- **SEO:** True Server-Side Rendering (SSR) for better Google ranking.
- **Performance:** Automatic image optimization, code splitting, and pre-fetching.
- **Maintainability:** Component-based architecture (React) replaces manual DOM manipulation.

**Strategy:** "Big Bang" Migration for the Frontend.

- We will build the Next.js app in parallel with the existing site.
- The existing `Website/` folder remains the source of truth until the switch-over.
- New code goes into `Website_Next/` (or similar) until ready.

---

## ARCHITECTURE STRATEGY

### 1. Tech Stack

- **Framework:** Next.js 15 (Stable) - *Chosen for balance of modernity and ecosystem stability*
- **Language:** TypeScript (Strict Mode)
- **Styling:** Tailwind CSS (replaces custom CSS variables where possible, or integrates with them)
- **CMS:** PayloadCMS (Headless)
- **State Management:** React Context + Zustand (if needed for complex cart logic)
- **Icons:** Lucide React / Material Icons (via React wrapper)

### 2. Folder Structure (App Router)

```
app/
  layout.tsx        # Root layout (Header, Footer)
  page.tsx          # Home page
  services/
    [slug]/
      page.tsx      # Service detail dynamic page
  about/
    page.tsx
components/
  ui/               # Atomic components (Button, Input)
  layout/           # Header, Footer, Sidebar
  features/         # Booking, Cart, Search
lib/
  payload.ts        # CMS client
  utils.ts          # Helpers
types/              # Shared types with CMS
```

---

## PHASE 1: PROJECT INITIALIZATION (Day 1-3)

**Goal:** Set up the foundation and development environment.

### Day 1: Setup & Config

- [ ] Initialize Next.js project: `npx create-next-app@latest`
- [ ] Configure TypeScript (`tsconfig.json`) to match strict standards.
- [ ] **CRITICAL:** Extract Design Tokens from `assets/css/ivy-theme-variables.css` (Primary Source) to `tailwind.config.ts`.
  - Map `--ivy-primary` → `colors.ivy.primary`
  - Map `--ivy-ink` → `colors.ivy.ink`
  - Map `--ivy-font-display` → `fontFamily.playfair`
- [ ] Configure ESLint & Prettier.

### Day 2: Asset & Type Migration

- [ ] Copy `assets/images` to `public/images`.
- [ ] Migrate `types/global.d.ts` to Next.js `types/` folder.
- [ ] Setup Font optimization (`next/font`) for Futura/Montserrat/Playfair exactly as defined in `design-system.html`.
- [ ] **CSS Migration:**
  - Convert `assets/css/ivy-components.css` classes (like `.ivy-btn`) into reusable React components (e.g., `components/ui/Button.tsx`).
  - Convert `assets/css/ivy-utilities.css` (like `.section-title--large`) into Tailwind components or utility patterns.
  - Ensure all Tailwind utility classes match the original CSS values 1:1.

### Day 3: Base Layout

- [ ] Create `app/layout.tsx` (Root Layout).
- [ ] Implement SEO Metadata base configuration.
- [ ] Setup "Providers" (Theme, Toast, Context).

---

## PHASE 2: CORE COMPONENTS & LAYOUTS (Day 4-8)

**Goal:** Rebuild the "Shell" of the application using React components.

### Day 4: Atomic Components (UI Library)

- [X] Button (Variants: Primary, Outline, Text)
- [X] Typography (Heading, Text, Caption)
- [X] Container / Section wrappers
- [X] Input / Form fields

### Day 5: Header & Navigation

- [X] `Header` component (Desktop & Mobile).
- [X] `MegaMenu` implementation.
  - **CRITICAL:** Preserve all hover animations, transitions, and grid layouts from the current site.
  - Ensure "Mega Menu" opens smoothly with the same timing as the HTML version.
- [X] `MobileMenu` drawer.

### Day 6: Footer & Sidebar

- [X] `Footer` component.
- [X] `CartSidebar` (Convert from `cart-sidebar.html` + `cart-sidebar.ts`).
- [X] `QuickContactDock` (Floating buttons).

### Day 7: Global Search & Modals

- [X] `GlobalSearch` component (Convert from `global-search.ts`).
- [X] `BookingModal` (Complex migration - break into sub-components).

### Day 8: Component Testing & Animation Check

- [X] Verify all core components in Storybook (optional) or a test page.
- [X] **Animation Audit:** Compare Button hover states, Card lift effects, and Menu transitions side-by-side.
- [X] Ensure Responsive Design matches current site.

---

## PHASE 3: PAGE MIGRATION (Day 9-18)

**Goal:** Port content pages from HTML to TSX.

### Day 9-10: Homepage

- [X] Hero Slider (Convert `hero-slider-fullscreen.js`).
- [X] Service Categories Grid.
- [X] Best Sellers Carousel.
- [X] Testimonials & Social Proof.

### Day 11-12: Service Listing & Detail

- [X] `/services` (Listing page).
  - **CRITICAL:** Replicate "Grid View" and "List View" layouts exactly (`services-listing-views.css`).
  - Preserve card hover effects (lift up, shadow, image zoom).
- [X] `/services/[slug]` (Dynamic Detail Page).
- [X] Implement "Beauty Journey" timeline component (React version).

### Day 13-14: Blog System

- [X] `/blog` (Listing with filters).
- [X] `/blog/[slug]` (Detail page).
- [X] Related posts logic.

### Day 15-16: Static Pages

- [X] About Us (`about.html`).
- [X] Contact (`contact.html`).
- [X] Policy pages (Terms, Privacy).

### Day 17-18: Interactive Pages

- [X] Cart / Checkout (if applicable).
- [X] Booking Flow (Full page fallback).

---

## PHASE 4: CMS MIGRATION & INTEGRATION (Day 19-23)

**Goal:** Upgrade PayloadCMS v2 to v3 and merge directly into the Next.js application for maximum performance.

### Day 19: Payload v3 Setup (Inside Next.js)

- [X] Install Payload v3 dependencies in the Next.js project.
- [X] Configure `payload.config.ts` to use the existing MongoDB database.
- [X] Setup Payload Admin route at `/admin`.

### Day 20: Collection Migration

- [X] Copy `collections/` from `ivyspa-cms` to Next.js project.
- [X] Refactor Collections to match Payload v3 API (minor changes).
- [X] Verify data integrity (connect to existing DB and check Admin UI).

### Day 21: Local API Integration

- [X] Replace external API calls with Payload "Local API" (`payload.find()`).
- [X] Implement `getStaticParams` using direct DB access (Zero latency).
- [X] Generate Types from Payload Config (`npm run generate:types`).

### Day 22-23: Image & Asset Handling

- [X] Configure Payload to use the same S3/Cloud storage (if applicable) or local uploads.
- [X] Update `next/image` domains to allow serving images from Payload.
- [X] Test image upload and retrieval in the new system.

### Day 23 (Extended): Authentication & SSO

- [X] **Implement SSO with next-auth:**
  - Installed `next-auth` (v5 beta).
  - Configured `auth.ts` with Google and Facebook providers.
  - Created API route handlers at `app/api/auth/[...nextauth]/route.ts`.
- [ ] Integrate with Payload Users collection (Pending database adapter).

---

## PHASE 5: ADVANCED FEATURES & OPTIMIZATION (Day 24-27)

### Day 24: Internationalization (i18n)

- [X] Migrate `i18n.js` logic to Next.js Middleware or `next-intl`.
- [X] Setup localized routing (`/vi`, `/en`).

### Day 25: Performance Tuning

- [ ] Analyze Bundle Size.
- [X] Optimize Fonts & Scripts (Verified `next/font` usage).
- [X] Implement Lazy Loading for heavy components (`BookingModal`, `GlobalSearch`, `CartSidebar`, `WelcomePopup`).

### Day 26: SEO & Analytics

- [X] Implement Dynamic Metadata (OpenGraph, Twitter Cards).
- [ ] Integrate Google Analytics / GTM via `next/script`.
- [X] Generate `sitemap.xml` and `robots.txt` dynamically.

### Day 27: Accessibility Audit

- [ ] Ensure WCAG AA compliance (Axe DevTools).
- [ ] Verify Keyboard Navigation.

---

## PHASE 6: TESTING & DEPLOYMENT (Day 28-30)

### Day 28: End-to-End Testing

- [ ] Playwright tests for critical flows (Booking, Search).
- [ ] Cross-browser testing (Safari, Chrome, Firefox).

### Day 29: Deployment Setup

- [ ] Configure Vercel or Docker build.
- [ ] Setup CI/CD pipelines.
- [ ] Environment Variables configuration.

### Day 30: Go Live

- [ ] DNS Switch.
- [ ] Post-launch monitoring.

---

## RISK MANAGEMENT

| Risk                     | Mitigation                                                                   |
| :----------------------- | :--------------------------------------------------------------------------- |
| **SEO Drop**       | Ensure 301 redirects are perfect. Keep URL structure identical.              |
| **Feature Parity** | Double-check all JS logic (especially Booking Modal) is ported correctly.    |
| **Performance**    | Monitor Core Web Vitals during development.                                  |
| **Data Sync**      | Ensure CMS data structure matches the hardcoded JSONs exactly before switch. |

---

## MIGRATION INVENTORY & CHECKLIST

This inventory tracks every feature, page, and component to ensure 100% parity during migration.

### 1. Global Components & Layouts

| ID        | Component Name         | Current Source                | Next.js Target                                   | Status  |
| :-------- | :--------------------- | :---------------------------- | :----------------------------------------------- | :------ |
| COMP-G-01 | Global Header          | `global-header-center.html` | `components/layout/Header.tsx`                 | ✅ Done |
| COMP-G-02 | Global Search Panel    | `global-search-panel.html`  | `components/features/GlobalSearch.tsx`         | ✅ Done |
| COMP-G-03 | Quick Contact Dock     | `quick-contact-dock.html`   | `components/layout/QuickContactDock.tsx`       | ✅ Done |
| COMP-G-04 | Booking Wizard (Modal) | `booking-modal.html`        | `components/features/booking/BookingModal.tsx` | ✅ Done |
| COMP-G-05 | Site Footer            | `footer.html`               | `components/layout/Footer.tsx`                 | ✅ Done |
| COMP-G-06 | Pre-footer CTA         | `prefooter-cta.html`        | `components/layout/PreFooterCTA.tsx`           | ✅ Done |
| COMP-G-07 | Menu System v2.0       | `menu-structure.json`       | `config/menu.ts`                               | ✅ Done |
| COMP-G-08 | Welcome Popup          | `welcome-popup.html`        | `components/features/WelcomePopup.tsx`         | ✅ Done |
| COMP-G-09 | Cookie Consent         | `cookie-consent.html`       | `components/features/CookieConsent.tsx`        | ✅ Done |

### 2. Homepage Modules

| ID        | Module Name           | Current Source                  | Next.js Target                               | Status  |
| :-------- | :-------------------- | :------------------------------ | :------------------------------------------- | :------ |
| COMP-H-01 | Hero Banner           | `hero-slider-fullscreen.html` | `components/home/HeroSlider.tsx`           | ✅ Done |
| COMP-H-02 | Core Value Cards      | `why-choose-ivy.html`         | `components/home/CoreValues.tsx`           | ✅ Done |
| COMP-H-03 | Certificates Carousel | `certificates-carousel.html`  | `components/home/CertificatesCarousel.tsx` | ✅ Done |
| COMP-H-04 | Service Matrix        | `service-matrix.html`         | `components/home/ServiceMatrix.tsx`        | ✅ Done |
| COMP-H-05 | FAQ Accordion         | `faq-accordion.js`            | `components/home/FAQSection.tsx`           | ✅ Done |
| COMP-H-06 | Social Proof Section  | `social-proof-stats.html`     | `components/home/SocialProof.tsx`          | ✅ Done |
| COMP-H-07 | Media Gallery         | `media-gallery.html`          | `components/home/MediaGallery.tsx`         | ✅ Done |

### 3. Core Pages & Templates

| ID          | Page Name            | Current Source               | Next.js Route                             | Status  |
| :---------- | :------------------- | :--------------------------- | :---------------------------------------- | :------ |
| PAGE-01     | Homepage             | `home.html`                | `app/page.tsx`                          | ✅ Done |
| PAGE-02     | About Page           | `about.html`               | `app/about/page.tsx`                    | ✅ Done |
| PAGE-03     | Services Hub         | `services.html`            | `app/services/page.tsx`                 | ✅ Done |
| PAGE-04     | Customer Reviews Hub | `reviews.html`             | `app/reviews/page.tsx`                  | ✅ Done |
| PAGE-05     | Blog Hub             | `blog.html`                | `app/blog/page.tsx`                     | ✅ Done |
| PAGE-06     | Video Hub            | `videos.html`              | `app/videos/page.tsx`                   | ✅ Done |
| PAGE-07     | Contact Page         | `contact.html`             | `app/contact/page.tsx`                  | ✅ Done |
| PAGE-08     | Legal Pages (3)      | `privacy-policy.html` etc. | `app/legal/[slug]/page.tsx`             | ✅ Done |
| PAGE-16     | Consent Forms Demo   | `consent-forms-demo.html`  | `app/consent-forms/page.tsx`            | ✅ Done |
| PAGE-17     | Sitemap              | `sitemap.html`             | `app/sitemap/page.tsx`                  | ✅ Done |
| TEMPLATE-01 | Service Category     | `category.html`            | `app/services/category/[slug]/page.tsx` | ✅ Done |
| TEMPLATE-02 | Service Detailivyspa | `service-detail.html`      | `app/services/[slug]/page.tsx`          | ✅ Done |
| TEMPLATE-03 | Blog Listing         | `blog.html`                | `app/blog/category/[slug]/page.tsx`     | ✅ Done |
| TEMPLATE-04 | Single Post          | `blog-detail.html`         | `app/blog/[slug]/page.tsx`              | ✅ Done |
| TEMPLATE-05 | Team Member Profile  | `team.html`                | `app/team/page.tsx`                     | ✅ Done |

### 4. E-Commerce System

| ID         | Feature/Page       | Current Source             | Next.js Target                               | Status  |
| :--------- | :----------------- | :------------------------- | :------------------------------------------- | :------ |
| PAGE-09    | Products Listing   | `products.html`          | `app/products/page.tsx`                    | ✅ Done |
| PAGE-10    | Products Category  | `products-category.html` | `app/products/category/[slug]/page.tsx`    | ✅ Done |
| PAGE-11    | Product Detail     | `product-detail.html`    | `app/products/[slug]/page.tsx`             | ✅ Done |
| PAGE-12    | Shopping Cart      | `cart.html`              | `app/cart/page.tsx`                        | ✅ Done |
| PAGE-13    | Checkout           | `payment.html`           | `app/checkout/page.tsx`                    | ✅ Done |
| PAGE-14    | Order Confirmation | `thankyou.html`          | `app/checkout/confirmation/page.tsx`       | ✅ Done |
| PAGE-15    | Order Tracking     | `track-order.html`       | `app/orders/track/page.tsx`                | ✅ Done |
| COMP-EC-01 | Cart Sidebar       | `cart-sidebar.html`      | `components/ecommerce/CartSidebar.tsx`     | ✅ Done |
| COMP-EC-02 | Product Card       | `product-card.html`      | `components/ecommerce/ProductCard.tsx`     | ✅ Done |
| COMP-EC-03 | Related Products   | `related-products.html`  | `components/ecommerce/RelatedProducts.tsx` | ✅ Done |
| FEATURE-07 | Cart Logic         | `cart.ts`                | `context/CartContext.tsx`                  | ✅ Done |

### 5. CMS Collections (Payload v3)

| ID      | Collection Name | Current Data Source | Payload Collection            | Status  |
| :------ | :-------------- | :------------------ | :---------------------------- | :------ |
| CPT-01  | Services        | `services.json`   | `collections/Services.ts`   | ✅ Done |
| CPT-02  | Reviews         | `reviews.json`    | `collections/Reviews.ts`    | ✅ Done |
| CPT-03  | Videos          | `videos.json`     | `collections/Videos.ts`     | ✅ Done |
| CPT-04  | Team Members    | `staff.json`      | `collections/Staff.ts`      | ✅ Done |
| CPT-05  | Promotions      | `promotions.json` | `collections/Promotions.ts` | ✅ Done |
| DATA-02 | Products        | `products.json`   | `collections/Products.ts`   | ✅ Done |
| NEW     | Orders          | N/A                 | `collections/Orders.ts`     | ✅ Done |
| NEW     | Customers       | N/A                 | `collections/Users.ts`      | ✅ Done |

### 6. Customer Portal (Phase 2.2 - Future)

*Note: These are planned for Q2 2026 but architecture should support them.*
**UPDATE (23/11/2025):** Khi triển khai, BẮT BUỘC sử dụng kiến trúc Modular Monolith (`src/modules/crm`)

| ID      | Page Name    | Next.js Route                         | Status    |
| :------ | :----------- | :------------------------------------ | :-------- |
| PAGE-18 | Login        | `app/auth/login/page.tsx`           | ⏳ Future |
| PAGE-19 | Register     | `app/auth/register/page.tsx`        | ⏳ Future |
| PAGE-23 | Dashboard    | `app/account/dashboard/page.tsx`    | ⏳ Future |
| PAGE-24 | Profile      | `app/account/profile/page.tsx`      | ⏳ Future |
| PAGE-25 | Appointments | `app/account/appointments/page.tsx` | ⏳ Future |
| PAGE-26 | Orders       | `app/account/orders/page.tsx`       | ⏳ Future |

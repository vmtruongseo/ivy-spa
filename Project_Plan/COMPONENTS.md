# IVY BEAUTY & SPA - Component Library

**Version:** 2.0.0  
**Last Updated:** November 20, 2025  
**Design System:** Based on Tiffany & Co. luxury principles

---

## 📦 Component Architecture

### Global Components (9 - Always Present)

#### Navigation & Layout
```
/components/
├── global-header.html                 ✅ COMPLETED (3 variants: center, transparent, standard)
├── global-search-panel.html           ✅ COMPLETED (Vietnamese accent removal)
├── quick-contact-dock.html            ✅ COMPLETED (Floating action buttons)
├── footer.html                        ✅ COMPLETED (Sitemap, links, social)
├── prefooter-cta.html                 ✅ COMPLETED (Call-to-action above footer)
├── breadcrumb.html                    ✅ COMPLETED (Dynamic i18n rendering)
└── skip-to-content.html               ✅ COMPLETED (Accessibility)

/assets/js/
├── global-header.js                   ✅ TS CONVERTED (global-header.ts 1,265 lines)
├── global-search.js                   ✅ TS CONVERTED (global-search.ts 790 lines)
└── breadcrumb-renderer.js             ✅ TS CONVERTED
```

#### E-Commerce Components
```
/components/
├── cart-sidebar.html                  ✅ COMPLETED (Slide-in cart panel)
└── products/
    ├── product-card.html              ✅ COMPLETED
    └── product-quick-view.html        ✅ COMPLETED

/assets/js/
├── cart.js                            ✅ TS CONVERTED (cart.ts 472 lines)
└── product-renderer.js                ✅ TS CONVERTED
```

#### Booking & Forms
```
/components/
├── booking-modal.html                 ✅ COMPLETED (Multi-step booking flow)
└── booking/
    ├── service-pre-selection.html     ✅ COMPLETED
    ├── date-time-picker.html          ✅ COMPLETED
    └── booking-form-validation.html   ✅ COMPLETED

/assets/js/
└── booking-modal.js                   ✅ TS CONVERTED (booking-modal.ts 671 lines)
```

#### UX & Compliance
```
/components/
├── welcome-popup.html                 ✅ COMPLETED (First visit modal)
├── loading-screen.html                ✅ COMPLETED (Page load indicator)
└── legal/
    └── cookie-consent-banner.html     ✅ COMPLETED (GDPR compliance)

/assets/js/
├── welcome-popup.js                   ✅ COMPLETED
└── cookie-consent.js                  ✅ COMPLETED
```

### Homepage Components (9 modules)
```
/components/homepage/
├── hero-banner.html                   ✅ COMPLETED (3-slide auto-rotate)
├── hero-slider-fullscreen.html        ✅ COMPLETED (Alternative hero)
├── core-value-cards.html              ✅ COMPLETED (3 value cards)
├── certificates-carousel.html         ✅ COMPLETED (Certification display)
├── service-matrix.html                ✅ COMPLETED (Grid layout)
├── faq-accordion.html                 ✅ COMPLETED (Expandable Q&A)
├── social-proof.html                  ✅ COMPLETED (Reviews integration)
├── social-proof-stats.html            ✅ COMPLETED (Statistics display)
└── media-gallery.html                 ✅ COMPLETED (Images/videos)

/assets/js/src/components/
├── best-seller-carousel.ts (548 lines) ✅ TS CONVERTED
├── certificates-carousel.ts (396 lines) ✅ TS CONVERTED
├── faq-accordion.ts (227 lines)        ✅ TS CONVERTED
└── media-gallery.ts (565 lines)        ✅ TS CONVERTED
```

### Service Components (30+ components)
```
/components/services/
├── services-hero.html                 ✅ COMPLETED (Main services page hero)
├── service-categories-grid.html       ✅ COMPLETED (Category overview)
├── service-search-filter.html         ✅ COMPLETED (Search & filter UI)
├── services-listing-grid.html         ✅ COMPLETED (Service cards grid)
├── services-tabs.html                 ✅ COMPLETED (Tab navigation)
├── best-seller-carousel.html          ✅ COMPLETED (Popular services)
├── service-listing.html               ✅ COMPLETED (List view)
├── service-process.html               ✅ COMPLETED (Treatment process)
├── why-choose-ivy.html                ✅ COMPLETED (USP section)
├── pricing-table.html                 ✅ COMPLETED (Pricing display)
├── related-services.html              ✅ COMPLETED (Cross-sell)
├── related-categories.html            ✅ COMPLETED (Category links)
│
├── Category Page Components (8):
│   ├── category-hero.html             ✅ COMPLETED
│   ├── category-services-grid.html    ✅ COMPLETED (Dynamic grid)
│   ├── category-services-grid-dynamic.html ✅ COMPLETED
│   ├── category-before-after.html     ✅ COMPLETED (Results gallery)
│   ├── category-technology.html       ✅ COMPLETED (Tech showcase)
│   ├── category-reviews-preview.html  ✅ COMPLETED (Review section)
│   ├── category-booking-cta.html      ✅ COMPLETED (Call-to-action)
│   └── booking-cta.html               ✅ COMPLETED
│
└── Detail Page Components (10):
    ├── detail-hero.html               ✅ COMPLETED (Service header)
    ├── detail-overview.html           ✅ COMPLETED (Description)
    ├── detail-benefits.html           ✅ COMPLETED (Benefits list)
    ├── detail-pricing.html            ✅ COMPLETED (Price table)
    ├── detail-technology.html         ✅ COMPLETED (Equipment info)
    ├── detail-before-after.html       ✅ COMPLETED (Results showcase)
    ├── detail-reviews.html            ✅ COMPLETED (Customer reviews)
    ├── detail-reviews-enhanced.html   ✅ COMPLETED (Rich reviews)
    ├── detail-faq.html                ✅ COMPLETED (Service FAQs)
    └── detail-aftercare.html          ✅ COMPLETED (Care instructions)

/assets/js/src/pages/
├── service-detail.ts                  ✅ TS CONVERTED (Dynamic service detail)
├── service-listing.ts                 ✅ TS CONVERTED (Service list page)
├── services-listing.ts                ✅ TS CONVERTED (Main services)
├── service-matrix.ts                  ✅ TS CONVERTED (Service grid)
└── category-services-grid.ts          ✅ TS CONVERTED (Category grid)

/assets/js/src/components/
├── service-filter.ts (768 lines)      ✅ TS CONVERTED (Search & filter)
├── quick-view-modal.ts (377 lines)    ✅ TS CONVERTED (Service quick view)
└── service-quick-view-modal.html      ✅ COMPLETED
```

### Product/E-Commerce Components (5 components)
```
/components/products/
├── products-hero.html                 ✅ COMPLETED (Products landing hero)
├── products-list.html                 ✅ COMPLETED (Product grid)
├── category-grid.html                 ✅ COMPLETED (Product categories)
├── category-hero.html                 ✅ COMPLETED (Category header)
└── related-categories.html            ✅ COMPLETED (Cross-category links)

/assets/js/src/pages/
├── cart.ts (472 lines)                ✅ TS CONVERTED (Shopping cart logic)
├── payment.ts (350 lines)             ✅ TS CONVERTED (Checkout flow)
├── thankyou.ts (200 lines)            ✅ TS CONVERTED (Order confirmation)
└── products-category.ts (412 lines)   ✅ TS CONVERTED (Product filtering)
```

### Review/Testimonial Components
```
/components/reviews/
├── beauty-journeys-grid.html          ✅ COMPLETED (Journey showcase)
├── beauty-journey-detail-modal.html   ✅ COMPLETED (Journey detail)
├── journey-timeline-renderer.js       ✅ COMPLETED (Timeline display)
└── journey-timeline.css               ✅ COMPLETED

/assets/js/src/components/
└── team-member-modal.ts (353 lines)   ✅ TS CONVERTED (Expert profiles)

/assets/js/src/pages/
├── review-renderer.ts                 ✅ TS CONVERTED (Reviews page)
└── blog-detail-loader.ts              ✅ TS CONVERTED (Blog articles)
```

### Shared/Utility Components
```
/components/shared/
├── pagination.html                    ✅ COMPLETED (Page navigation)
├── go-to-top.html                     ✅ COMPLETED (Back to top button)
└── loading-screen.html                ✅ COMPLETED (Page loader)

/components/about/
├── [About page components]            ✅ COMPLETED

/components/contact/
├── [Contact page components]          ✅ COMPLETED

/components/faq/
├── [FAQ page components]              ✅ COMPLETED

/components/blog/
├── [Blog page components]             ✅ COMPLETED

/components/videos/
├── [Video gallery components]         ✅ COMPLETED

/components/locations/
├── [Locations page components]        ✅ COMPLETED

/components/pricing/
├── [Pricing page components]          ✅ COMPLETED

/components/promotions/
├── [Promotions components]            ✅ COMPLETED
```

---

## 🎨 Design System Reference

### Colors (CRITICAL RULES)
```css
/* PRIMARY COLORS */
--ivy-primary: #0ABAB5;      /* Tiffany Blue - ONLY for accents, NOT backgrounds */
--ivy-ink: #2B2C28;          /* Text color */
--ivy-body-bg: #FFFAFB;      /* Main background */
--ivy-gold: #BF9850;         /* Premium accents - USE SPARINGLY (1%) */

/* DARK MODE */
--ivy-primary-dark: #10c8c2;
--ivy-ink-dark: #e8e6e3;
--ivy-body-dark: #1a1d1d;
--ivy-gold-dark: #d4af6a;
```

**⚠️ NEVER USE:**
- White text on #0ABAB5 background (Contrast 2.1:1 - FAIL)
- White text on #BF9850 background (Contrast 2.8:1 - FAIL)

### Typography
```css
/* HEADINGS ONLY */
font-family: 'Playfair', serif;
font-weight: 600-700;

/* UI/BUTTONS/LABELS - FOR BOLD TEXT */
font-family: 'Montserrat', sans-serif;
font-weight: 500-700;

/* BODY TEXT ONLY */
font-family: 'Futura', sans-serif;
font-weight: 300-500; /* ⚠️ NEVER above 500 - becomes illegible */
```

### Spacing
```css
--ivy-space-xs: 0.25rem;   /* 4px */
--ivy-space-sm: 0.5rem;    /* 8px */
--ivy-space-md: 1rem;      /* 16px */
--ivy-space-lg: 1.5rem;    /* 24px */
--ivy-space-xl: 2rem;      /* 32px */
--ivy-space-2xl: 3rem;     /* 48px */
--ivy-space-3xl: 4rem;     /* 64px */
```

---

## 📖 Component Usage Guide

### 1. Global Header (`global-header.html`)

**Purpose:** Sticky navigation with mega menu, language switcher, search, and booking CTA

**Usage:**
```html
<!-- Include in all pages before <main> -->
<div id="global-header-container"></div>
<script>
    fetch('/components/global-header.html')
        .then(response => response.text())
        .then(html => {
            document.getElementById('global-header-container').innerHTML = html;
        });
</script>
```

**Dependencies:**
- `../assets/js/global-header.js`
- `../assets/css/ivy-theme-variables.css`
- Material Icons font

**Features:**
- ✅ Sticky on scroll with blur backdrop
- ✅ Mega menu with 4-column grid
- ✅ Language switcher (VI/EN)
- ✅ Dark mode toggle
- ✅ Search trigger
- ✅ Booking CTA
- ✅ Mobile responsive

**Customization:**
```javascript
// Active nav item
document.querySelector('.nav-link[href="/about.html"]').classList.add('active');

// Hide search on specific pages
document.getElementById('search-toggle').style.display = 'none';
```

---

### 2. Booking Modal (`booking-modal.html`)

**Purpose:** Multi-step booking form (4 steps)

**Usage:**
```html
<!-- Already inline in pages, trigger with data attribute -->
<button data-booking-modal-open class="btn btn-primary">
    Đặt Lịch Ngay
</button>
```

**Dependencies:**
- `../assets/js/booking-modal.js`

**Steps:**
1. Location & Service selection
2. Staff & Date/Time selection  
3. Personal information
4. Confirmation

**API Integration Points:**
```javascript
// Step 1: GET /api/locations
// Step 1: GET /api/services?location_id={id}
// Step 2: GET /api/staff?service_id={id}
// Step 2: GET /api/availability?date={date}&staff_id={id}
// Step 4: POST /api/bookings
```

---

## 🚀 Pages Structure

### Homepage (`home.html`) - 7 Modules
```
1. Hero Banner (3 slides auto-rotate)
2. Core Value Cards (3 cards)
3. Certificates Carousel (5 certs)
4. Service Matrix (6 categories × 28 services)
5. FAQ Accordion (6 questions)
6. Social Proof (Reviews from Google/Facebook)
7. Media Gallery (Before/After, Videos, Images)
```

### About (`about.html`) - 7 Sections
```
1. Latest Offers & Technology
2. Brand Story
3. Founder & Experts
4. Facilities
5. Awards & Certifications
6. Contact Form
7. Hotline Section
```

### Services
```
/services/
├── index.html (All categories)
├── facial-care/ (4 services)
├── skin-treatment/ (3 services)
├── body-care/ (4 services)
├── permanent-makeup/ (6 services)
├── lash-extensions/ (8 services)
└── relaxation/ (3 services)
```

### Reviews (`reviews.html`)
```
- Filter by category (5 categories)
- Filter by platform (Google/Facebook)
- Filter by rating (5-4-3 stars)
- Grid layout with review cards
```

### Promotions (`promotions.html`)
```
- Grid of promo cards
- Countdown timer for limited offers
- Terms & Conditions modal
- Booking CTA per promo
```

### Content Pages
```
/blog/          - Blog listing + detail
/videos/        - Video gallery + player
/faq/           - FAQ with accordion
```

### Contact (`contact.html`)
```
- Contact form (Name, Phone, Message)
- Google Maps embed (3 branches)
- Contact info cards
- Social media links
- Working hours
```

---

## 🔧 Development Guidelines

### File Structure
```
Website/
├── version2/
│   ├── index.html (home)
│   ├── about.html
│   ├── services.html
│   ├── reviews.html
│   ├── promotions.html
│   ├── blog.html
│   ├── videos.html
│   ├── faq.html
│   └── contact.html
├── components/
│   ├── global-header.html
│   ├── booking-modal.html
│   ├── footer.html
│   └── ... (other components)
├── assets/
│   ├── css/
│   │   ├── ivy-theme-variables.css
│   │   └── ivy-components.css
│   ├── js/
│   │   ├── global-header.js
│   │   ├── booking-modal.js
│   │   └── ... (other scripts)
│   ├── images/
│   └── fonts/
```

### Component Integration Pattern
```html
<!DOCTYPE html>
<html lang="vi">
<head>
    <!-- Fonts -->
    <link rel="stylesheet" href="../assets/fonts/FUTURA-VH/futura.css">
    <link href="https://fonts.googleapis.com/css2?family=Playfair:wght@400;500;600;700&family=Montserrat:wght@400;500;600;700&display=swap" rel="stylesheet">
    <link href="https://fonts.googleapis.com/icon?family=Material+Icons" rel="stylesheet">
    
    <!-- IVY Theme System -->
    <link rel="stylesheet" href="../assets/css/ivy-theme-variables.css">
    <link rel="stylesheet" href="../assets/css/ivy-components.css">
    
    <!-- Tailwind CSS -->
    <script src="https://cdn.tailwindcss.com"></script>
</head>
<body>
    <!-- Global Header -->
    <div id="header-container"></div>
    
    <!-- Main Content -->
    <main>
        <!-- Page content here -->
    </main>
    
    <!-- Prefooter CTA -->
    <div id="prefooter-container"></div>
    
    <!-- Footer -->
    <div id="footer-container"></div>
    
    <!-- Booking Modal (inline) -->
    <div id="booking-modal">...</div>
    
    <!-- Scripts -->
    <script src="../assets/js/booking-modal.js"></script>
    <script>
        // Load components
        fetch('../components/global-header.html')
            .then(r => r.text())
            .then(html => document.getElementById('header-container').innerHTML = html);
    </script>
</body>
</html>
```

---

## 📊 Component Statistics

### By Category

| Category | Components | Status | TypeScript Converted |
|----------|------------|--------|---------------------|
| **Global Components** | 9 | ✅ 100% | ✅ 7/9 |
| **Homepage** | 9 | ✅ 100% | ✅ 4/9 |
| **Services** | 30+ | ✅ 100% | ✅ 6/30 |
| **E-Commerce** | 5 | ✅ 100% | ✅ 4/5 |
| **Reviews/Testimonials** | 4 | ✅ 100% | ✅ 2/4 |
| **Shared/Utility** | 3 | ✅ 100% | ✅ 0/3 |
| **Page-Specific** | 60+ | ✅ 100% | ✅ Varies |
| **TOTAL** | **120+** | **✅ 100%** | **✅ 45/120** |

### TypeScript Conversion Progress

**Converted:** 45 files (17,645 lines)
- ✅ `utils/` - 9 files (i18n, components-loader, base-url, etc.)
- ✅ `components/` - 17 files (booking, search, filter, modals, etc.)
- ✅ `pages/` - 19 files (service pages, cart, payment, blog, etc.)

**Compilation:** 100% success, 0 type errors
**Build Output:** 45 .js + 45 .d.ts + 45 .js.map files

### Component Breakdown

**Global (9):** Navigation, search, booking, footer, cart, welcome, cookie consent, breadcrumb, skip-to-content  
**Homepage (9):** Hero, values, certificates, matrix, FAQ, social proof, stats, gallery  
**Services (30+):** Category pages, detail pages, search/filter, pricing, reviews, related items  
**E-Commerce (5):** Products grid, cart sidebar, checkout, order confirmation, category filter  
**Reviews (4):** Beauty journeys, testimonials, team modals, timeline  
**Shared (3):** Pagination, back-to-top, loading screen  
**Page-Specific (60+):** About, contact, FAQ, blog, videos, locations, pricing, promotions

---

## 🎯 Development Status

### Phase 1: Foundation ✅ COMPLETE
- ✅ Global components (9/9) - 100%
- ✅ Design system implementation
- ✅ TypeScript migration (45 files)
- ✅ i18n system (Vietnamese/English)

### Phase 2: Core Features ✅ COMPLETE
- ✅ Service pages (30+ components)
- ✅ E-commerce system (5 components)
- ✅ Booking system integration
- ✅ Search & filter functionality

### Phase 3: Content & UX ✅ COMPLETE
- ✅ Homepage modules (9 components)
- ✅ Reviews & testimonials (4 components)
- ✅ Content pages (blog, videos, FAQ)
- ✅ Mobile responsive design

### Phase 4: Polish & Optimization ⏳ IN PROGRESS (99%)
- ✅ Welcome popup & cookie consent
- ✅ Cart sidebar & e-commerce flow
- ✅ Track order functionality
- ⏳ Final content population (1% remaining)
- ⏳ Performance optimization
- ⏳ SEO enhancements

---

## 💡 Tips for Developers

1. **Always check contrast ratios** before using Tiffany Blue (#0ABAB5) as background
2. **Use Montserrat for bold text**, not Futura (Futura becomes illegible above 500 weight)
3. **White space is your friend** - 40%+ of design should be empty space
4. **Dark mode:** Test all components with `data-theme="dark"` on `<html>` element
5. **Mobile first:** Components should work on 375px width minimum

---

**Questions or Issues?**  
See `.cursorrules` and `.github/copilot-instructions.md` for complete design guidelines.

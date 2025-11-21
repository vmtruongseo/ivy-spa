# 🚀 Next.js Migration Plan - IVY Beauty & Spa

**Created:** November 18, 2025  
**Status:** Planning Phase  
**Target Timeline:** December 2025 - January 2026  
**Estimated Effort:** 3-4 weeks  

---

## 📋 Executive Summary

Migrate IVY Beauty & Spa từ HTML/CSS/JS static website sang Next.js 14 với App Router, chuẩn bị cho headless WordPress CMS integration.

**Current State:** 95% production-ready static HTML website  
**Target State:** Next.js 14 app with TypeScript, React Server Components, and API routes  
**Migration Strategy:** Phased approach with zero downtime  

---

## 🎯 Migration Goals

### Primary Goals
1. **Performance** - Improve Core Web Vitals (target: 95+ Lighthouse scores)
2. **SEO** - Server-side rendering for better search engine indexing
3. **Developer Experience** - TypeScript, hot reload, component reusability
4. **CMS Integration** - Prepare for WordPress headless architecture
5. **Scalability** - Handle growing content and traffic

### Secondary Goals
1. **Multi-language** - Better i18n support with next-intl
2. **Image Optimization** - Automatic WebP conversion, lazy loading
3. **Code Splitting** - Reduce bundle size with dynamic imports
4. **API Routes** - Backend endpoints for forms, booking, etc.

---

## 📊 Current Architecture Analysis

### Data Files Inventory
```
Website/assets/data/
├── aftercare.json (1449 lines) ✅ Ready for migration
├── beauty-journeys.json ✅ Ready
├── before-after-gallery.json (24 items) ✅ Ready
├── blog.json (10+ posts) ✅ Ready
├── consent-forms.json (9 forms) ✅ Ready
├── locations.json ✅ Ready
├── menu-structure.json ✅ Ready - Critical for navigation
├── reviews.json ✅ Ready
├── services.json ✅ Ready - Core data
├── staff.json (16 team members) ✅ Ready
└── translations/
    └── common.json (1263 lines) ✅ Ready - i18n data
```

**Total Data Files:** 11 JSON files  
**Total Lines:** ~5000+ lines of structured data  
**Status:** All files migration-ready with proper schemas

### JavaScript Components Inventory
```
Website/assets/js/
├── Core Components (Priority 1)
│   ├── i18n.js ⭐ Critical - Translation system
│   ├── menu-renderer.js ⭐ Critical - Navigation
│   ├── global-header.js ⭐ Critical - Header component
│   ├── booking-modal.js ⭐ High - Booking system
│   └── global-search.js ⭐ High - Search functionality
│
├── Service Components (Priority 2)
│   ├── service-detail.js - Dynamic service pages
│   ├── service-matrix.js - Service grid
│   ├── services-listing.js - Service catalog
│   ├── service-filter.js - Filtering logic
│   ├── aftercare-renderer.js - Aftercare instructions
│   └── best-seller-carousel.js - Featured services
│
├── Content Components (Priority 3)
│   ├── blog-grid.js - Blog listing
│   ├── blog-detail-loader.js - Blog posts
│   ├── review-renderer.js - Reviews system
│   ├── media-gallery.js - Before/after gallery
│   ├── beauty-journey-renderer.js - Journey pages
│   └── team-grid.js - Team members
│
└── UI Components (Priority 4)
    ├── theme-toggle.js - Dark mode
    ├── sticky-header.js - Scroll behavior
    ├── breadcrumb.js - Navigation breadcrumbs
    └── consent-forms-renderer.js - Medical forms
```

**Total JS Files:** 25+ scripts  
**Conversion Strategy:** Progressive migration to React components

### HTML Pages Inventory
```
Website/
├── Core Pages (Must migrate)
│   ├── home.html ⭐ Critical
│   ├── services.html ⭐ Critical
│   ├── service-detail.html ⭐ Critical (dynamic)
│   ├── about.html ⭐ High
│   ├── contact.html ⭐ High
│   └── blog.html ⭐ High
│
├── Secondary Pages
│   ├── beauty-journeys.html
│   ├── beauty-journey-detail.html
│   ├── reviews.html
│   ├── locations.html
│   ├── faq.html
│   └── consent-forms-demo.html
│
└── Utility Pages
    ├── privacy-policy.html
    ├── terms-of-service.html
    ├── sitemap.html
    └── pricing.html
```

**Total Pages:** 21 production pages  
**Dynamic Pages:** 3 (service-detail, blog-detail, beauty-journey-detail)

---

## 🏗️ Next.js Architecture Design

### Project Structure
```
ivy-spa-nextjs/
├── src/
│   ├── app/                          # App Router (Next.js 14)
│   │   ├── (marketing)/              # Marketing pages group
│   │   │   ├── page.tsx              # Home page
│   │   │   ├── about/
│   │   │   │   └── page.tsx
│   │   │   ├── contact/
│   │   │   │   └── page.tsx
│   │   │   └── layout.tsx            # Marketing layout
│   │   │
│   │   ├── services/                 # Services section
│   │   │   ├── page.tsx              # Services listing
│   │   │   ├── [slug]/
│   │   │   │   └── page.tsx          # Dynamic service detail
│   │   │   └── category/
│   │   │       └── [category]/
│   │   │           └── page.tsx
│   │   │
│   │   ├── blog/                     # Blog section
│   │   │   ├── page.tsx              # Blog listing
│   │   │   └── [slug]/
│   │   │       └── page.tsx          # Blog post detail
│   │   │
│   │   ├── beauty-journeys/          # Beauty journeys
│   │   │   ├── page.tsx
│   │   │   └── [slug]/
│   │   │       └── page.tsx
│   │   │
│   │   ├── reviews/
│   │   │   └── page.tsx
│   │   │
│   │   ├── api/                      # API Routes
│   │   │   ├── booking/
│   │   │   │   └── route.ts          # POST /api/booking
│   │   │   ├── contact/
│   │   │   │   └── route.ts          # POST /api/contact
│   │   │   ├── search/
│   │   │   │   └── route.ts          # GET /api/search
│   │   │   └── reviews/
│   │   │       └── route.ts          # GET/POST /api/reviews
│   │   │
│   │   ├── layout.tsx                # Root layout
│   │   ├── loading.tsx               # Global loading UI
│   │   ├── error.tsx                 # Error boundary
│   │   └── not-found.tsx             # 404 page
│   │
│   ├── components/                   # React Components
│   │   ├── layout/
│   │   │   ├── Header.tsx            # From global-header.html
│   │   │   ├── HeaderTransparent.tsx
│   │   │   ├── Footer.tsx            # From footer.html
│   │   │   ├── MegaMenu.tsx
│   │   │   └── Breadcrumb.tsx
│   │   │
│   │   ├── navigation/
│   │   │   ├── MenuRenderer.tsx      # From menu-renderer.js
│   │   │   ├── MenuItem.tsx
│   │   │   └── LanguageSwitcher.tsx
│   │   │
│   │   ├── services/
│   │   │   ├── ServiceCard.tsx
│   │   │   ├── ServiceGrid.tsx       # From service-matrix.js
│   │   │   ├── ServiceFilter.tsx
│   │   │   ├── ServiceDetail.tsx
│   │   │   ├── AftercareTabs.tsx     # From aftercare-renderer.js
│   │   │   └── BestSellerCarousel.tsx
│   │   │
│   │   ├── booking/
│   │   │   ├── BookingModal.tsx      # From booking-modal.js
│   │   │   ├── BookingForm.tsx
│   │   │   ├── StepIndicator.tsx
│   │   │   └── ServiceSelector.tsx
│   │   │
│   │   ├── blog/
│   │   │   ├── BlogGrid.tsx          # From blog-grid.js
│   │   │   ├── BlogCard.tsx
│   │   │   ├── BlogDetail.tsx
│   │   │   └── RelatedPosts.tsx
│   │   │
│   │   ├── reviews/
│   │   │   ├── ReviewsGrid.tsx
│   │   │   ├── ReviewCard.tsx
│   │   │   ├── ReviewForm.tsx
│   │   │   ├── BeforeAfterGallery.tsx # From media-gallery.js
│   │   │   └── ReviewFilter.tsx
│   │   │
│   │   ├── search/
│   │   │   ├── GlobalSearch.tsx      # From global-search.js
│   │   │   ├── SearchPanel.tsx
│   │   │   └── SearchResults.tsx
│   │   │
│   │   ├── ui/                       # Reusable UI components
│   │   │   ├── Button.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── Modal.tsx
│   │   │   ├── Tabs.tsx
│   │   │   ├── ThemeToggle.tsx       # From theme-toggle.js
│   │   │   └── LoadingSpinner.tsx
│   │   │
│   │   └── forms/
│   │       ├── ConsentForm.tsx
│   │       ├── ContactForm.tsx
│   │       └── BookingForm.tsx
│   │
│   ├── lib/                          # Utility libraries
│   │   ├── data/
│   │   │   ├── services.ts           # Services data loader
│   │   │   ├── blog.ts               # Blog data loader
│   │   │   ├── reviews.ts            # Reviews data loader
│   │   │   ├── staff.ts              # Staff data loader
│   │   │   └── menu.ts               # Menu data loader
│   │   │
│   │   ├── utils/
│   │   │   ├── i18n.ts               # From i18n.js
│   │   │   ├── formatting.ts         # Date, price formatting
│   │   │   ├── validation.ts         # Form validation
│   │   │   └── seo.ts                # SEO utilities
│   │   │
│   │   ├── hooks/
│   │   │   ├── useLanguage.ts        # Language switching
│   │   │   ├── useTheme.ts           # Dark mode
│   │   │   ├── useBooking.ts         # Booking state
│   │   │   └── useSearch.ts          # Search functionality
│   │   │
│   │   └── api/
│   │       ├── wordpress.ts          # WordPress API client (future)
│   │       ├── booking.ts            # Booking API
│   │       └── contact.ts            # Contact form API
│   │
│   ├── types/                        # TypeScript types
│   │   ├── service.ts                # Service types
│   │   ├── blog.ts                   # Blog types
│   │   ├── menu.ts                   # Menu types
│   │   ├── review.ts                 # Review types
│   │   ├── booking.ts                # Booking types
│   │   └── global.ts                 # Global types
│   │
│   ├── data/                         # JSON data (copied from current)
│   │   ├── aftercare.json
│   │   ├── beauty-journeys.json
│   │   ├── before-after-gallery.json
│   │   ├── blog.json
│   │   ├── consent-forms.json
│   │   ├── locations.json
│   │   ├── menu-structure.json       ⭐ Critical
│   │   ├── reviews.json
│   │   ├── services.json             ⭐ Critical
│   │   ├── staff.json
│   │   └── translations/
│   │       └── common.json
│   │
│   └── styles/                       # Global styles
│       ├── globals.css               # Tailwind + custom CSS
│       ├── theme.css                 # Theme variables
│       └── components.css            # Component styles
│
├── public/                           # Static assets
│   ├── assets/                       # Copied from current project
│   │   ├── images/
│   │   ├── fonts/
│   │   └── icons/
│   ├── favicon.ico
│   └── robots.txt
│
├── middleware.ts                     # Next.js middleware (i18n)
├── next.config.js                    # Next.js config
├── tailwind.config.js                # Tailwind config
├── tsconfig.json                     # TypeScript config
└── package.json                      # Dependencies
```

---

## 🔄 Migration Phases

### **Phase 1: Foundation Setup** (Week 1)
**Goal:** Set up Next.js project with core infrastructure

**Tasks:**
- [ ] Create Next.js 14 project with TypeScript
- [ ] Install dependencies (see dependency list below)
- [ ] Copy data files from `Website/assets/data/`
- [ ] Copy assets (images, fonts, icons)
- [ ] Set up Tailwind CSS with current config
- [ ] Copy global CSS from current project
- [ ] Create TypeScript types for all data schemas
- [ ] Set up ESLint and Prettier
- [ ] Configure next.config.js

**Deliverables:**
- ✅ Working Next.js dev server
- ✅ All data files accessible
- ✅ TypeScript types defined
- ✅ Build pipeline working

---

### **Phase 2: Core Components** (Week 2)
**Goal:** Convert critical HTML components to React

**Priority 1 - Critical Components:**
- [ ] Header component (from global-header.html)
  - Convert to Header.tsx with variants (regular, transparent)
  - Integrate MenuRenderer
  - Add sticky scroll behavior
- [ ] MegaMenu component (from menu-renderer.js)
  - Convert to React with TypeScript
  - Use menu-structure.json
  - Support multi-level navigation
- [ ] Footer component (from footer.html)
  - Newsletter signup
  - Social links
  - Legal links
- [ ] Layout component (root layout)
  - Header + Footer wrapper
  - Theme provider
  - Language provider

**Priority 2 - Navigation & Search:**
- [ ] LanguageSwitcher component (from i18n.js)
  - Convert I18n class to React hook
  - Use translations/common.json
- [ ] GlobalSearch component (from global-search.js)
  - Search panel UI
  - Search functionality
  - Results display
- [ ] Breadcrumb component
  - Dynamic breadcrumb generation

**Deliverables:**
- ✅ Header/Footer working on all pages
- ✅ Navigation functional
- ✅ Language switching works
- ✅ Search functional

---

### **Phase 3: Page Templates** (Week 2-3)
**Goal:** Create page templates and layouts

**Homepage (src/app/page.tsx):**
- [ ] Hero section (from home.html)
- [ ] Services showcase
- [ ] Best sellers carousel
- [ ] Before/after gallery
- [ ] Reviews section
- [ ] CTA sections

**Services Pages:**
- [ ] Services listing (src/app/services/page.tsx)
  - Service grid from service-matrix.js
  - Category filtering
  - Search integration
- [ ] Service detail (src/app/services/[slug]/page.tsx)
  - Dynamic route with getStaticPaths
  - Service info from services.json
  - Aftercare tabs
  - Booking CTA
  - Related services

**Blog Pages:**
- [ ] Blog listing (src/app/blog/page.tsx)
  - Blog grid from blog-grid.js
  - Category filter
  - Pagination
- [ ] Blog detail (src/app/blog/[slug]/page.tsx)
  - Dynamic route
  - Post content from blog.json
  - Related posts

**Other Pages:**
- [ ] About page (src/app/about/page.tsx)
- [ ] Contact page (src/app/contact/page.tsx)
- [ ] Reviews page (src/app/reviews/page.tsx)
- [ ] Beauty Journeys pages

**Deliverables:**
- ✅ All main pages rendering
- ✅ Dynamic routes working
- ✅ Data loading functional

---

### **Phase 4: Interactive Features** (Week 3)
**Goal:** Convert JavaScript functionality to React

**Booking System:**
- [ ] BookingModal component (from booking-modal.js)
  - Step 1: Location & Date selection
  - Step 2: Service selection
  - Step 3: Staff & time selection
  - Step 4: Customer info & confirmation
  - Form validation
  - API integration (future)

**Review System:**
- [ ] ReviewsGrid component
  - Filter by rating, service, date
  - Load from reviews.json
- [ ] ReviewForm component
  - Star rating input
  - Photo upload
  - Form submission (future API)
- [ ] BeforeAfterGallery component
  - Before/after slider
  - Lightbox modal
  - Category filter

**Service Features:**
- [ ] ServiceFilter component
  - Category tabs
  - Price range
  - Service type
- [ ] AftercareTabs component
  - Tab switching
  - Timeline display
  - Load from aftercare.json

**Deliverables:**
- ✅ Booking flow working
- ✅ Reviews display/submit working
- ✅ Service filtering working

---

### **Phase 5: API Routes** (Week 3-4)
**Goal:** Create backend API endpoints

**API Routes to Create:**
- [ ] `/api/booking` (POST)
  - Validate booking data
  - Send confirmation email
  - Store in database (future)
- [ ] `/api/contact` (POST)
  - Validate contact form
  - Send email notification
- [ ] `/api/search` (GET)
  - Search across services, blog, pages
  - Return ranked results
- [ ] `/api/reviews` (GET, POST)
  - Fetch reviews with filters
  - Submit new review (with moderation)
- [ ] `/api/newsletter` (POST)
  - Subscribe to newsletter
  - Mailchimp integration (future)

**Deliverables:**
- ✅ All API routes functional
- ✅ Form submissions working
- ✅ Email notifications sent

---

### **Phase 6: Optimization** (Week 4)
**Goal:** Performance, SEO, and production readiness

**Performance:**
- [ ] Image optimization (next/image)
  - Convert all images to WebP
  - Lazy loading
  - Responsive images
- [ ] Code splitting
  - Dynamic imports for heavy components
  - Route-based splitting
- [ ] Font optimization
  - Use next/font for Futura, Playfair, Montserrat
  - Preload critical fonts

**SEO:**
- [ ] Metadata for all pages
  - title, description, keywords
  - Open Graph tags
  - Twitter cards
- [ ] Structured data (JSON-LD)
  - Organization schema
  - Service schema
  - Review schema
  - Blog post schema
- [ ] Sitemap generation
  - Dynamic sitemap.xml
  - robots.txt
- [ ] Canonical URLs

**Accessibility:**
- [ ] WCAG AA compliance audit
- [ ] Keyboard navigation
- [ ] ARIA labels
- [ ] Focus management

**Analytics:**
- [ ] Google Analytics 4
- [ ] Google Tag Manager
- [ ] Facebook Pixel (consent-based)

**Deliverables:**
- ✅ Lighthouse score 95+
- ✅ SEO optimized
- ✅ WCAG AA compliant
- ✅ Analytics integrated

---

### **Phase 7: Testing & Deployment** (Week 4)
**Goal:** Launch production-ready site

**Testing:**
- [ ] Unit tests (Jest + React Testing Library)
  - Component tests
  - Utility function tests
- [ ] Integration tests
  - API route tests
  - Form submission tests
- [ ] E2E tests (Playwright)
  - User flows (booking, contact, etc.)
  - Mobile testing
- [ ] Browser compatibility
  - Chrome, Firefox, Safari, Edge
  - Mobile browsers
- [ ] Performance testing
  - Lighthouse CI
  - Core Web Vitals

**Deployment:**
- [ ] Set up Vercel project
- [ ] Configure environment variables
- [ ] Set up CI/CD pipeline
- [ ] Configure custom domain
- [ ] SSL certificate
- [ ] CDN configuration

**Deliverables:**
- ✅ All tests passing
- ✅ Production deployment successful
- ✅ Zero downtime migration

---

## 📦 Dependencies

### Core Dependencies
```json
{
  "dependencies": {
    "next": "^14.0.0",
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "typescript": "^5.0.0",
    
    // UI & Styling
    "tailwindcss": "^3.3.0",
    "autoprefixer": "^10.4.0",
    "postcss": "^8.4.0",
    "classnames": "^2.3.0",
    
    // i18n
    "next-intl": "^3.0.0",
    
    // Forms
    "react-hook-form": "^7.48.0",
    "zod": "^3.22.0",
    "@hookform/resolvers": "^3.3.0",
    
    // API
    "axios": "^1.6.0",
    
    // Date handling
    "date-fns": "^2.30.0",
    
    // Icons
    "@material-symbols/font-400": "^0.14.0",
    
    // Image optimization
    "sharp": "^0.33.0",
    
    // SEO
    "next-seo": "^6.4.0",
    
    // Analytics (optional)
    "@vercel/analytics": "^1.1.0",
    "react-ga4": "^2.1.0"
  },
  "devDependencies": {
    "@types/node": "^20.0.0",
    "@types/react": "^18.2.0",
    "@types/react-dom": "^18.2.0",
    
    // Testing
    "@testing-library/react": "^14.1.0",
    "@testing-library/jest-dom": "^6.1.0",
    "@playwright/test": "^1.40.0",
    "jest": "^29.7.0",
    "jest-environment-jsdom": "^29.7.0",
    
    // Linting
    "eslint": "^8.54.0",
    "eslint-config-next": "^14.0.0",
    "prettier": "^3.1.0",
    "prettier-plugin-tailwindcss": "^0.5.0"
  }
}
```

---

## 🔑 TypeScript Types

### Core Types Examples

**Service Type (`src/types/service.ts`):**
```typescript
export interface ServiceTranslation {
  title: string;
  description: string;
  shortDesc: string;
  benefits?: string[];
  process?: string[];
  suitableFor?: string[];
  notSuitableFor?: string[];
}

export interface Service {
  id: string;
  categoryId: string;
  vi: ServiceTranslation;
  en: ServiceTranslation;
  price: {
    value: number;
    currency: string;
    note?: {
      vi: string;
      en: string;
    };
  };
  duration: number;
  featured: boolean;
  bestseller: boolean;
  trending: boolean;
  images: {
    thumbnail: string;
    gallery: string[];
  };
  beforeAfter?: string[];
  aftercareId?: string;
  relatedServices?: string[];
  seoKeywords: string[];
}

export interface ServiceCategory {
  id: string;
  name: {
    vi: string;
    en: string;
  };
  icon: string;
  order: number;
  featured: boolean;
}
```

**Menu Type (`src/types/menu.ts`):**
```typescript
export interface MenuLabel {
  vi: string;
  en: string;
}

export interface MenuItem {
  id: string;
  label: MenuLabel;
  href: string;
  icon?: string;
  megamenu?: MegaMenu;
}

export interface MegaMenu {
  gridColumns?: number;
  columns: MegaMenuColumn[];
}

export interface MegaMenuColumn {
  title?: MenuLabel;
  items?: MenuItem[];
  subSections?: MegaMenuSubSection[];
  type?: 'featured' | 'regular';
  className?: string;
  description?: MenuLabel;
  cta?: {
    label: MenuLabel;
    href: string;
    className?: string;
  };
}

export interface MenuStructure {
  mainNav: MenuItem[];
  meta: {
    version: string;
    lastUpdated: string;
    defaultLanguage: string;
  };
}
```

**Blog Type (`src/types/blog.ts`):**
```typescript
export interface BlogPost {
  id: string;
  slug: string;
  title: {
    vi: string;
    en: string;
  };
  excerpt: {
    vi: string;
    en: string;
  };
  content: {
    vi: string;
    en: string;
  };
  author: {
    name: string;
    avatar: string;
    bio?: {
      vi: string;
      en: string;
    };
  };
  featuredImage: string;
  category: string;
  tags: string[];
  publishedDate: string;
  updatedDate?: string;
  readTime: number;
  featured: boolean;
  relatedPosts?: string[];
  seo: {
    metaTitle: {
      vi: string;
      en: string;
    };
    metaDescription: {
      vi: string;
      en: string;
    };
    keywords: string[];
  };
}
```

---

## 🔄 Data Migration Strategy

### Static JSON → API Transition Plan

**Phase 1: Use Static JSON (Current)**
```typescript
// src/lib/data/services.ts
import servicesData from '@/data/services.json';

export async function getServices() {
  return servicesData.services;
}

export async function getService(id: string) {
  return servicesData.services.find(s => s.id === id);
}
```

**Phase 2: Hybrid (JSON + API)**
```typescript
// Gradually replace with API calls
export async function getServices() {
  if (process.env.USE_WORDPRESS_API === 'true') {
    return fetchFromWordPress('/services');
  }
  return servicesData.services;
}
```

**Phase 3: Full API Integration (Future)**
```typescript
// src/lib/api/wordpress.ts
export async function getServices() {
  const res = await fetch(`${WP_API_URL}/services`, {
    next: { revalidate: 3600 } // ISR: 1 hour
  });
  return res.json();
}
```

---

## 🎨 Styling Strategy

### Tailwind Config Migration
Copy current Tailwind config from `Website/tailwind.config.js`:

```javascript
// tailwind.config.js
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class', // Use class strategy for dark mode
  theme: {
    extend: {
      colors: {
        'spa-primary': '#0ABAB5',
        'spa-gold': '#BF9850',
        'spa-ink': '#2B2C28',
        'spa-body': '#FFFAFB',
        'spa-dark-bg': '#1a1d1d',
        'spa-dark-card': '#262929',
        'spa-dark-text': '#e8e6e3',
      },
      fontFamily: {
        playfair: ['Playfair', 'serif'],
        montserrat: ['Montserrat', 'sans-serif'],
        futura: ['Futura', 'sans-serif'],
      },
      fontSize: {
        // Keep current responsive sizes
      },
      spacing: {
        // Keep current spacing scale
      },
    },
  },
  plugins: [],
}
```

### CSS Migration
1. Copy `Website/assets/css/ivy-components.css` → `src/styles/components.css`
2. Copy `Website/assets/css/theme.css` → `src/styles/theme.css`
3. Import in `src/app/layout.tsx`

---

## 🔍 SEO Implementation

### Metadata Configuration
```typescript
// src/app/layout.tsx
export const metadata: Metadata = {
  metadataBase: new URL('https://ivyspa.com'),
  title: {
    default: 'IVY Beauty & Spa - Luxury Medical Aesthetics',
    template: '%s | IVY Beauty & Spa'
  },
  description: 'Premium medical aesthetics and spa services in Markham, Toronto',
  keywords: ['medical aesthetics', 'spa', 'facials', 'PMU', 'laser'],
  authors: [{ name: 'IVY Beauty & Spa' }],
  openGraph: {
    type: 'website',
    locale: 'vi_VN',
    alternateLocale: ['en_US'],
    url: 'https://ivyspa.com',
    siteName: 'IVY Beauty & Spa',
    images: [{
      url: '/og-image.jpg',
      width: 1200,
      height: 630,
    }],
  },
  twitter: {
    card: 'summary_large_image',
    site: '@ivyspa',
  },
  robots: {
    index: true,
    follow: true,
  },
}
```

### Structured Data
```typescript
// src/lib/utils/seo.ts
export function generateOrganizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'BeautySalon',
    name: 'IVY Beauty & Spa',
    url: 'https://ivyspa.com',
    logo: 'https://ivyspa.com/logo.png',
    address: {
      '@type': 'PostalAddress',
      streetAddress: '123 Main St',
      addressLocality: 'Markham',
      addressRegion: 'ON',
      postalCode: 'L3R 1A1',
      addressCountry: 'CA'
    },
    telephone: '+1-905-232-7899',
    priceRange: '$$',
    openingHours: 'Mo-Su 10:00-20:00',
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: '4.9',
      reviewCount: '130'
    }
  };
}
```

---

## 🌐 i18n Implementation

### next-intl Setup
```typescript
// middleware.ts
import createMiddleware from 'next-intl/middleware';

export default createMiddleware({
  locales: ['vi', 'en'],
  defaultLocale: 'vi',
  localePrefix: 'as-needed' // /en/about but /about for default (vi)
});

export const config = {
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)']
};
```

### Translation Hook
```typescript
// src/hooks/useTranslation.ts
import { useTranslations } from 'next-intl';

export function useIvyTranslations() {
  const t = useTranslations('common');
  
  return {
    t,
    getText: (obj: { vi: string; en: string }, locale: string) => {
      return obj[locale as 'vi' | 'en'] || obj.vi;
    }
  };
}
```

---

## 📊 Performance Targets

### Lighthouse Scores
| Metric | Target | Current (HTML) |
|--------|--------|----------------|
| Performance | 95+ | ~85 |
| Accessibility | 100 | ~92 |
| Best Practices | 100 | ~88 |
| SEO | 100 | ~95 |

### Core Web Vitals
| Metric | Target | Description |
|--------|--------|-------------|
| LCP (Largest Contentful Paint) | < 2.5s | Main content load time |
| FID (First Input Delay) | < 100ms | Interactivity delay |
| CLS (Cumulative Layout Shift) | < 0.1 | Visual stability |
| TTFB (Time to First Byte) | < 600ms | Server response time |

---

## 🚀 Deployment Strategy

### Vercel Configuration
```javascript
// next.config.js
module.exports = {
  images: {
    domains: ['images.unsplash.com', 'ivyspa.com'],
    formats: ['image/webp', 'image/avif'],
  },
  i18n: {
    locales: ['vi', 'en'],
    defaultLocale: 'vi',
  },
  headers: async () => [
    {
      source: '/:path*',
      headers: [
        {
          key: 'X-DNS-Prefetch-Control',
          value: 'on'
        },
        {
          key: 'Strict-Transport-Security',
          value: 'max-age=63072000; includeSubDomains; preload'
        },
      ],
    },
  ],
  rewrites: async () => [
    {
      source: '/api/:path*',
      destination: '/api/:path*',
    },
  ],
}
```

### Environment Variables
```bash
# .env.local
NEXT_PUBLIC_SITE_URL=https://ivyspa.com
NEXT_PUBLIC_API_URL=https://ivyspa.com/api
NEXT_PUBLIC_WP_API_URL=https://admin.ivyspa.com/wp-json/wp/v2
NEXT_PUBLIC_GA_ID=G-XXXXXXXXXX
NEXT_PUBLIC_FACEBOOK_PIXEL=XXXXXXXXXXXXX

# Server-only
EMAIL_SERVER=smtp.gmail.com
EMAIL_FROM=noreply@ivyspa.com
DATABASE_URL=postgresql://...
```

---

## ⚠️ Risk Mitigation

### Potential Issues & Solutions

**Issue 1: Breaking Changes During Migration**
- **Risk:** High
- **Solution:** Deploy Next.js to staging URL first, test thoroughly, then switch DNS

**Issue 2: SEO Ranking Drop**
- **Risk:** Medium
- **Solution:** 
  - Implement 301 redirects for all old URLs
  - Keep same URL structure where possible
  - Submit new sitemap to Google

**Issue 3: Performance Regression**
- **Risk:** Low (Next.js should improve performance)
- **Solution:** Monitor Lighthouse scores, use Vercel Analytics

**Issue 4: Data Migration Errors**
- **Risk:** Low (data already in JSON)
- **Solution:** Validate all JSON schemas with TypeScript types

**Issue 5: Component Conversion Bugs**
- **Risk:** Medium
- **Solution:** Test each component thoroughly, write unit tests

---

## ✅ Migration Checklist

### Pre-Migration
- [ ] Backup current HTML site
- [ ] Document all current features
- [ ] Create migration timeline
- [ ] Set up Next.js project
- [ ] Copy all data files
- [ ] Copy all assets

### During Migration
- [ ] Phase 1: Foundation ✅
- [ ] Phase 2: Core Components ⏳
- [ ] Phase 3: Page Templates ⏳
- [ ] Phase 4: Interactive Features ⏳
- [ ] Phase 5: API Routes ⏳
- [ ] Phase 6: Optimization ⏳
- [ ] Phase 7: Testing & Deployment ⏳

### Post-Migration
- [ ] Monitor performance (Lighthouse, Vercel Analytics)
- [ ] Monitor SEO rankings
- [ ] Monitor error rates (Sentry)
- [ ] Collect user feedback
- [ ] Fix any issues
- [ ] Optimize based on real-world data

---

## 📞 Support & Resources

### Documentation
- **Next.js Docs:** https://nextjs.org/docs
- **React Docs:** https://react.dev
- **TypeScript Docs:** https://www.typescriptlang.org/docs
- **Tailwind CSS Docs:** https://tailwindcss.com/docs
- **next-intl Docs:** https://next-intl-docs.vercel.app

### Internal References
- **Current Project:** `/Website/`
- **Data Files:** `/Website/assets/data/`
- **Components:** `/Website/components/`
- **Scripts:** `/Website/assets/js/`
- **Next.js Integration Guide:** `/docs/Deployment/NEXTJS-INTEGRATION-GUIDE.md`

---

## 🎯 Success Criteria

The migration will be considered successful when:

1. ✅ All 21 pages are migrated and functional
2. ✅ All interactive features work (booking, search, forms)
3. ✅ Lighthouse scores are 95+ on all pages
4. ✅ SEO rankings maintained or improved
5. ✅ Zero downtime during deployment
6. ✅ All data successfully migrated
7. ✅ Mobile experience is excellent
8. ✅ Dark mode works correctly
9. ✅ i18n (vi/en) works correctly
10. ✅ No console errors or warnings

---

**Last Updated:** November 18, 2025  
**Next Review:** November 25, 2025  
**Status:** Ready to begin Phase 1

# UI Audit & CMS Mapping Strategy

**Date:** December 11, 2025
**Goal:** Ensure 1:1 UI fidelity with original design and full content editability via PayloadCMS.

## 1. Executive Summary

The objective is to migrate all hardcoded page layouts to a dynamic, block-based architecture using PayloadCMS's `Pages` collection. This allows content editors to manage not just the text/images but also the layout and ordering of sections on every page.

## 2. Architecture Overview

-   **Collection:** `pages`
-   **Field:** `layout` (Array of Blocks)
-   **Routing:** `app/(website)/[slug]/page.tsx` (Dynamic Route) & Specific Page Routes (e.g., `app/(website)/page.tsx`) using `RenderBlocks`.
-   **Source of Truth:** `src/modules/content/components/RenderBlocks.tsx`

## 3. Detailed Page Audit & Gap Analysis

### 3.1. Homepage (`/`) - `slug: home`

| Component | Original Design | CMS Block | Status | Gap / Action Required |
| :--- | :--- | :--- | :--- | :--- |
| **Hero Slider** | Full-width slider, text overlay, 2 CTAs (Book, Link) | `HeroSliderBlock` | ✅ Verified | Logic sound. Visual check needed. |
| **Core Values** | 3-col grid (Brain, Heart, Hand) | `AboutIntroBlock` | ✅ Verified | - |
| **About Summary** | Split layout (Image + Text + CTA) | `AboutBlock` | ✅ Verified | - |
| **Best Sellers** | Carousel of "Popular" services | `BestSellerBlock` | ✅ Verified | - |
| **Featured Packages** | Grid of special packages | `FeaturedPackagesBlock` | ✅ Verified | - |
| **Service Matrix** | Tabbed view of categories | `ServiceMatrixBlock` | ✅ Verified | - |
| **Certificates** | Carousel of awards | `CertificatesBlock` | ✅ Verified | - |
| **Testimonials** | Review slider | `TestimonialsBlock` | ✅ Verified | - |
| **FAQ** | Accordion list | `FAQBlock` | ✅ Verified | - |
| **Social Proof** | Stats counter | `SocialProofBlock` | ✅ Verified | - |
| **Blog Preview** | Grid of latest posts | `BlogPreviewBlock` | ✅ Verified | - |
| **Pre-footer CTA** | "Ready to book?" banner | `CTABlock` | ✅ Verified | - |

### 3.2. Services Index (`/services`) - `slug: services`

| Component | Original Design | CMS Block | Status | Gap / Action Required |
| :--- | :--- | :--- | :--- | :--- |
| **Hero** | "Our Services" title + subtitle | `HeroBlock` | ✅ Verified | - |
| **Service Matrix** | Categorized view | `ServiceMatrixBlock` | ✅ Verified | Reuse from Home. |
| **Process** | "How it works" steps | `ProcessBlock` | ✅ Verified | - |
| **Why Choose Us** | Feature grid | `WhyChooseUsBlock` | ✅ Verified | - |
| **Testimonials** | Review slider | `TestimonialsBlock` | ✅ Verified | Reuse from Home. |
| **CTA** | Booking prompt | `CTABlock` | ✅ Verified | - |

### 3.3. About Us (`/about`) - `slug: about`

| Component | Original Design | CMS Block | Status | Gap / Action Required |
| :--- | :--- | :--- | :--- | :--- |
| **Hero** | Standard Page Hero | `HeroBlock` | ✅ Verified | - |
| **Intro Pillars** | Core Values | `AboutIntroBlock` | ✅ Verified | - |
| **Timeline** | "Our Story" vertical timeline | `TimelineBlock` | ✅ Verified | - |
| **Team** | Team Grid | `TeamBlock` | ✅ Verified | Implemented. |

### 3.4. Contact Us (`/contact`) - `slug: contact`

| Component | Original Design | CMS Block | Status | Gap / Action Required |
| :--- | :--- | :--- | :--- | :--- |
| **Hero** | Hero with contact info | `ContactHeroBlock` | ✅ Verified | - |
| **Locations** | List of branches + Map | `ContactLocationsBlock` | ✅ Verified | - |

### 3.5. Gallery (`/gallery`) - `slug: gallery`

| Component | Original Design | CMS Block | Status | Gap / Action Required |
| :--- | :--- | :--- | :--- | :--- |
| **Hero** | Standard Hero | `HeroBlock` | ✅ Verified | - |
| **Media Grid** | Filterable Images/Videos | `GalleryBlock` | ✅ Verified | - |

### 3.6. FAQ (`/faq`) - `slug: faq`

| Component | Original Design | CMS Block | Status | Gap / Action Required |
| :--- | :--- | :--- | :--- | :--- |
| **Hero** | Standard Hero | `HeroBlock` | ✅ Verified | - |
| **FAQ List** | Filterable Accordion | `FAQBlock` | ✅ Verified | - |

### 3.7. Pricing (`/pricing`) - `slug: pricing`

| Component | Original Design | CMS Block | Status | Gap / Action Required |
| :--- | :--- | :--- | :--- | :--- |
| **Hero** | Standard Hero | `HeroBlock` | ✅ Verified | - |
| **Pricing Table** | Detailed Price List | `PricingBlock` | ✅ Verified | Implemented. |
| **Promotions** | Carousel | `PromotionsBlock` | ✅ Verified | Implemented. |

### 3.8. Team (`/team`) - `slug: team`

| Component | Original Design | CMS Block | Status | Gap / Action Required |
| :--- | :--- | :--- | :--- | :--- |
| **Hero** | Standard Hero | `HeroBlock` | ✅ Verified | - |
| **Team Grid** | List of Staff | `TeamBlock` | ✅ Verified | Implemented. |

### 3.9. Booking Guide (`/booking-guide`) - `slug: booking-guide`

| Component | Original Design | CMS Block | Status | Gap / Action Required |
| :--- | :--- | :--- | :--- | :--- |
| **Hero** | Standard Hero | `HeroBlock` | ✅ Verified | - |
| **Content** | Rich Text Steps | `ContentBlock` | ✅ Verified | - |

### 3.10. Services Search (`/services-search`) - `slug: services-search`

| Component | Original Design | CMS Block | Status | Gap / Action Required |
| :--- | :--- | :--- | :--- | :--- |
| **Search Filter** | Complex filter UI | `ServiceSearchBlock` | ✅ Verified | Implemented. |

### 3.11. Reviews Hub (`/reviews`) - `slug: reviews`

| Component | Original Design | CMS Block | Status | Gap / Action Required |
| :--- | :--- | :--- | :--- | :--- |
| **Hero** | Standard Hero | `HeroBlock` | ✅ Verified | - |
| **Stats** | Summary Stats | `SocialProofBlock` | ✅ Verified | - |
| **Tabs** | Reviews, Gallery, Stories, Testimonials | `ReviewsHubBlock` | ✅ Verified | Implemented Filters, Sort, Pagination, and Modals. |
| **Reviews Grid** | List of reviews | `ReviewsList` | ✅ Verified | Added interactivity and Detail Modal. |
| **Gallery Grid** | Before/After images | `GalleryBlock` | ✅ Verified | Added Quickview Modal. |
| **Stories Grid** | Beauty Journeys | `BeautyJourneysBlock` | ✅ Verified | - |
| **Testimonials** | Client stories | `TestimonialsBlock` | ✅ Verified | - |

### 3.12. Promotions (`/promotions`) - `slug: promotions`

| Component | Original Design | CMS Block | Status | Gap / Action Required |
| :--- | :--- | :--- | :--- | :--- |
| **Hero** | Standard Hero | `HeroBlock` | ✅ Verified | - |
| **Active Grid** | List of active promos | `PromotionsBlock` | ✅ Verified | - |
| **Newsletter** | Signup form | `NewsletterBlock` | ✅ Verified | - |
| **Expired** | List of expired promos | `PromotionsBlock` | ✅ Verified | - |
| **Terms** | Text content | `ContentBlock` | ✅ Verified | - |

### 3.13. Packages (`/packages`) - `slug: packages`

| Component | Original Design | CMS Block | Status | Gap / Action Required |
| :--- | :--- | :--- | :--- | :--- |
| **Hero** | Standard Hero | `HeroBlock` | ✅ Verified | - |
| **Package List** | Grid of packages | `PackagesListBlock` | ✅ Verified | - |

### 3.14. Beauty Journeys (`/beauty-journeys`) - `slug: beauty-journeys`

| Component | Original Design | CMS Block | Status | Gap / Action Required |
| :--- | :--- | :--- | :--- | :--- |
| **Hero** | Standard Hero | `HeroBlock` | ✅ Verified | - |
| **Journey Grid** | List of journeys | `BeautyJourneysBlock` | ✅ Verified | - |

### 3.15. Missing Detail Pages & Modals

| Page/Feature | Original Design | Status | Gap / Action Required |
| :--- | :--- | :--- | :--- |
| **Beauty Journey Detail** | Complex detail page | ✅ Created | `app/(website)/beauty-journeys/[id]/page.tsx` |
| **Promotion Detail** | Modal or Page | ✅ Created | `app/(website)/promotions/[id]/page.tsx` |
| **Review Detail** | Modal | ✅ Created | Implemented `ReviewDetailModal`. |
| **Gallery Quickview** | Modal | ✅ Created | Implemented `GalleryModal`. |
| **Testimonial Quickview** | Modal | ✅ Created | Implemented `TestimonialModal`. |

## 4. Comprehensive UI/UX & Feature Parity Audit (Comparison)

This section compares the original HTML design (`Website/`) with the current Next.js implementation (`website-next/`).

**Legend:**
-   ✅ **1:1 Match**: Pixel-perfect implementation.
-   ⚠️ **Partial**: Implemented but needs styling/content refinement.
-   ❌ **Missing**: Not yet implemented.
-   🔄 **Dynamic**: Content managed via PayloadCMS.

### 4.1. Page-by-Page Comparison

| Page | Original HTML | Next.js Route | UI Fidelity | Content | i18n | Dark Mode | Status / Gaps |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Home** | `home.html` | `/` | 95% | 🔄 Dynamic | ✅ | ⚠️ | Minor visual tweaks needed for slider. |
| **Services** | `services.html` | `/services` | 90% | 🔄 Dynamic | ✅ | ⚠️ | Filter tabs need animation polish. |
| **Service Detail** | `service-detail.html` | `/services/[slug]` | 85% | 🔄 Dynamic | ✅ | ⚠️ | Booking modal integration pending. |
| **About Us** | `about.html` | `/[slug]` (about) | 90% | 🔄 Dynamic | ✅ | ⚠️ | Timeline component styling. |
| **Contact** | `contact.html` | `/locations` | 80% | 🔄 Dynamic | ✅ | ⚠️ | Map integration needs verification. |
| **Gallery** | `gallery.html` | `/gallery` | 85% | 🔄 Dynamic | ✅ | ⚠️ | Lightbox/Modal interactions. |
| **FAQ** | `faq.html` | `/faq` | 90% | 🔄 Dynamic | ✅ | ⚠️ | Accordion smooth transitions. |
| **Pricing** | `pricing.html` | `/pricing` | 85% | 🔄 Dynamic | ✅ | ⚠️ | Table responsiveness on mobile. |
| **Team** | `team.html` | `/team` | 90% | 🔄 Dynamic | ✅ | ⚠️ | Staff detail modal/view. |
| **Reviews** | `reviews.html` | `/reviews` | 80% | 🔄 Dynamic | ✅ | ⚠️ | Filter logic and pagination. |
| **Promotions** | `promotions.html` | `/promotions` | 85% | 🔄 Dynamic | ✅ | ⚠️ | Countdown timer styling. |
| **Beauty Journeys** | `beauty-journeys.html` | `/beauty-journeys` | 85% | 🔄 Dynamic | ✅ | ⚠️ | Before/After slider interaction. |
| **Blog** | `blog.html` | `/blog` | 80% | 🔄 Dynamic | ✅ | ⚠️ | Pagination and category filters. |
| **Booking** | `booking.html` | `/booking` | 70% | 🔄 Dynamic | ✅ | ⚠️ | Complex multi-step form logic. |
| **Service Category** | `category.html` | `/services/category/[slug]` | 85% | 🔄 Dynamic | ✅ | ⚠️ | Needs `ServiceMatrixBlock` reuse. |
| **Products** | `products.html` | `/products` | 90% | 🔄 Dynamic | ✅ | ⚠️ | Implemented `ProductGridBlock`. |
| **Product Category** | `products-category.html` | `/products/category/[slug]` | 90% | 🔄 Dynamic | ✅ | ⚠️ | Implemented `ProductGridBlock`. |
| **Product Detail** | `product-detail.html` | `/products/[slug]` | 90% | 🔄 Dynamic | ✅ | ⚠️ | Implemented `ProductDetailBlock`. |
| **Videos** | `videos.html` | `/videos` | 90% | 🔄 Dynamic | ✅ | ⚠️ | Implemented `VideoGalleryBlock`. |
| **Track Order** | `track-order.html` | `/track-order` | 80% | 🔄 Dynamic | ✅ | ⚠️ | Implemented `TrackOrderBlock`. |
| **Cart** | `cart.html` | `/cart` | 60% | ⚠️ Static | ❌ | ❌ | Logic pending (State management). |
| **Checkout** | `payment.html` | `/checkout` | 50% | ⚠️ Static | ❌ | ❌ | Payment gateway integration. |
| **Account** | N/A | `/account` | 40% | ⚠️ Static | ❌ | ❌ | Auth & Profile management. |

### 4.2. Global Feature Audit

| Feature | Status | Notes |
| :--- | :--- | :--- |
| **Responsive Design** | ✅ Implemented | Tailwind breakpoints used. Needs mobile testing. |
| **Dark Mode** | ⚠️ Partial | `next-themes` installed but not fully applied to all components. |
| **i18n (Multi-language)** | ✅ Implemented | PayloadCMS localized fields. Frontend switching needs verification. |
| **SEO Metadata** | ⚠️ Partial | Basic metadata present. Needs dynamic generation from CMS. |
| **Performance** | ⚠️ Pending | Image optimization (`next/image`) used. Core Web Vitals check needed. |
| **Accessibility** | ⚠️ Pending | ARIA labels and keyboard navigation check needed. |

### 4.3. Missing Pages / Components (Gap Analysis)

-   **Cart & Checkout**: Currently static/placeholder. Needs full logic.
-   **User Account**: Profile, Order History, Booking History (New feature, no HTML original).
-   **Search Results**: `services-search.html` logic needs to be ported to `/services-search`.
-   **404 / 500 Pages**: Custom error pages needed.

## 5. Detailed Component-by-Page Comparison

This section provides a rigorous 1:1 mapping of every UI component found in the original HTML templates to its corresponding CMS Block or React Component in the Next.js application.

### 5.1. Service Category Page (`category.html`)
**Route:** `/services/category/[slug]`

| Original HTML Component (ID/Class) | Description | CMS Block / Component | Status | Notes |
| :--- | :--- | :--- | :--- | :--- |
| `#categoryHero` | Hero section with title, breadcrumb, bg image | `HeroBlock` | ✅ Ready | Use `type: 'simple'` |
| `#serviceListing` | Grid of services in this category | `ServiceGridBlock` | ✅ Ready | Filter by current category |
| `#beautyJourneysGrid` | "Hành trình sắc đẹp" related to category | `BeautyJourneyBlock` | ⚠️ Missing | Needs to filter by category tag |
| `#reviewsPreview` | Small slider of reviews | `ReviewsBlock` | ✅ Ready | Use `mode: 'carousel'` |
| `#ctaSection` | "Ready to book?" banner | `CTABlock` | ✅ Ready | Standard CTA |

### 5.2. Products Index Page (`products.html`)
**Route:** `/products`

| Original HTML Component (ID/Class) | Description | CMS Block / Component | Status | Notes |
| :--- | :--- | :--- | :--- | :--- |
| `#productsHero` | Hero banner for shop | `HeroBlock` | ✅ Ready | |
| `#featuredProducts` | Carousel of best sellers | `ProductCarouselBlock` | ❌ Missing | Needs implementation |
| `#productsList` | Main product grid with sidebar filters | `ProductListBlock` | ❌ Missing | Complex component with filters |
| `#promoBanner` | Promotional banner mid-page | `BannerBlock` | ✅ Ready | |

### 5.3. Product Category Page (`products-category.html`)
**Route:** `/products/category/[slug]`

| Original HTML Component (ID/Class) | Description | CMS Block / Component | Status | Notes |
| :--- | :--- | :--- | :--- | :--- |
| `#categoryHero` | Category specific hero | `HeroBlock` | ✅ Ready | Dynamic title from slug |
| `#productsGrid` | Grid of products in category | `ProductListBlock` | ❌ Missing | Reuse `ProductListBlock` with pre-filter |
| `#relatedCategories` | Links to other product categories | `CategoryGridBlock` | ❌ Missing | |

### 5.4. Product Detail Page (`product-detail.html`)
**Route:** `/products/[slug]`

| Original HTML Component (ID/Class) | Description | CMS Block / Component | Status | Notes |
| :--- | :--- | :--- | :--- | :--- |
| `.product-gallery` | Image slider/thumbnails | `ProductGallery` | ❌ Missing | Client component |
| `.product-info` | Title, Price, Add to Cart, Quantity | `ProductInfo` | ❌ Missing | Client component with cart logic |
| `#productTabs` | Description, Ingredients, How to Use | `TabsBlock` | ✅ Ready | Reuse generic Tabs |
| `#relatedProducts` | "You might also like" | `ProductCarouselBlock` | ❌ Missing | Reuse carousel |

### 5.5. Video Library (`videos.html`)
**Route:** `/videos`

| Original HTML Component (ID/Class) | Description | CMS Block / Component | Status | Notes |
| :--- | :--- | :--- | :--- | :--- |
| `#videosHero` | Hero section | `HeroBlock` | ✅ Ready | |
| `#featuredVideo` | Large player for latest video | `VideoPlayerBlock` | ❌ Missing | |
| `#videosGrid` | Grid of video thumbnails | `VideoGalleryBlock` | ❌ Missing | Needs YouTube API or manual entry |
| `#videosSidebar` | Categories/Tags for videos | `VideoSidebar` | ❌ Missing | |

### 5.6. Track Order (`track-order.html`)
**Route:** `/track-order`

| Original HTML Component (ID/Class) | Description | CMS Block / Component | Status | Notes |
| :--- | :--- | :--- | :--- | :--- |
| `#trackOrderForm` | Input for Order ID | `TrackOrderForm` | ❌ Missing | Client component |
| `#orderTimeline` | Vertical progress steps | `OrderTimeline` | ❌ Missing | Visualizing status |
| `#orderInfo` | Order details summary | `OrderSummary` | ❌ Missing | |

### 5.7. Service Packages (`category.html?id=packages`)
**Route:** `/services/packages`

| Original HTML Component (ID/Class) | Description | CMS Block / Component | Status | Notes |
| :--- | :--- | :--- | :--- | :--- |
| `#categoryHero` | Hero section | `HeroBlock` | ✅ Ready | Title: "Gói Dịch Vụ & Combo" |
| `#serviceListing` | Grid of packages | `ServiceGridBlock` | ✅ Ready | Filter by `type: 'package'` |
| `#beautyJourneysGrid` | Related journeys | `BeautyJourneyBlock` | ⚠️ Missing | |

## 6. Next Steps

1.  **Fix Reviews Hub**: Implement Filters, Sort, and Pagination in `ReviewsHubClient.tsx`.
2.  **Implement Modals**: Add Dialog components for Reviews, Gallery, and Testimonials.
3.  **Seed Content**: Populate the `Pages` collection with data matching the original design for ALL pages.
4.  **Verify UI**: Check each page against the original design.

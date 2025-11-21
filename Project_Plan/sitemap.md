# IVY BEAUTY & SPA - SITEMAP & INFORMATION ARCHITECTURE

**Version:** 2.2 ⭐  
**Generated:** October 29, 2025  
**Last Updated:** November 21, 2025 (E-Commerce & Booking System Added)  
**Source:** IVY SPA - BRIEF WEBSITE (2)  
**Purpose:** Tổng hợp cấu trúc trang, component và loại nội dung hỗ trợ đội thiết kế và content kiểm soát phạm vi trước khi triển khai CMS.

---

## 🎯 CURRENT STATUS SUMMARY

**Frontend Progress:** ✅ **99% Complete**

### ✅ Completed (100%)

- **Main Pages:** 18/18 (Home, About, Services, Blog, Contact, FAQ, Pricing, Promotions, Reviews, Videos, Products, Cart, Payment, Thank You, Track Order, Booking, Consent Forms, Sitemap)
- **Service Category Pages:** 12/12 (All categories verified including medical-treatment, packages)
- **E-Commerce Pages:** 7/7 (Products, Products Category, Product Detail, Cart, Payment, Thank You, Track Order)
- **Booking System:** 2/2 (Booking page, Consent Forms)
- **Components:** 93+ functional components across all sections
- **Global Elements:** Header, Footer, Search, Booking Modal, Cart Sidebar, Quick Contact Dock, **Welcome Popup**, **Cookie Consent**
- **Batch Conversion System:** Script + template created for Coming Soon pages

### ✅ In Progress (54.3%)

- **Service Detail Pages:** 19/35 complete (+15 pages in Jan 2025)
  - 16 pages are placeholders ("Đang Phát Triển") - down from 31
  - Component-based template standardized
  - Batch conversion script operational

### 📝 Next Priorities

1. ✅ DONE: Create comprehensive service detail page template
2. ✅ DONE: Replace 15 placeholder pages with full content (43% improvement)
3. ⏳ IN PROGRESS: Create service hero images (15 images needed)
4. ⏳ PENDING: Convert remaining 16 placeholder pages
5. ⏳ PENDING: Backend development (API, database, booking system)
6. 🆕 **NEW:** CMS Integration (Payload CMS) - Phase 2 Kickoff
7. 🆕 **NEW:** WebApp Development (SmartMeal Clone) - Phase 2 Kickoff

---

## 📊 THỐNG KÊ TỔNG QUAN

| Metric | Count | Status | Description |
|--------|-------|--------|-------------|
| **Trang chủ** | 1 | ✅ 100% | Home page with 9 components |
| **Main Pages** | 18 | ✅ 100% | Core pages (About, Services, Blog, Contact, etc.) |
| **E-Commerce Pages** | 7 | ✅ 100% | Products, Cart, Payment, Thank You, Track Order |
| **Booking System** | 2 | ✅ 100% | Booking page, Consent Forms |
| **Service Categories** | 12 | ✅ 100% | All category archive pages verified |
| **Service Detail Pages** | 35 | ✅ 54.3% | 19 complete, 16 placeholders (Jan 2025: +15 pages) |
| **Components** | 93+ | ✅ 100% | All functional and tested |
| **Total HTML Pages** | 70+ | ✅ 99% | Frontend structure complete |

---

## 🌐 GLOBAL COMPONENTS (9)

### 1. Global Header
**Component ID:** `global-header`  
**Location:** Xuất hiện trên mọi trang

**Elements:**
- Logo IVY BEAUTY AND SPA (SVG)
- Language Switcher (VI / EN)
- Search Icon (Global search panel trigger)
- Primary CTA "Đặt lịch ngay" (Sticky)
- Main Navigation Menu (7 items)
- Mobile Navigation (Hamburger menu)

**Technical:**
- Sticky positioning: `top-0 z-50`
- Backdrop blur: `backdrop-blur`
- Dark mode support: ✅

---

### 2. Global Search Panel
**Component ID:** `global-search-panel`  
**Trigger:** Search icon in header (Ctrl + K)

**Features:**
- Real-time search across content
- Popular suggestions chips
- Recently viewed items
- Service/guideline/component search

---

### 3. Quick Contact Dock
**Component ID:** `quick-contact-dock`  
**Position:** Fixed right side

**Channels:**
- Hotline: Phone call CTA
- Zalo: Direct messaging
- Messenger: Facebook integration
- WhatsApp (optional)

**Behavior:**
- Tooltip on hover
- Always visible on scroll
- Mobile: Bottom bar

---

### 4. Booking Wizard (Modal)
**Component ID:** `booking-card`  
**Type:** Overlay modal (z-index: 999)

**Steps (5):**
1. Chọn dịch vụ (Service selection)
2. Chọn ngày giờ (Date/time picker)
3. Thông tin cá nhân (Personal info form)
4. Xác nhận & thanh toán (Confirmation + payment)
5. Hoàn tất (Confirmation summary)

**Validation:**
- Real-time field validation
- Song ngữ EN/VI
- Health Canada compliant
- Local payment methods

---

### 5. Footer
**Component ID:** `site-footer`  
**Sections:**
- About IVY (Brand intro)
- Quick Links (Services, About, Contact)
- Customer Care (FAQ, Policy, Terms)
- Social Media (Facebook, Instagram, YouTube, TikTok)
- Partners Logos (6 partners)
- Copyright & Legal

---

### 6. Pre-footer CTA
**Component ID:** `prefooter`  
**Purpose:** Global conversion section

**Content:**
- Headline: "Sẵn sàng cho liệu trình chuẩn Medical Spa?"
- 3 feature cards (Quick booking, Expert team, Health Canada)
- Dual CTA (Book now + View pricing)

---

### 7. Welcome Popup
**Component ID:** `welcome-popup`  
**Type:** Modal overlay (appears on first visit)

**Purpose:** Location selection for first-time visitors

**Features:**
- Auto-display on first visit (localStorage check)
- Location cards with images
- "Skip" option to dismiss
- Stores selected location in localStorage
- Re-appears if location not set

**Technical:**
- Component: `components/welcome-popup.html`
- Trigger: Automatic on page load
- Storage: `localStorage.getItem('ivy_selected_location')`
- Function: `window.selectLocationFromWelcome(locationId)`

---

### 8. Cart Sidebar
**Component ID:** `cart-sidebar`  
**Type:** Slide-out panel (right side)

**Purpose:** Quick cart view without leaving current page

**Features:**
- Slide-in animation from right
- Cart items list with thumbnails
- Quantity controls (+/-)
- Remove item button
- Subtotal calculation
- "View Cart" and "Checkout" CTAs
- Empty cart state
- Close button (X)

**Technical:**
- Component: `components/cart-sidebar.html`
- TypeScript: `assets/js/src/components/cart-sidebar.ts`
- Data: localStorage `ivy_cart_items`
- Functions:
  - `window.openCartSidebar()`
  - `window.closeCartSidebar()`
  - `window.updateCartSidebar()`

---

### 9. Cookie Consent Banner
**Component ID:** `cookie-consent-banner`  
**Type:** Bottom banner (GDPR/PIPEDA compliant)

**Purpose:** Cookie consent and privacy compliance

**Features:**
- Auto-display if no consent saved (1s delay)
- Accept all cookies button
- Customize preferences button
- Privacy policy link
- Stores consent in localStorage
- Non-intrusive slide-up animation
- Dark mode support

**Technical:**
- Component: `components/legal/cookie-consent-banner.html`
- JavaScript: `assets/js/cookie-consent.js`
- Storage: `localStorage.getItem('ivy_cookie_consent')`
- Functions:
  - `window.getCookieConsent()`
  - `window.acceptAllCookies()`
  - `window.openPrivacyPreferencesModal()`

**Compliance:**
- GDPR compliant (EU)
- PIPEDA compliant (Canada)
- Clear opt-in mechanism
- Easy to revoke consent
- Privacy policy accessible

---

## 🏠 HOMEPAGE MODULES (7)

### 1. Hero Banner
**Component ID:** `hero-banner`  
**Type:** Auto-rotating slider (3 slides)

**Slides:**
1. Medical Spa positioning + dual CTA
2. Membership/offers + pricing card overlay
3. Technology spotlight + 4-item feature grid

**Features:**
- Full dark mode support
- Image gradient overlays
- Responsive typography
- Auto-rotation: 5s interval

---

### 2. Core Value Cards
**Component ID:** `testimonials`  
**Count:** 3 cards

**Values:**
1. Chuẩn y khoa (Medical-grade)
2. Chuyên gia giàu kinh nghiệm (Expert team)
3. Công nghệ hiện đại (Advanced technology)

**Icons:** Material Symbols Outlined + Gold accent

---

### 3. Certificates Carousel
**Component ID:** `certificates`  
**Type:** 3D carousel with hover controls

**Items:** 5 certificates
- Health Canada certifications
- Industry awards
- Professional memberships

**Interaction:**
- Drag to rotate
- Arrow navigation
- Center focus scaling

---

### 4. Service Matrix
**Component ID:** `service-matrix`  
**Layout:** Grid view (6 categories × 28 services)

**Categories:**
1. Chăm sóc da mặt (4)
2. Chăm sóc & điều trị da (3)
3. Chăm sóc cơ thể (4)
4. Phun xăm thẩm mỹ (6)
5. Liệu pháp thư giãn (3)
6. Nối mi (8)

---

### 5. FAQ Accordion
**Component ID:** `faq`  
**Count:** 6 detailed questions

**Topics:**
- Booking process
- First visit preparation
- Treatment duration
- Consent & GDPR
- Payment methods
- After-care instructions

---

### 6. Social Proof Section
**Component ID:** `social-proof`  
**Features:**
- Auto-import from Facebook Graph API v18.0 + Google Business Profile API
- 3 statistics cards (Facebook 4.8/5, Google 4.9/5, 98% satisfaction)
- 6 review cards (alternating Google/Facebook)
- Platform verification badges
- CTA to view more reviews

---

### 7. Media Gallery
**Component ID:** `media-gallery`  
**Tabs:** All, Before/After, Video, Images

**Sections:**
- **Before/After Slider** (3 examples: Melasma, Acne, RF Lifting)
- **Video Gallery** (4 videos: Tech, Testimonial, Tour, Expert)
- **Image Grid** (8 facility images)

**Interactive:**
- Before/After comparison slider with drag handle
- Video lightbox player
- Image zoom modal
- Filter by service

---

## 📄 MAIN PAGES (8 Level 1)

### 1. Trang chủ (Homepage)
**Path:** `/` or `/vi/`, `/en/`  
**Components:** All 7 homepage modules + global elements

---

### 2. Về IVY BEAUTY AND SPA
**Path:** `/about/`  
**Sections:**
- Ưu đãi mới nhất / Công nghệ mới
- Thương hiệu IVY Beauty and Spa
- Founder / Chuyên gia
- Cơ sở vật chất
- Giải thưởng – Danh hiệu
- Form liên hệ (tên, sđt, nội dung)
- Hotline IVY

---

### 3. Dịch vụ (Services)
**Path:** `/services/`  
**Structure:** 6 categories → 28 detail pages

#### 3.1. Chăm sóc da mặt (Facial Care)
**Path:** `/services/facial-care/`  
**Services (4):**
1. `/services/facial-care/microcurrent-rf-lifting/` - Nâng cơ với microcurrent & RF
2. `/services/facial-care/24k-gold-collagen/` - Tăng sinh collagen liệu trình vàng 24K
3. `/services/facial-care/nano-diamond-silk/` - Tái tạo sợi collagen Nano Diamond Silk
4. `/services/facial-care/hydra-vortex/` - Loại bỏ tạp chất & cấp ẩm công nghệ xoáy hút

#### 3.2. Chăm sóc & điều trị da (Skin Treatment)
**Path:** `/services/skin-treatment/`  
**Services (3):**
1. `/services/skin-treatment/salmon-pdrn/` - Skin Tightening Treatment – Salmon PDRN 8%
2. `/services/skin-treatment/whitening-collagen-vitamin-c/` - Whitening Treatment – Collagen & Vitamin C
3. `/services/skin-treatment/nano-needling/` - Pick Me Up Treatment – Nano needling phục hồi

#### 3.3. Chăm sóc cơ thể (Body Care)
**Path:** `/services/body-care/`  
**Services (4):**
1. `/services/body-care/full-body-whitening-scrub/` - Full Body Whitening Scrub
2. `/services/body-care/armpit-treatment/` - Armpit Odor & Darkening Treatment
3. `/services/body-care/arms-folliculitis/` - Arms Folliculitis Treatment
4. `/services/body-care/back-acne/` - Back Acne & Folliculitis Treatment

#### 3.4. Phun xăm thẩm mỹ (Permanent Makeup)
**Path:** `/services/permanent-makeup/`  
**Services (6):**
1. `/services/permanent-makeup/ombre-shading-brows/` - Ombre Shading Brows
2. `/services/permanent-makeup/laser-removal/` - Xóa màu Laser & chỉnh sửa dáng mày
3. `/services/permanent-makeup/brows-correction/` - Brows Correction
4. `/services/permanent-makeup/lip-tattoo/` - Lip Tattoo – Phun môi tự nhiên
5. `/services/permanent-makeup/eyeliner-top/` - Eyeliner – Phun mí trên
6. `/services/permanent-makeup/eyeliner-bottom/` - Bottom Eyeliner – Phun mí dưới

#### 3.5. Liệu pháp thư giãn (Relaxation Therapy)
**Path:** `/services/relaxation/`  
**Services (3):**
1. `/services/relaxation/herbal-hot-stone-massage/` - Massage thảo dược & đá nóng
2. `/services/relaxation/head-spa/` - Gội đầu dưỡng sinh
3. `/services/relaxation/belly-contouring/` - Belly Contouring – Giảm mỡ & săn cơ

#### 3.6. Nối mi (Eyelash Extensions)
**Path:** `/services/lash-extensions/`  
**Services (8):**
1. `/services/lash-extensions/mega-volume-full/` - Mega Volume Full Set
2. `/services/lash-extensions/mega-volume-refill/` - Re-fill Mega Volume
3. `/services/lash-extensions/volume-full/` - Volume Full Set
4. `/services/lash-extensions/classic-full/` - Classic Full Set
5. `/services/lash-extensions/volume-refill/` - Re-fill Volume
6. `/services/lash-extensions/classic-refill/` - Re-fill Classic
7. `/services/lash-extensions/lash-tint/` - Lash Tint – Nhuộm mi
8. `/services/lash-extensions/lash-lift/` - Lash Lift – Uốn mi tự nhiên

---

### 4. Khách hàng thực tế (Customer Reviews)
**Path:** `/reviews/`  
**Categories (5):**
1. `/reviews/permanent-makeup/` - Review phun xăm thẩm mỹ
2. `/reviews/facial-care/` - Review chăm sóc da mặt
3. `/reviews/skin-treatment/` - Review điều trị da
4. `/reviews/anti-aging/` - Review trẻ hóa da
5. `/reviews/before-after/` - Hình ảnh trước – sau

**Integration:**
- Facebook reviews (auto-sync)
- Google reviews (auto-sync)
- Manual testimonials
- Before/After gallery with slider

---

### 5. Tin tức & Blog
**Path:** `/blog/`  
**Post Types (3):**
1. `/blog/news-events/` - Tin tức – sự kiện
2. `/blog/promotions/` - Ưu đãi mới nhất
3. `/blog/beauty-knowledge/` - Kiến thức làm đẹp từ IVY

**Templates:**
- Blog listing page (grid/list view)
- Single post template
- Category archive
- Author archive (optional)

---

### 6. Video Hub
**Path:** `/videos/`  
**Content Types (2):**
1. `/videos/shorts/` - Clip ngắn (Short-form / Reels)
2. `/videos/youtube/` - Video YouTube (Long-form)

**Features:**
- Video player with custom controls
- Thumbnail lazy loading
- View count tracking
- Category filtering
- Embedded YouTube/Vimeo support

---

### 7. Liên hệ / Đặt lịch (Contact)
**Path:** `/contact/`  
**Elements:**
- Contact form (name, phone, message)
- Hotline display
- Business hours
- Google Maps embed
- Social media links
- Booking wizard trigger

**Integrations:**
- Email notification
- CRM sync
- Calendar booking
- SMS confirmation (optional)

---

### 8. Footer Links (Legal & Support)
**Paths:**
- `/privacy-policy/` - Chính sách bảo mật
- `/terms-of-service/` - Điều khoản sử dụng
- `/customer-care/` - Chăm sóc khách hàng
- `/sitemap/` - Sơ đồ trang web

---

## 🛒 E-COMMERCE PAGES (7)

### 1. Products Listing
**Path:** `/products.html`  
**Features:**
- Product grid with accordion categories
- Filter by brand, category, price range
- Sort by price, name, popularity
- Search functionality
- i18n support (VI/EN)
- Add to cart from listing
- Product quick view modal

**Components:**
- `products-hero.html` - Hero banner
- `products-grid.html` - Grid with filters
- Product cards with hover effects

---

### 2. Products Category
**Path:** `/products-category.html?category={id}`  
**Features:**
- Category-specific products
- Category hero with icon
- Filtered product grid
- Related categories navigation
- Breadcrumb navigation

**TypeScript:** `products-category.ts` (412 lines)

---

### 3. Product Detail
**Path:** `/product-detail.html?id={id}`  
**Features:**
- Product image gallery
- Product specifications
- Price & stock information
- Add to cart functionality
- Related products
- Reviews & ratings

**Components:**
- `product-detail-hero.html`
- `product-detail-info.html`
- `related-products.html`

---

### 4. Shopping Cart (Full Page)
**Path:** `/cart.html`  
**Features:**
- Cart items list with thumbnails
- Quantity controls (+/-)
- Remove item functionality
- Price calculations (subtotal, tax, shipping, total)
- Promo code input
- Continue shopping CTA
- Proceed to checkout CTA
- Empty cart state

**TypeScript:** `cart.ts` (472 lines)  
**Data:** localStorage `ivy_cart_items`

---

### 5. Checkout / Payment
**Path:** `/payment.html`  
**Features:**
- Customer information form (10 fields)
  - Full name, email, phone
  - Shipping address (street, city, province, postal code)
  - Delivery notes
- Order summary sidebar
- Payment method selection (COD, Bank Transfer, Credit Card)
- Terms & conditions checkbox
- Form auto-save (sessionStorage)
- Order placement

**TypeScript:** `payment.ts` (350 lines)  
**Validation:** Real-time field validation  
**Data Flow:** sessionStorage → orderData

---

### 6. Thank You / Order Confirmation
**Path:** `/thankyou.html`  
**Features:**
- Success animation & message
- Order number & date display
- Order details summary
- QR code generation (track order)
- Print invoice functionality (A4 optimized)
- Share order (Web Share API)
- Download QR code
- Next steps guidance
- Support contact section
- Track order button (NEW)
- Continue shopping CTA

**TypeScript:** `thankyou.ts` (200 lines)  
**Print:** 1-page A4 (6mm margins, 9-16px fonts)  
**QR Code:** QRCode.js library

---

### 7. Track Order
**Path:** `/track-order.html`  
**Features:**
- Order lookup by order number
- Order status timeline
  - Order placed
  - Processing
  - Shipped
  - Delivered
- Order details display
- Shipping information
- Support contact section
- Status badges (pending, processing, shipped, delivered, cancelled)

**Components:**
- Timeline component with progress indicator
- Order status cards
- Contact support section

---

## 📅 BOOKING SYSTEM PAGES (2)

### 1. Booking Page
**Path:** `/booking.html`  
**Features:**
- Multi-step booking wizard
  1. Select service(s)
  2. Choose location
  3. Select staff member
  4. Pick date & time
  5. Customer information
  6. Confirmation
- Service search & filter
- Staff profiles with photos
- Calendar date picker
- Time slot selection
- Form validation
- Booking confirmation email

**Components:**
- `booking/booking-steps.html` - Wizard stepper
- `booking/service-selector.html` - Service selection
- `booking/staff-selector.html` - Staff selection
- `booking/datetime-picker.html` - Date/time picker
- `booking/customer-form.html` - Customer info form
- `booking/booking-confirmation.html` - Summary

**Integration:** Can pre-select service via URL param `?service={id}`

---

### 2. Consent Forms
**Path:** `/consent-forms.html`  
**Features:**
- Medical consent form templates
- Bilingual forms (VI/EN)
- Digital signature capture
- Form validation
- Print functionality
- Save as PDF
- Email consent form

**Form Types:**
1. General Treatment Consent
2. Facial Treatment Consent
3. Body Treatment Consent
4. Permanent Makeup Consent
5. Skincare Product Consent
6. Medical History Form
7. Photo Release Consent

**Components:**
- Form selector dropdown
- Printable form templates
- Signature pad
- Checkbox agreements
- Print preview

**Technical:**
- HTML5 Canvas for signatures
- Print-optimized CSS
- Form data validation
- localStorage for drafts

---

## 🧩 SERVICE DETAIL COMPONENTS (6)

### 1. Service Hero
**Component ID:** `service-hero`  
- Full-width banner
- Service name + category breadcrumb
- Key benefits (3-4 items)
- Dual CTA (Book now + Learn more)

---

### 2. Service Description
**Component ID:** `service-description`  
- Overview paragraph
- Treatment process steps (numbered list)
- Expected results
- Duration & frequency

---

### 3. Technology Showcase
**Component ID:** `tech-deep-dive`  
- Device/technology images
- Technical specifications
- FDA/Health Canada approval badges
- Scientific backing

---

### 4. Pricing & Packages
**Component ID:** `membership`  
- Tiered pricing cards (3 tiers)
- Package comparison table
- Add-ons & upgrades
- Payment options

---

### 5. Before/After Gallery (Service-specific)
**Component ID:** `service-before-after`  
- Service-specific results
- Interactive slider
- Client testimonials
- Results timeline

---

### 6. Related Services
**Component ID:** `related-services`  
- 3-4 complementary services
- Card layout with thumbnail
- Quick view modal
- Cross-sell CTA

---

## 🛠️ UTILITY COMPONENTS (7)

### 1. Button States
**Variants:**
- Primary (spa-accent gradient)
- Secondary (outline)
- Ghost (transparent)
- Disabled
- Loading state

---

### 2. Form Elements
**Types:**
- Text input
- Textarea
- Select dropdown
- Radio buttons
- Checkboxes
- Date picker
- Time picker
- File upload

**Validation:**
- Real-time inline validation
- Error messages (EN/VI)
- Success states

---

### 3. Alert & Message
**Types:**
- Success (green)
- Warning (yellow)
- Error (red)
- Info (blue)

**Positions:**
- Toast (top-right)
- Inline (within form)
- Modal (center overlay)

---

### 4. Consent & GDPR
**Component ID:** `consent-compliance`  
**Features:**
- Cookie consent banner
- Data collection disclosure
- PIPEDA compliance statement
- Digital signature capture
- Timestamp (UTC-5 / UTC-8)

**Services requiring consent:**
- Permanent makeup (all)
- Laser treatments
- Injectable treatments
- Body treatments
- Medical-grade facials

---

### 5. Aftercare Checklist
**Component ID:** `aftercare-checklist`  
**Format:** Interactive checklist with printable PDF

**Sections:**
- Immediate care (24 hours)
- Short-term (1 week)
- Long-term (1 month)
- Products to use/avoid
- Follow-up schedule

---

### 6. Loading States
**Animations:**
- Spinner (global)
- Skeleton screens (content loading)
- Progress bar (multi-step forms)
- Shimmer effect (images)

---

### 7. Tooltip & Popover
**Usage:**
- Icon explanations
- Help text
- Feature previews
- Terminology definitions

---

## 📱 POST TYPES & TAXONOMIES

### Post Type 1: Services
**Slug:** `ivy-service`  
**Taxonomies:**
- `service-category` (Chăm sóc da mặt, Điều trị da, etc.)
- `service-tag` (Anti-aging, Brightening, Acne, etc.)
- `technology` (RF, Laser, Microneedling, etc.)

**Custom Fields:**
- Duration (minutes)
- Price range
- Suitable for (skin types)
- Results timeline
- Frequency recommendation
- Before/After images

---

### Post Type 2: Reviews
**Slug:** `ivy-review`  
**Taxonomies:**
- `review-category` (Service categories)
- `review-source` (Facebook, Google, Manual)

**Custom Fields:**
- Client name (optional pseudonym)
- Rating (1-5 stars)
- Service received
- Treatment date
- Verified status
- Platform URL
- Images/Video

---

### Post Type 3: Blog Posts
**Slug:** `post` (standard)  
**Taxonomies:**
- `category` (News, Promotions, Beauty Knowledge)
- `post_tag` (Skincare, Technology, Tips, etc.)

**Custom Fields:**
- Featured video URL
- Author (staff member)
- Reading time
- Related services

---

### Post Type 4: Videos
**Slug:** `ivy-video`  
**Taxonomies:**
- `video-category` (Shorts, Long-form, Tutorial, Testimonial)
- `video-tag` (Service names, topics)

**Custom Fields:**
- Video URL (YouTube/Vimeo)
- Duration
- View count
- Thumbnail (custom override)
- Transcript (for SEO)

---

### Post Type 5: Team Members
**Slug:** `ivy-team`  
**Taxonomies:**
- `team-role` (Doctor, Aesthetician, Technician, etc.)

**Custom Fields:**
- Full name (EN/VI)
- Title/Credentials
- Photo
- Bio (EN/VI)
- Specializations
- Certifications

---

### Post Type 6: Promotions
**Slug:** `ivy-promotion`  
**Taxonomies:**
- `promotion-type` (Discount, Package, Seasonal)

**Custom Fields:**
- Promotion code
- Discount percentage/amount
- Valid from/to dates
- Applicable services
- Terms & conditions

---

## 🗂️ CONTENT HUBS STRUCTURE

### Video Hub Page
**Path:** `/videos/`  
**Layout:**
- Filter tabs (All, Shorts, Long-form, Tutorial, Testimonial)
- Grid view (4 columns on desktop)
- Video cards with play overlay
- Duration badge
- View count
- Lightbox player on click

---

### Blog Hub Page
**Path:** `/blog/`  
**Layout:**
- Featured post hero
- Category filter
- Grid view (3 columns)
- Pagination (10 posts/page)
- Search functionality
- Related posts sidebar

---

### Review Hub Page
**Path:** `/reviews/`  
**Layout:**
- Statistics cards (average rating, total reviews)
- Platform toggles (Facebook, Google, Website)
- Review cards with rating stars
- Filter by service category
- Load more (infinite scroll)
- "Leave a review" CTA

---

## 🎨 DESIGN INDEX SECTIONS

### 1. Brand & Foundation
- Brand Positioning
- Design Tokens (colors, typography, spacing)

### 2. Experience Layers
- Global Components
- Homepage Modules
- Service Detail
- Technology Deep-dive
- Service Matrix

### 3. Social Proof & Trust
- Core Value Cards
- Certificates Carousel
- FAQ Accordion
- Media Gallery (NEW)
- Membership Tiers

### 4. Content Hubs
- Video Hub
- Blog & Tips
- Contact Section

### 5. Operations & Assurance
- Utility Patterns
- Sitemap Architecture
- Booking Wizard
- Consent & GDPR
- Aftercare Checklist

---

## 📋 IMPLEMENTATION CHECKLIST

### Phase 1: Foundation (Week 1-2)
- [ ] Setup CMS (WordPress/Strapi/Contentful)
- [ ] Install bilingual support (EN/VI)
- [ ] Configure custom post types (5 types)
- [ ] Setup taxonomies (13 total)
- [ ] Implement design tokens in CSS
- [ ] Create global components (6)

### Phase 2: Core Pages (Week 3-4)
- [ ] Homepage with 7 modules
- [ ] About page
- [ ] Service category pages (6)
- [ ] Service detail template
- [ ] Contact page
- [ ] Legal pages (3)

### Phase 3: Content Hubs (Week 5-6)
- [ ] Blog listing + single template
- [ ] Video hub + player integration
- [ ] Review aggregation system (Facebook/Google API)
- [ ] Media gallery with before/after slider
- [ ] Team member profiles

### Phase 4: Interactions (Week 7-8)
- [ ] Booking wizard (5 steps)
- [ ] Consent form with digital signature
- [ ] Aftercare checklist generator
- [ ] Search functionality
- [ ] Dark mode toggle
- [ ] Mobile navigation

### Phase 5: Integrations (Week 9-10)
- [ ] Facebook Graph API v18.0 (reviews)
- [ ] Google Business Profile API (reviews)
- [ ] Google Maps embed
- [ ] Email marketing (Mailchimp/SendGrid)
- [ ] CRM integration (optional)
- [ ] Analytics (Google Analytics 4)

### Phase 6: Testing & Launch (Week 11-12)
- [ ] Cross-browser testing
- [ ] Mobile responsiveness
- [ ] Accessibility audit (WCAG 2.1 AA)
- [ ] Performance optimization (PageSpeed >90)
- [ ] SEO metadata (all pages)
- [ ] Staging review
- [ ] Production deployment

---

## 🔗 URL STRUCTURE SUMMARY

```
/                                    → Homepage
/about/                             → About IVY
/services/                          → Service hub
  /services/{category}/            → Category page (6)
    /services/{category}/{slug}/   → Service detail (28)
/reviews/                           → Review hub
  /reviews/{category}/              → Filtered reviews (5)
  /reviews/before-after/            → Before/After gallery
/blog/                              → Blog hub
  /blog/{category}/                 → Blog category (3)
  /blog/{slug}/                     → Single post
/videos/                            → Video hub
  /videos/{category}/               → Video category (2)
/contact/                           → Contact & booking
/privacy-policy/                    → Privacy policy
/terms-of-service/                  → Terms
/customer-care/                     → Support
/sitemap/                           → XML sitemap
```

---

## 📊 METADATA REQUIREMENTS

### SEO Meta (All Pages)
- Title (EN/VI) - max 60 characters
- Description (EN/VI) - max 160 characters
- Open Graph image (1200×630px)
- Schema.org markup (LocalBusiness, MedicalBusiness)
- Canonical URL
- Language alternates (hreflang)

### Service Pages Additional
- Service schema (MedicalProcedure)
- Price range
- Duration
- Aggregated rating
- Before/After images

### Blog Posts Additional
- Article schema
- Author information
- Publish/Modified dates
- Reading time
- Featured image

---

## 🌍 MULTILINGUAL STRUCTURE

### Language Implementation
- **Primary:** Vietnamese (VI)
- **Secondary:** English (EN)

### URL Strategy
```
ivyspa.ca/                    → VI (default)
ivyspa.ca/en/                 → EN
ivyspa.ca/services/           → VI
ivyspa.ca/en/services/        → EN
```

### Content Translation
- All 28 service pages: Full translation
- Blog posts: EN/VI based on target audience
- UI elements: 100% translated
- Forms: Bilingual labels
- Validation messages: Both languages

---

## 📈 ANALYTICS & TRACKING

### Key Events to Track
1. `page_view` - All pages
2. `booking_start` - Wizard opened
3. `booking_step_completed` - Each step
4. `booking_submitted` - Final submission
5. `service_viewed` - Service detail page
6. `video_played` - Video engagement
7. `review_viewed` - Review interaction
8. `contact_form_submitted` - Contact form
9. `phone_clicked` - Click-to-call
10. `social_link_clicked` - Social media

### Conversion Goals
- Primary: Booking submissions
- Secondary: Contact form submissions
- Tertiary: Phone calls, Social engagement

---

## 🔐 COMPLIANCE & LEGAL

### Required Pages
- Privacy Policy (PIPEDA compliant)
- Terms of Service
- Cookie Policy
- Consent Forms (per service)
- GDPR/PIPEDA disclosure

### Data Collection
- Cookie consent banner (non-intrusive)
- Clear opt-in checkboxes
- Data retention policy (7 years for medical records)
- Right to erasure process
- Data export functionality

---

## 💡 NOTES FOR DEVELOPMENT TEAM

### Priority Components (Build First)
1. Global header + navigation
2. Booking wizard (critical for conversion)
3. Service detail template (28 pages)
4. Homepage hero + core modules
5. Review aggregation system

### API Integrations Required
- Facebook Graph API v18.0 (OAuth 2.0)
- Google Business Profile API (API key)
- Google Maps JavaScript API
- Email service (SendGrid/Mailchimp)
- SMS service (Twilio - optional)

### Performance Targets
- First Contentful Paint: < 1.5s
- Largest Contentful Paint: < 2.5s
- Time to Interactive: < 3.5s
- Cumulative Layout Shift: < 0.1
- PageSpeed Score: > 90 (mobile & desktop)

### Image Optimization
- WebP format with fallback
- Responsive srcset (3 breakpoints)
- Lazy loading (below fold)
- CDN delivery (Cloudflare/AWS)
- Before/After images: max 1200px width

### Dark Mode Strategy
- Respect system preference: `prefers-color-scheme`
- Manual toggle with localStorage persistence
- All components support dark mode
- Contrast ratio: ≥7:1 (WCAG AAA)

---

**Document Version:** 1.0  
**Last Updated:** October 29, 2025  
**Maintained By:** IVY SPA Development Team

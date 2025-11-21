# WEBSITE COMPLETION - QUICK CHECKLIST
**Target:** 85% → 95% Production-Ready  
**Timeline:** 3 weeks  
**Focus:** Critical features before Next.js migration

---

## 🎯 WEEK 1: CRITICAL FEATURES (Days 1-3)

### ✅ Day 1-2: Aftercare System
- [ ] **Data:** Add `aftercare` object to 10 services in `services.json`
  - Facial treatments (5 services)
  - PMU treatments (3 services)
  - Laser treatments (2 services)
  
- [ ] **Component:** `components/services/detail-aftercare.html`
  ```
  Structure: Timeline cards (24h → 2-7 days → 2-4 weeks)
  Sections: Dos/Donts | General Tips | Warning Signs | Follow-up CTA
  ```

- [ ] **JS:** `assets/js/aftercare-renderer.js`
  - Load from services.json
  - Render timeline dynamically
  - i18n support

- [ ] **Integration:** 
  - Add tab to `service-detail.html` tab navigation
  - Add to component loader
  - Test on 3 different services

- [ ] **Styling:**
  - Light mode styling
  - Dark mode support
  - Mobile responsive

**Deliverable:** Service detail pages show aftercare instructions ✅

---

### ✅ Day 3: Team Page

- [ ] **Page:** `team.html`
  ```html
  Hero → Filter Tabs → Team Grid (Dynamic) → Team Values
  ```

- [ ] **Components:**
  - [ ] `components/about/team-hero.html` (Stats: 16 experts, 3 locations)
  - [ ] `components/about/team-grid-dynamic.html` (Loads from staff.json)
  - [ ] `components/about/team-member-modal.html` (Full profile modal)

- [ ] **JS:**
  - [ ] `assets/js/team-grid.js`
    - Load staff.json
    - Filter by role/location
    - Sort: featured first
  - [ ] `assets/js/team-member-modal.js`
    - Open modal with member details
    - Show specialties, certifications, locations
    - Booking CTA

- [ ] **Navigation:**
  - [ ] Add "Đội Ngũ" to About megamenu in `menu-structure.json`
  - [ ] Update breadcrumb for team.html

- [ ] **Testing:**
  - [ ] All 16 team members render
  - [ ] Modal opens for each member
  - [ ] Dark mode works
  - [ ] Mobile responsive

**Deliverable:** Team page with 16 members + modal details ✅

---

## 🎨 WEEK 2: ENHANCED FEATURES (Days 4-10)

### Day 4: Dark Mode - About & Contact (12 components)

**About Components:**
- [ ] `about-intro.html` - Add `[data-theme="dark"]` CSS
- [ ] `brand-story.html` - Dark backgrounds + text colors
- [ ] `expert-team.html` - Card styling
- [ ] `facilities.html` - Tab styling
- [ ] `awards-showcase-simple.html` - Grid cards
- [ ] `contact-section.html` - Form inputs
- [ ] `hotline-cta.html` - Gradient banner
- [ ] `promo-announcement.html` - Badge styling

**Contact Components:**
- [ ] `contact-hero.html` - Hero section
- [ ] `contact-form.html` - Input fields + validation states
- [ ] `contact-info-cards.html` - Info cards
- [ ] `contact-map.html` - Map embed styling

**Test:** View about.html and contact.html in dark mode

---

### Day 5: Dark Mode - Blog & FAQ (9 components)

**Blog Components:**
- [ ] `blog-hero.html`
- [ ] `blog-grid.html` - Article cards
- [ ] `blog-popular.html` - Sidebar posts
- [ ] `blog-categories.html` - Category tags
- [ ] `article-content.html` - Content typography
- [ ] `related-posts.html` - Related cards

**FAQ Components:**
- [ ] `faq-hero.html`
- [ ] `faq-items.html` - Accordion styling
- [ ] `faq-search.html` - Search input

**Test:** View blog.html, blog-detail.html, faq.html in dark mode

---

### Day 6: Dark Mode - Locations, Pricing, Promotions (12 components)

**Locations:**
- [ ] `locations-hero.html`
- [ ] `locations-grid.html`
- [ ] `location-hours.html`
- [ ] `facilities-gallery.html`
- [ ] `directions-section.html`

**Pricing:**
- [ ] `pricing-hero.html` (list & table already done)

**Promotions:**
- [ ] `promotions-hero.html`
- [ ] `promotions-grid.html`
- [ ] `promotion-card.html`
- [ ] `promotions-newsletter.html`

**Test:** All pages render correctly in dark mode

---

### Day 7: Dark Mode - Reviews & Videos + Final Testing (9 components)

**Reviews:**
- [ ] `reviews-hero.html`
- [ ] `reviews-grid.html`
- [ ] `reviews-stats.html`
- [ ] `review-detail-modal.html`
- [ ] `reviews-write-cta.html`

**Videos:**
- [ ] `videos-hero.html`
- [ ] `videos-grid.html`
- [ ] `video-categories.html`
- [ ] `video-player-modal.html`

**Full Site Testing:**
- [ ] Test ALL 20 pages in dark mode
- [ ] Check contrast ratios (WCAG AA)
- [ ] Fix any text visibility issues
- [ ] Test on mobile devices

**Deliverable:** 100% dark mode coverage ✅

---

### Day 8-9: Blog Dynamic System - Data & Scripts

**Day 8: Blog Data**
- [ ] Create `assets/data/blog.json`
  ```json
  {
    "posts": [...],  // 10 posts minimum
    "categories": [...]
  }
  ```

- [ ] Write 10 blog posts:
  - [ ] HydraFacial guide
  - [ ] Laser Pico treatment
  - [ ] Acne treatment tips
  - [ ] Eyelash care guide
  - [ ] Eyebrow trends
  - [ ] Summer skincare
  - [ ] PMU aftercare
  - [ ] Anti-aging routines
  - [ ] Melasma treatment
  - [ ] Body treatment benefits

- [ ] Each post needs:
  - Title (vi/en)
  - Excerpt (vi/en)
  - Full content (HTML)
  - Featured image
  - Category, tags
  - Author info
  - SEO metadata

**Day 9: Blog Scripts**
- [ ] Create `assets/js/blog-detail-loader.js`
  - Read `?id=` from URL
  - Load post from blog.json
  - Render hero + content
  - Update breadcrumb
  - Load related posts

- [ ] Create `assets/js/blog-grid.js`
  - Support filters: `?category=`, `?tag=`, `?search=`
  - Render blog cards
  - Pagination (if >12 posts)

- [ ] Update `blog-detail.html`:
  - Add script loader
  - Remove static content
  - Add error state

- [ ] Update `blog.html`:
  - Add grid script
  - Add filter UI
  - Dynamic category counts

---

### Day 10: Blog Integration & Testing

- [ ] **Update all blog links site-wide:**
  - [ ] `components/blog/blog-grid.html` - Update hardcoded links
  - [ ] `components/blog/blog-popular.html` - Fix URLs
  - [ ] `components/blog/related-posts.html` - Dynamic IDs
  - [ ] `components/homepage/blog-preview.html` - Latest posts

- [ ] **SEO Enhancement:**
  - [ ] Dynamic `<title>` tags
  - [ ] Dynamic meta descriptions
  - [ ] Open Graph tags
  - [ ] Schema.org Article markup

- [ ] **Testing:**
  - [ ] All 10 posts load correctly
  - [ ] Category filtering works
  - [ ] Tag filtering works
  - [ ] Search works
  - [ ] Related posts show
  - [ ] Breadcrumb updates
  - [ ] Mobile responsive

**Deliverable:** Blog system fully dynamic with URL params ✅

---

## 📚 WEEK 3: DOCUMENTATION (Days 11-12)

### Day 11: Update Core Documentation

- [ ] **PROJECT-STATUS-2025-11.md**
  - Update completion: 85% → 95%
  - Add new features section
  - Update component count: 124 → 140+
  - Update page count: 18 → 20
  - Add aftercare system details
  - Add team page details

- [ ] **COMPONENTS-INVENTORY.md**
  - Add aftercare components
  - Add team components
  - Update dark mode status: 60% → 100%
  - Mark all components reviewed

- [ ] **CHANGELOG.md**
  - Create v1.6.0 entry
  - List all new features
  - Document breaking changes (if any)
  - Add migration notes

---

### Day 12: README & Migration Guide

- [ ] **README.md**
  - Update feature list
  - Add team page to navigation
  - Update screenshots (if available)
  - Update quick start guide

- [ ] **Create NEXTJS-MIGRATION-CHECKLIST.md**
  - Data export guide
  - Component conversion patterns
  - API endpoint mapping
  - Asset migration plan

- [ ] **Final Review:**
  - [ ] All docs consistent
  - [ ] No broken links
  - [ ] Dates updated
  - [ ] Version numbers correct

**Deliverable:** Complete documentation for 95% milestone ✅

---

## 🎯 MILESTONE CHECKPOINTS

### After Day 3 (Week 1 Complete)
- ✅ Aftercare system working on 10 services
- ✅ Team page with 16 members live
- ✅ Both features tested on mobile + desktop
- 🎯 **Completion: 87%**

### After Day 10 (Week 2 Complete)
- ✅ 100% dark mode coverage
- ✅ Blog system fully dynamic
- ✅ All features responsive
- 🎯 **Completion: 93%**

### After Day 12 (Week 3 Complete)
- ✅ All documentation updated
- ✅ Migration guide ready
- ✅ Website production-ready
- 🎯 **Completion: 95%**

---

## 📊 COMPLETION TRACKER

**Overall Progress:** [ ] 0% → Target 95%

### Phase 1: Critical (Days 1-3)
- [ ] Aftercare System (0%)
- [ ] Team Page (0%)

### Phase 2: Enhanced (Days 4-10)
- [ ] Dark Mode - About/Contact (0%)
- [ ] Dark Mode - Blog/FAQ (0%)
- [ ] Dark Mode - Locations/Pricing/Promotions (0%)
- [ ] Dark Mode - Reviews/Videos (0%)
- [ ] Blog Data JSON (0%)
- [ ] Blog Dynamic Scripts (0%)
- [ ] Blog Integration (0%)

### Phase 3: Documentation (Days 11-12)
- [ ] Core Docs Update (0%)
- [ ] Migration Guide (0%)

---

## 🚫 OUT OF SCOPE (Will do in Next.js)

- ❌ eCommerce module (products, cart, checkout)
- ❌ Payment gateway integration
- ❌ Backend API
- ❌ User authentication
- ❌ Customer dashboard
- ❌ Advanced analytics

**Reason:** These require backend infrastructure - better to build properly in Next.js with Stripe/WooCommerce integration.

---

**Last Updated:** November 17, 2025  
**Next Review:** After Phase 1 completion

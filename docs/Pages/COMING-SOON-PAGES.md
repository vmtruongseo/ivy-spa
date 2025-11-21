# 🚧 COMING SOON PAGES - Completion Plan

## 📊 Overview

**Total Pages:** 29 placeholder pages  
**Status:** "Đang Phát Triển" (Under Construction)  
**Priority:** HIGH - Complete before Quick View feature

---

## 📋 Pages List (29 files)

### 1. Facial & Skin Treatment (11 pages)

**Vietnamese Pages (5):**
- [ ] `tam-trang.html` - Tắm Trắng
- [ ] `giam-mo.html` - Giảm Mỡ
- [ ] `cham-soc-lao-hoa.html` - Chăm Sóc Lão Hóa
- [ ] `cham-soc-mun.html` - Chăm Sóc Mụn
- [ ] `cham-soc-toan-than.html` - Chăm Sóc Toàn Thân

**English Pages (3):**
- [ ] `laser-pico.html` - Laser Pico Treatment
- [ ] `ipl-sac-to.html` - IPL Sắc Tố
- [ ] `oxy-led.html` - Oxy LED Treatment

**Category Pages (3):**
- [ ] `facial-care.html` - Duplicate of facial.html (consider redirect)
- [ ] `skin-treatment.html` - Duplicate of medical-treatment.html (consider redirect)
- [ ] `body-care.html` - Duplicate of body-treatment.html (consider redirect)

### 2. Massage & Spa (3 pages)
- [ ] `massage-mat.html` - Massage Mặt
- [ ] `massage-body.html` - Massage Body
- [ ] `massage-thai.html` - Massage Thái

### 3. PMU - Phun Xăm (9 pages)
- [ ] `phun-may-6d.html` - Phun Mày 6D
- [ ] `phun-may-nano.html` - Phun Mày Nano
- [ ] `phun-may-ombre.html` - Phun Mày Ombre (already completed - ✅ remove from list)
- [ ] `phun-mi-digital.html` - Phun Mi Digital
- [ ] `phun-moi-collagen.html` - Phun Môi Collagen
- [ ] `xoa-xam-cu.html` - Xóa Xăm Cũ

### 4. Lash Extensions (3 pages)
- [ ] `lash-extensions.html` - Category page (consider redirect to lashes.html)
- [ ] `nhuom-mi.html` - Nhuộm Mi
- [ ] `duong-mi.html` - Dưỡng Mi

### 5. Waxing & Hair Removal (1 page)
- [ ] `triet-long.html` - Triệt Lông (general)

---

## 🎯 Implementation Strategy

### Option A: Full Service Detail Pages (Recommended)
Create complete service detail pages with all components:
- detail-hero.html
- detail-overview.html
- detail-benefits.html
- detail-faq.html
- detail-pricing.html
- detail-technology.html (optional)
- detail-reviews.html
- detail-before-after.html
- related-services.html

**Pros:**
- ✅ Full SEO value
- ✅ Better user experience
- ✅ Consistent with existing pages
- ✅ Support booking & conversion

**Cons:**
- ⏱️ Time-consuming (need content for each service)
- 📝 Requires copywriting
- 🖼️ Need service images

### Option B: Redirect to Category Pages
For duplicate category pages, create 301 redirects:
- `facial-care.html` → `facial.html`
- `skin-treatment.html` → `medical-treatment.html`
- `body-care.html` → `body-treatment.html`
- `lash-extensions.html` → `lashes.html`

**Pros:**
- ✅ Quick to implement
- ✅ Consolidate traffic
- ✅ Avoid duplicate content

**Cons:**
- ❌ Less specific landing pages

### Option C: Simple Service Pages (Quick Solution)
Create simplified pages with basic info:
- Hero with name, price, image
- Short description (100-200 words)
- "Liên hệ tư vấn" CTA
- Link to category page

**Pros:**
- ✅ Quick to implement (1-2 hours per page)
- ✅ Better than "Coming Soon"
- ✅ Can expand later

**Cons:**
- ⚠️ Less detailed than full pages
- ⚠️ Limited SEO value

---

## 📝 Content Requirements

### For Each Service Page, Need:

1. **Basic Info:**
   - Service name (VI + EN)
   - Category ID
   - Price (single or range)
   - Duration
   - Short description (100 words)

2. **Media:**
   - Hero image (1920x1080)
   - Service image (800x600)
   - Optional: Before/After photos

3. **Details (for full pages):**
   - Full description (500-800 words)
   - 4-6 benefits
   - 3-5 FAQ questions
   - Technology used (optional)
   - Package options (if any)

4. **SEO:**
   - Meta title
   - Meta description
   - Keywords
   - Alt text for images

---

## ✅ Step-by-Step Plan

### Phase 1: Categorize & Prioritize (1 hour)
- [ ] Group pages by implementation type:
  - ✅ Redirects (4 pages)
  - 📝 Full pages (20 pages)
  - 🔄 Review existing (5 pages - may already exist)

### Phase 2: Handle Redirects (2 hours)
- [ ] Create redirect logic in `.htaccess` or JavaScript
- [ ] Test redirects work correctly
- [ ] Update sitemap

**Example redirect (.htaccess):**
```apache
Redirect 301 /services/facial-care.html /services/facial.html
Redirect 301 /services/skin-treatment.html /services/medical-treatment.html
Redirect 301 /services/body-care.html /services/body-treatment.html
Redirect 301 /services/lash-extensions.html /services/lashes.html
```

### Phase 3: Add Services to JSON (4 hours)
- [ ] Update `assets/data/services.json` with 25 new services
- [ ] Add to appropriate categories
- [ ] Set proper pricing, duration, descriptions
- [ ] Verify JSON structure

**Example service object:**
```json
{
  "id": "tam-trang",
  "categoryId": "body-treatment",
  "name": {
    "vi": "Tắm Trắng Toàn Thân",
    "en": "Full Body Whitening"
  },
  "description": {
    "vi": "Liệu trình tắm trắng chuyên sâu...",
    "en": "Deep body whitening treatment..."
  },
  "price": 250,
  "duration": 90,
  "image": "/assets/images/services/tam-trang.jpg",
  "highlights": [
    {"vi": "Da trắng sáng tức thì", "en": "Instant skin brightening"},
    {"vi": "Công thức dưỡng ẩm cao", "en": "High moisturizing formula"}
  ],
  "benefits": [...],
  "faq": [...]
}
```

### Phase 4: Create/Update HTML Pages (8 hours)
- [ ] Use `_service-detail-template.html` as base
- [ ] Copy template for each new service
- [ ] Update `data-service-id` attribute
- [ ] Verify components load correctly
- [ ] Test on localhost

**Batch creation script (PowerShell):**
```powershell
# Create service pages from template
$services = @(
    "tam-trang",
    "giam-mo",
    "laser-pico",
    "massage-mat",
    # ... add all 25 services
)

foreach ($serviceId in $services) {
    $template = Get-Content "services\_service-detail-template.html" -Raw
    $updated = $template -replace 'data-service-id="template"', "data-service-id=""$serviceId"""
    Set-Content "services\$serviceId.html" $updated -Encoding UTF8
    Write-Host "✅ Created: $serviceId.html"
}
```

### Phase 5: Collect/Create Images (6 hours)
- [ ] Source service images (Unsplash, stock photos, or real)
- [ ] Resize to 1920x1080 (hero) + 800x600 (thumbnail)
- [ ] Optimize images (compress, WebP format)
- [ ] Upload to `/assets/images/services/`
- [ ] Update image paths in JSON

**Image naming convention:**
```
/assets/images/services/
  ├── tam-trang.jpg
  ├── tam-trang-hero.jpg
  ├── giam-mo.jpg
  ├── giam-mo-hero.jpg
  └── ...
```

### Phase 6: Write Content (12 hours - can be done incrementally)
- [ ] Write descriptions (500-800 words each)
- [ ] Create benefits lists (4-6 per service)
- [ ] Write FAQ (3-5 questions per service)
- [ ] Translate to English
- [ ] Proofread and edit

**Content template:**
```markdown
## [Service Name]

**Description:** (500-800 words)
- What is it?
- Who is it for?
- What problems does it solve?
- What makes IVY's version special?

**Benefits:** (4-6 points)
1. Benefit 1 with brief explanation
2. Benefit 2 with brief explanation
3. ...

**FAQ:** (3-5 questions)
Q: Common question?
A: Detailed answer...

**Technology:** (optional)
Equipment/products used, how it works...
```

### Phase 7: Testing (4 hours)
- [ ] Test all 25 new pages load correctly
- [ ] Verify component data loads from JSON
- [ ] Test booking flow from each page
- [ ] Test language switching (VI/EN)
- [ ] Test dark mode
- [ ] Mobile responsiveness
- [ ] Cross-browser (Chrome, Firefox, Safari, Edge)

### Phase 8: SEO & Sitemap (2 hours)
- [ ] Add meta tags to each page
- [ ] Generate sitemap.xml entries
- [ ] Add structured data (JSON-LD)
- [ ] Submit to Google Search Console

---

## 📊 Progress Tracking

| Phase | Tasks | Estimated Time | Status |
|-------|-------|----------------|--------|
| Phase 1 | Categorize & Prioritize | 1 hour | ⏳ Pending |
| Phase 2 | Handle Redirects | 2 hours | ⏳ Pending |
| Phase 3 | Add to JSON | 4 hours | ⏳ Pending |
| Phase 4 | Create HTML Pages | 8 hours | ⏳ Pending |
| Phase 5 | Collect Images | 6 hours | ⏳ Pending |
| Phase 6 | Write Content | 12 hours | ⏳ Pending |
| Phase 7 | Testing | 4 hours | ⏳ Pending |
| Phase 8 | SEO & Sitemap | 2 hours | ⏳ Pending |
| **TOTAL** | **8 Phases** | **39 hours** | **0%** |

---

## 🎯 Priority Order

### High Priority (Complete First)
1. **Redirects** - Quick wins (2 hours)
2. **Popular Services** - High demand (10 hours)
   - Tắm Trắng (tam-trang)
   - Giảm Mỡ (giam-mo)
   - Massage Thái (massage-thai)
   - Laser Pico (laser-pico)
   - Phun Mày 6D (phun-may-6d)

### Medium Priority
3. **PMU Pages** - Complete PMU category (8 hours)
4. **Massage Pages** - Complete Massage category (6 hours)
5. **Lash Pages** - Complete Lashes category (4 hours)

### Lower Priority
6. **Duplicate Vietnamese Pages** - Can use simplified approach (5 hours)
7. **Specialized Treatments** - Less common services (4 hours)

---

## 🔧 Automation Opportunities

### PowerShell Scripts to Create:

1. **`create-service-pages.ps1`** - Batch create HTML from template
2. **`update-service-json.ps1`** - Add services to JSON in bulk
3. **`generate-sitemap.ps1`** - Auto-generate sitemap entries
4. **`verify-pages.ps1`** - Check all pages load without errors

---

## ✅ Success Criteria

**Page is considered "Complete" when:**
- ✅ HTML file exists and uses component system
- ✅ Service data exists in `services.json`
- ✅ Service image exists (at minimum)
- ✅ Page loads without errors
- ✅ All components render correctly
- ✅ Booking flow works
- ✅ Language switching works
- ✅ Meta tags present
- ✅ Mobile responsive
- ✅ Dark mode works

---

## 📈 Milestones

- [ ] **Milestone 1:** All redirects implemented (4 pages) - 2 hours
- [ ] **Milestone 2:** Top 5 priority pages complete - 10 hours
- [ ] **Milestone 3:** All PMU pages complete (6 pages) - 18 hours
- [ ] **Milestone 4:** All Massage + Lash pages complete (6 pages) - 24 hours
- [ ] **Milestone 5:** All 29 pages complete - 39 hours

---

## 🚀 Next Actions

**Immediate (Today):**
1. Run categorization script to identify which pages truly need creation
2. Implement 4 redirect pages (2 hours)
3. Start Phase 3: Add top 5 services to JSON

**This Week:**
1. Complete Milestone 1 & 2 (12 hours total)
2. Collect images for top 5 services
3. Write content for top 5 services

**This Month:**
1. Complete all 29 pages (39 hours)
2. Full testing across all pages
3. Update documentation

---

**Last Updated:** January 2025  
**Status:** 📋 Planning - Ready to Execute  
**Priority:** 🔴 HIGH - Blocker for Quick View feature

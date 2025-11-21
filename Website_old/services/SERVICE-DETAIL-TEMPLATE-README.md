# 📄 SERVICE DETAIL TEMPLATE - USAGE GUIDE

## Overview

`_service-detail-template.html` là template chuẩn để tạo các trang chi tiết dịch vụ (service detail pages) cho IVY Beauty & Spa website.

**File location:** `/services/_service-detail-template.html`

---

## 🎯 When to Use

Sử dụng template này để tạo trang chi tiết cho:
- ✅ Individual services (HydraFacial, Laser Pico, Phun Mày 6D, etc.)
- ✅ Specific treatments within a category
- ✅ Services with detailed descriptions, pricing, process steps

**DO NOT use for:**
- ❌ Category pages (use category-template instead - facial.html, pmu.html, etc.)
- ❌ Main services page
- ❌ Service listing/archive pages

---

## 📋 Template Components

### Required Components (11):
1. **serviceHero** - Hero section with service image, name, pricing
2. **serviceOverview** - Short description and key information
3. **serviceBenefits** - Benefits/advantages of the service
4. **serviceProcess** - Step-by-step process timeline
5. **beforeAfter** - Before & After photo gallery
6. **serviceFaq** - Frequently asked questions specific to service
7. **servicePricing** - Detailed pricing packages
8. **serviceReviews** - Customer reviews for this service
9. **relatedServices** - Related/similar services suggestion
10. **bookingCta** - Call-to-action for booking
11. **serviceTechnology** - Technology/equipment used (optional for advanced treatments)

### Global Components (6):
- globalHeader
- globalSearchPanel
- prefooterCta
- footer
- quickContactDock
- bookingModal

---

## 🔧 How to Use Template

### Step 1: Copy Template

```bash
# Copy template to create new service page
cp services/_service-detail-template.html services/[service-slug].html

# Example:
cp services/_service-detail-template.html services/hydrafacial.html
```

### Step 2: Replace Placeholders

Search and replace ALL placeholders (marked with `[PLACEHOLDER]`):

#### Meta Tags (Lines 5-6):
```html
<!-- BEFORE -->
<meta name="description" content="[SERVICE_NAME] - [SHORT_DESCRIPTION] tại IVY Beauty & Spa">
<title>[SERVICE_NAME] | IVY Beauty & Spa</title>

<!-- AFTER (Example: HydraFacial) -->
<meta name="description" content="HydraFacial - Công nghệ làm sạch sâu, cấp ẩm và tái tạo da tại IVY Beauty & Spa">
<title>HydraFacial | IVY Beauty & Spa</title>
```

#### Breadcrumb (Lines 78-90):
```html
<!-- Replace: -->
<a href="[CATEGORY_SLUG].html" class="breadcrumb-link">[CATEGORY_NAME]</a>
<span class="breadcrumb-current">[SERVICE_NAME]</span>

<!-- With actual values: -->
<a href="facial.html" class="breadcrumb-link">Chăm Sóc Da Mặt</a>
<span class="breadcrumb-current">HydraFacial</span>
```

#### Service Data Object (Lines 143-180):

**Required Fields:**
```javascript
window.serviceData = {
    // IDs and slugs
    id: 'hydrafacial',              // Unique service ID (lowercase, no spaces)
    slug: 'hydrafacial',             // URL-friendly slug
    name: 'HydraFacial',             // Service name (English)
    nameVi: 'Điều Trị HydraFacial',  // Service name (Vietnamese)
    
    // Category
    category: 'facial',              // Category ID from services.json
    categoryName: 'Chăm Sóc Da Mặt', // Category display name
    categorySlug: 'facial',          // Category slug for breadcrumb
    
    // Pricing
    price: {
        from: 1500000,                   // Starting price in VND
        to: 2500000,                     // Max price (if range)
        display: 'Từ 1.500.000đ'        // Display format
    },
    
    // Service details
    duration: '60-90 phút',          // Treatment duration
    sessions: '1 buổi',              // Number of sessions
    warranty: '6 tháng',             // Warranty/guarantee period
    
    // Content
    shortDescription: 'Công nghệ làm sạch sâu, cấp ẩm và tái tạo da...',
    longDescription: 'HydraFacial là liệu trình chăm sóc da tiên tiến...',
    
    // Images
    heroImage: '../assets/images/services/hydrafacial-hero.jpg',
    galleryImages: [
        '../assets/images/services/hydrafacial-1.jpg',
        '../assets/images/services/hydrafacial-2.jpg',
        '../assets/images/services/hydrafacial-3.jpg'
    ],
    
    // SEO
    metaTitle: 'HydraFacial - Làm Sạch Sâu & Cấp Ẩm | IVY Beauty & Spa',
    metaDescription: 'Công nghệ HydraFacial làm sạch sâu, loại bỏ tế bào chết...',
    keywords: ['hydrafacial', 'làm sạch da', 'cấp ẩm', 'tái tạo da']
};
```

### Step 3: Verify Components

Ensure all component paths are correct (relative to `/services/` folder):

```javascript
const components = [
    { id: 'serviceHero', path: '../components/services/detail-hero.html', data: { serviceId: window.serviceData.id } },
    // ... other components
];
```

### Step 4: Update Scripts

Check that all required scripts are loaded:

```javascript
const scripts = [
    '../assets/js/i18n.js',
    '../assets/js/global-header.js',
    '../assets/js/global-search.js',
    '../assets/js/service-detail.js',  // Service detail specific JS
    '../assets/js/quick-contact-dock.js',
    '../assets/js/booking-modal.js'
];
```

---

## 📝 Complete Example: HydraFacial

```html
<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="description" content="HydraFacial - Công nghệ làm sạch sâu, cấp ẩm và tái tạo da tại IVY Beauty & Spa">
    <title>HydraFacial | IVY Beauty & Spa</title>
    <!-- ... fonts and styles ... -->
</head>
<body>
    <!-- ... global components ... -->
    
    <main id="main-content">
        <!-- Breadcrumb -->
        <nav class="breadcrumb">
            <div class="container mx-auto px-6">
                <ul class="breadcrumb-list">
                    <li class="breadcrumb-item">
                        <a href="../home.html" class="breadcrumb-link">
                            <span class="material-icons">home</span>
                        </a>
                    </li>
                    <li class="breadcrumb-item">
                        <span class="breadcrumb-separator material-icons">chevron_right</span>
                    </li>
                    <li class="breadcrumb-item">
                        <a href="../services.html" class="breadcrumb-link">Dịch Vụ</a>
                    </li>
                    <li class="breadcrumb-item">
                        <span class="breadcrumb-separator material-icons">chevron_right</span>
                    </li>
                    <li class="breadcrumb-item">
                        <a href="facial.html" class="breadcrumb-link">Chăm Sóc Da Mặt</a>
                    </li>
                    <li class="breadcrumb-item">
                        <span class="breadcrumb-separator material-icons">chevron_right</span>
                    </li>
                    <li class="breadcrumb-item">
                        <span class="breadcrumb-current">HydraFacial</span>
                    </li>
                </ul>
            </div>
        </nav>

        <!-- Components -->
        <div id="serviceHero"></div>
        <div id="serviceOverview"></div>
        <!-- ... other components ... -->
    </main>

    <script>
        window.serviceData = {
            id: 'hydrafacial',
            slug: 'hydrafacial',
            name: 'HydraFacial',
            nameVi: 'Điều Trị HydraFacial',
            category: 'facial',
            categoryName: 'Chăm Sóc Da Mặt',
            categorySlug: 'facial',
            price: {
                from: 1500000,
                to: 2500000,
                display: 'Từ 1.500.000đ'
            },
            duration: '60-90 phút',
            sessions: '1 buổi',
            warranty: '6 tháng',
            shortDescription: 'Công nghệ làm sạch sâu, cấp ẩm và tái tạo da...',
            longDescription: 'HydraFacial là liệu trình chăm sóc da tiên tiến sử dụng công nghệ vortex độc quyền...',
            heroImage: '../assets/images/services/hydrafacial-hero.jpg',
            galleryImages: [
                '../assets/images/services/hydrafacial-1.jpg',
                '../assets/images/services/hydrafacial-2.jpg',
                '../assets/images/services/hydrafacial-3.jpg'
            ],
            metaTitle: 'HydraFacial - Làm Sạch Sâu & Cấp Ẩm | IVY Beauty & Spa',
            metaDescription: 'Công nghệ HydraFacial làm sạch sâu, loại bỏ tế bào chết, cấp ẩm và tái tạo da. Hiệu quả ngay sau 1 buổi.',
            keywords: ['hydrafacial', 'làm sạch da', 'cấp ẩm', 'tái tạo da']
        };
        
        // ... component loader script ...
    </script>
</body>
</html>
```

---

## 🔍 Placeholder Checklist

Before publishing, ensure ALL placeholders are replaced:

- [ ] `[SERVICE_NAME]` in meta description (line 5)
- [ ] `[SHORT_DESCRIPTION]` in meta description (line 5)
- [ ] `[SERVICE_NAME]` in title tag (line 6)
- [ ] `[CATEGORY_SLUG]` in breadcrumb link (line 82)
- [ ] `[CATEGORY_NAME]` in breadcrumb link (line 82)
- [ ] `[SERVICE_NAME]` in breadcrumb current (line 88)
- [ ] `[SERVICE_ID]` in serviceData object (line 146)
- [ ] `[SERVICE_SLUG]` in serviceData object (line 147)
- [ ] `[SERVICE_NAME]` in serviceData object (line 148)
- [ ] `[SERVICE_NAME_VI]` in serviceData object (line 149)
- [ ] `[CATEGORY_ID]` in serviceData object (line 150)
- [ ] `[CATEGORY_NAME]` in serviceData object (line 151)
- [ ] `[CATEGORY_SLUG]` in serviceData object (line 152)
- [ ] Price values in serviceData.price (lines 155-159)
- [ ] `[DURATION]` in serviceData object (line 162)
- [ ] `[SESSIONS]` in serviceData object (line 163)
- [ ] `[WARRANTY]` in serviceData object (line 164)
- [ ] `[SHORT_DESCRIPTION]` in serviceData object (line 167)
- [ ] `[LONG_DESCRIPTION]` in serviceData object (line 168)
- [ ] Image paths in serviceData (lines 171-176)
- [ ] `[SERVICE_NAME]` in metaTitle (line 179)
- [ ] `[META_DESCRIPTION]` in metaDescription (line 180)
- [ ] Keywords array in serviceData (line 181)

---

## 🚀 Quick Start Commands

```bash
# 1. Copy template for new service
cp services/_service-detail-template.html services/hydrafacial.html

# 2. Edit the new file
code services/hydrafacial.html

# 3. Search and replace all placeholders
# Use VS Code Find & Replace (Ctrl+H)

# 4. Test locally
npx http-server -p 8001
# Navigate to: http://localhost:8001/services/hydrafacial.html

# 5. Verify components load correctly
# Check browser console for errors
```

---

## 📊 31 Placeholder Pages to Replace

**Current Status:** 4/35 detail pages complete, 31 are placeholders

**Placeholders needing replacement:**
1. hydrafacial.html
2. laser-pico.html
3. ipl-sac-to.html
4. oxy-led.html
5. rf-cang-da.html
6. tam-trang.html
7. giam-mo.html
8. massage-mat.html
9. massage-body.html
10. massage-thai.html
11. phun-may-6d.html
12. phun-may-nano.html
13. phun-mi-digital.html
14. phun-moi-collagen.html
15. xoa-xam-cu.html
16. noi-mi-3d.html
17. noi-mi-4d.html
18. noi-mi-5d.html
19. noi-mi-classic.html
20. noi-mi-hybrid.html
21. noi-mi-volume.html
22. nhuom-mi.html
23. duong-mi.html
24. lash-extensions.html
25. cham-soc-lao-hoa.html
26. cham-soc-mun.html
27. cham-soc-toan-than.html
28. facial-care.html
29. skin-treatment.html
30. body-care.html
31. triet-long.html

**Priority Services (High Traffic):**
- hydrafacial.html
- laser-pico.html
- phun-may-6d.html
- noi-mi-classic.html

---

## 🎨 Design Guidelines

**Follow IVY Beauty & Spa design system:**

### Colors
- Primary: `#0ABAB5` (Tiffany Blue) - text, icons, borders ONLY
- Gold: `#BF9850` - premium badges, accents
- Ink: `#2B2C28` - main text
- Body: `#FFFAFB` - main background

### Typography
- Playfair Bold - Headings only
- Montserrat Medium/Semibold - UI, labels, buttons, BOLD text
- Futura Book (weight ≤500) - Body text ONLY

### White Space
- Minimum 40% white space
- Section gaps ≥ 48px
- Card padding ≥ 24px

### Accessibility
- All color combinations MUST pass WCAG AA (contrast ≥4.5:1)
- Alt text for all images
- ARIA labels where needed

---

## 📚 Related Documentation

- **Category Template:** See `facial.html` for category page structure
- **Services JSON:** `assets/data/services.json` - Service data source
- **Components:** `components/services/detail-*.html` - Individual component files
- **Design System:** `.github/copilot-instructions.md` - Design guidelines

---

## ❓ FAQ

**Q: What's the difference between category pages and detail pages?**
- **Category:** Lists all services in a category (e.g., facial.html shows all facial services)
- **Detail:** Shows information about ONE specific service (e.g., hydrafacial.html)

**Q: Can I remove components?**
- Yes, remove component divs and entries from components array if not needed
- Keep minimum: serviceHero, serviceOverview, servicePricing, bookingCta

**Q: Where do I get service data?**
- Check `assets/data/services.json` for existing service information
- Contact content team for new service descriptions and images

**Q: How do I test the page?**
```bash
npx http-server -p 8001
# Open: http://localhost:8001/services/[your-service].html
```

---

**Last Updated:** January 2025  
**Template Version:** 1.0  
**Maintained By:** IVY SPA Development Team

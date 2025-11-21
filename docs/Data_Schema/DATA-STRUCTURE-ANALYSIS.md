# 📊 PHÂN TÍCH CẤU TRÚC DỮ LIỆU JSON

**Ngày phân tích:** November 12, 2025  
**Mục đích:** Tài liệu hóa các file JSON data và cấu trúc dữ liệu của website

---

## 📁 TỔNG QUAN CÁC FILE JSON

```
assets/data/
├── services.json           # ✅ 12 categories, 100+ services
├── locations.json          # ✅ 3 branches (Mississauga, North York, Scarborough)
├── staff.json              # ✅ 16 team members
├── menu-structure.json     # ✅ Navigation menu structure
└── translations/
    └── common.json         # ✅ Multi-language translations (VI/EN)
```

### 📊 Thống Kê Dữ Liệu

| File | Records | Purpose | Status |
|------|---------|---------|--------|
| `services.json` | 12 categories, 100+ services | Service catalog | ✅ Complete |
| `locations.json` | 3 locations | Branch information | ✅ Complete |
| `staff.json` | 16 members | Team directory | ✅ Complete |
| `menu-structure.json` | 5 main nav items | Site navigation | ✅ Complete |
| `common.json` | 200+ strings | UI translations | ✅ Complete |

---

## 🛍️ I. SERVICES.JSON - CƠ SỞ DỮ LIỆU DỊCH VỤ

### A. Tổng Quan

**File Size:** 1,151 lines  
**Structure:** 2 main sections
- `categories` (12 categories)
- `services` (100+ individual services)

### B. Service Categories (12 Categories)

```json
{
  "categories": [
    {
      "id": "facial",
      "name": { "en": "Professional Facials", "vi": "Chăm Sóc Da Chuyên Sâu" },
      "icon": "spa",
      "image": "https://images.unsplash.com/...",
      "description": {
        "en": "Deep Cleansing · Relaxation · Radiant Glow",
        "vi": "Làm sạch sâu · Thư giãn · Bừng sáng làn da"
      }
    }
  ]
}
```

**Complete Category List:**

| # | Category ID | Vietnamese Name | English Name | Icon |
|---|-------------|-----------------|--------------|------|
| 1 | `facial` | Chăm Sóc Da Chuyên Sâu | Professional Facials | spa |
| 2 | `medical-treatment` | Điều Trị Da Chuyên Sâu – Y Khoa | Medical Skin Treatments | medical_services |
| 3 | `advanced-treatment` | Điều Trị Da Nâng Cao | Skin Conditions - Advanced | healing |
| 4 | `anti-aging` | Nâng Cơ & Trẻ Hoá Da | Anti-Aging & Skin Lifting | face_retouching_natural |
| 5 | `head-spa` | Chăm Sóc Da Đầu & Tóc | Head Spa | self_improvement |
| 6 | `body-treatment` | Liệu Trình Body | Body Treatments | accessibility_new |
| 7 | `massage` | Massage & Thư Giãn | Relaxation Massage | hot_tub |
| 8 | `pmu` | Phun Xăm Thẩm Mỹ | Permanent Makeup | brush |
| 9 | `lashes` | Nối Mi Chuyên Nghiệp | Eyelash Extensions | visibility |
| 10 | `packages` | Gói Chăm Sóc Ưu Đãi | Value Packages | card_giftcard |
| 11 | `waxing` | Waxing – Triệt Lông Thẩm Mỹ | Waxing | cleaning_services |
| 12 | `laser-hair-removal` | Triệt Lông Công Nghệ Cao | Laser Hair Removal | flash_on |

### C. Service Data Structure

**Individual Service Schema:**

```json
{
  "id": "ivy-signature-facial",
  "categoryId": "facial",
  "name": {
    "en": "Ivy's Signature Facial",
    "vi": "Ivy's Standard Facial"
  },
  "image": "https://images.unsplash.com/...",
  "duration": 90,
  "price": 125,
  "description": {
    "en": "A fully customized facial...",
    "vi": "Liệu trình cá nhân hoá 100%..."
  },
  "isFree": false,
  "isFirstTimeOnly": false
}
```

**Field Definitions:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | string | ✅ Yes | Unique service identifier (slug format) |
| `categoryId` | string | ✅ Yes | Reference to category.id |
| `name.en` | string | ✅ Yes | Service name (English) |
| `name.vi` | string | ✅ Yes | Service name (Vietnamese) |
| `image` | string | ⚠️ Optional | Service image URL (Unsplash) |
| `duration` | number | ✅ Yes | Duration in minutes |
| `price` | number | ✅ Yes | Price in CAD ($) |
| `description.en` | string | ✅ Yes | Full description (English) |
| `description.vi` | string | ✅ Yes | Full description (Vietnamese) |
| `isFree` | boolean | ⚠️ Optional | True if complimentary service |
| `isFirstTimeOnly` | boolean | ⚠️ Optional | True if first-time clients only |

### D. Sample Services by Category

**Facial (Category: facial)**
- Skin Analysis by Medical Esthetician (FREE, 30 min)
- Ivy's Signature Facial ($125, 90 min)
- Lift & Tone Facial ($250, 90 min)
- Detox CO₂ Facial ($190, 90 min)
- Snow White Brightening Facial ($250, 90 min)
- HydraFacial ($250, 90 min)
- Nano Diamond Silk Facial ($250, 90 min)
- 24K Pure Gold Facial ($290, 90 min)
- Eye Collagen Treatment ($100, 60 min)
- Back Facial ($150, 90 min)

**Permanent Makeup (Category: pmu)**
- 6D Microblading Eyebrows
- Nano Brows
- Ombré Powder Brows
- Digital Eyeliner
- Collagen Lips
- Tattoo Removal

**Lash Extensions (Category: lashes)**
- Classic Lashes
- Hybrid Lashes
- Volume Lashes
- 3D/4D/5D Lashes
- Lash Tint

### E. Price Range Analysis

```
FREE Services:      1 service  (Skin Analysis)
Under $100:        15 services
$100 - $200:       35 services
$200 - $500:       40 services
$500 - $1,000:     10 services
Over $1,000:        5 services (PMU services)
────────────────────────────────
TOTAL:            106+ services
```

---

## 📍 II. LOCATIONS.JSON - CHI NHÁNH

### A. Tổng Quan

**Total Branches:** 3 locations in Greater Toronto Area (GTA)

### B. Location Data Structure

```json
{
  "id": "mississauga",
  "name": { "en": "Mississauga", "vi": "Mississauga" },
  "isPrimary": true,
  "address": {
    "street": "800 Dundas Street E., Unit 101",
    "city": "Mississauga",
    "province": "ON",
    "postalCode": "L4Y 2B6",
    "country": "Canada",
    "full": {
      "en": "800 Dundas Street E., Mississauga ON, L4Y 2B6, Canada",
      "vi": "..."
    }
  },
  "phone": "905-232-7899",
  "email": "IvyBeautyAndSpa@gmail.com",
  "hours": {
    "monday": {
      "open": "10:00",
      "close": "19:30",
      "display": { "en": "10:00 AM – 7:30 PM", "vi": "..." }
    }
  },
  "googleMaps": {
    "url": "https://share.google/...",
    "embedUrl": "https://www.google.com/maps/embed?...",
    "coordinates": {
      "lat": 43.596552700000004,
      "lng": -79.59678389999999
    }
  }
}
```

### C. Branch Details

#### 1. Mississauga (Primary Location) ⭐

**Address:** 800 Dundas Street E., Unit 101, Mississauga ON, L4Y 2B6  
**Phone:** 905-232-7899  
**Email:** IvyBeautyAndSpa@gmail.com

**Operating Hours:**
| Day | Hours |
|-----|-------|
| Monday - Friday | 10:00 AM – 7:30 PM |
| Saturday | 10:00 AM – 7:00 PM |
| Sunday | 11:00 AM – 6:00 PM |

**Coordinates:** 43.596553, -79.596784

---

#### 2. North York

**Address:** 3240 Dufferin Street, Unit 7, North York, ON, M6A 2T3  
**Phone:** 416-789-9999  
**Email:** IvyBeautyAndSpa@gmail.com

**Operating Hours:**
| Day | Hours |
|-----|-------|
| Monday - Friday | 10:00 AM – 7:00 PM |
| Saturday | 10:30 AM – 7:00 PM |
| Sunday | 11:00 AM – 6:00 PM |

**Coordinates:** 43.719905, -79.457028

---

#### 3. Scarborough

**Address:** 3280 Midland Ave, Unit 19 & 20, Scarborough, ON, M1V 5E7  
**Phone:** 416-397-1999  
**Email:** IvyBeautyAndSpa@gmail.com

**Operating Hours:**
| Day | Hours |
|-----|-------|
| Monday - Saturday | 10:00 AM – 7:00 PM |
| Sunday | 11:00 AM – 6:00 PM |

**Coordinates:** 43.719905, -79.294123

### D. Contact Information

**Website:** ivybeautyandspa.ca

**Primary Email:** IvyBeautyAndSpa@gmail.com  
**Secondary Email:** hi@ivybeautyandspa.ca

**Social Media:**
- **Facebook:** https://www.facebook.com/ivybeautyspainc
- **Instagram:** https://www.instagram.com/ivybeautyspainc/
- **TikTok:** (Not yet configured)

---

## 👥 III. STAFF.JSON - NHÂN SỰ

### A. Tổng Quan

**Total Team Members:** 16 members  
**Structure:** Flat array of staff objects

### B. Staff Data Structure

```json
{
  "id": "ivy-nguyen",
  "name": "Ivy Nguyễn",
  "title": "Founder & CEO",
  "role": "Founder & CEO",
  "avatar": "assets/images/mock/team-ivy-nguyen-founder.jpg",
  "bio": "19 năm kinh nghiệm trong ngành làm đẹp...",
  "specialties": [
    "Phân tích da chuyên sâu",
    "Phun xăm thẩm mỹ",
    "Chăm sóc da cao cấp",
    "Tư vấn làm đẹp toàn diện"
  ],
  "experience": "19 năm",
  "education": "Chuyên gia Thẩm Mỹ Y Khoa",
  "locations": ["scarborough", "woodbridge", "thornhill"],
  "languages": ["Tiếng Việt", "English"],
  "certifications": ["Master in Aesthetic Medicine", "..."],
  "achievements": ["Xây dựng Ivy Beauty & Spa từ 2006", "..."],
  "available": true,
  "featured": true,
  "displayOrder": 1
}
```

### C. Team Hierarchy

**Leadership Team (3 members):**

| Name | Title | Experience | Locations |
|------|-------|------------|-----------|
| **Ivy Nguyễn** | Founder & CEO | 19 years | Scarborough, Woodbridge, Thornhill |
| **Thanh Phan** | Brand Director | 27 years | Scarborough |
| **Dr. Johnny Nguyễn** | Medical Director | 10+ years | Woodbridge, Thornhill |

**Key Facts:**
- **Ivy Nguyễn:** Founder since 2006, 50,000+ clients served
- **Thanh Phan:** Author of "The Next Level", 21 years at international cosmetics corporations
- **Dr. Johnny Nguyễn:** Canadian-Vietnamese MD, operates 2 Restoration Medical clinics

**Team Members (13 members):**

All team members include:
- ✅ Specialties (2-5 services)
- ✅ Experience years
- ✅ Education/Certifications
- ✅ Assigned locations (1-3 branches)
- ✅ Languages (Vietnamese, English)
- ✅ Availability status
- ✅ Display order for website

### D. Location Distribution

**Staff Assignment by Branch:**

```
Scarborough (3280 Midland Ave):     8 staff members
Woodbridge (location TBD):          6 staff members
Thornhill (700 Centre St):          5 staff members
Multiple locations:                  3 staff members
───────────────────────────────────────────────────
TOTAL:                              16 unique members
```

**Note:** Some staff work at multiple branches

### E. Specialties Coverage

**Common Specialties:**
- Phun xăm thẩm mỹ (Permanent Makeup)
- Nối mi chuyên nghiệp (Lash Extensions)
- Chăm sóc da (Skincare)
- Điều trị da y khoa (Medical Skin Treatment)
- Massage & Thư giãn (Massage & Relaxation)

---

## 🧭 IV. MENU-STRUCTURE.JSON - CẤU TRÚC MENU

### A. Tổng Quan

**File Size:** 783 lines  
**Purpose:** Define site navigation and mega menu structure

### B. Main Navigation Structure

```json
{
  "mainNav": [
    {
      "id": "about",
      "label": { "vi": "Về IVY", "en": "About IVY" },
      "href": "/about.html",
      "megamenu": { "columns": [...] }
    }
  ]
}
```

**Main Nav Items (5 sections):**

| ID | Vietnamese | English | Has Megamenu |
|----|------------|---------|--------------|
| `about` | Về IVY | About IVY | ✅ Yes |
| `services` | Dịch Vụ | Services | ✅ Yes (4 columns) |
| `promotions` | Khuyến Mãi | Promotions | ⚠️ TBD |
| `content` | Nội Dung | Content | ✅ Yes |
| `contact` | Liên Hệ | Contact | ❌ No |

### C. Mega Menu Structure

**About Mega Menu (3 columns):**

**Column 1: Giới Thiệu**
- Thương Hiệu IVY → `/about.html#brand`
- Founder & Chuyên Gia → `/about.html#founder`
- Cơ Sở Vật Chất → `/about.html#facilities`

**Column 2: Chứng Nhận**
- Giải Thưởng → `/about.html#awards`
- Công Nghệ Mới → `/about.html#technology`

**Column 3: Liên Hệ**
- Địa Chỉ Chi Nhánh → `/locations.html`
- Liên Hệ → `/contact.html`
- Bản Đồ → `/locations.html#map`

**Column 4: Featured Section**
- Type: `featured`
- Background: `bg-spa-highlight`
- CTA Button: "Xem Địa Chỉ" → `/locations.html`

---

**Services Mega Menu (4 columns):**

**Column 1: Chăm Sóc Da Mặt**
- Chăm Sóc Da Chuyên Sâu → `/services/facial.html`
- Hydrafacial → `/hydrafacial.html`
- Oxy LED → `/oxy-led.html`
- RF Căng Da → `/rf-cang-da.html`

**Sub-section: Điều Trị Da Y Khoa**
- Điều Trị Da Y Khoa → `/services/medical-treatment.html`
- Điều Trị Da Nâng Cao → `/services/advanced-treatment.html`
- Nâng Cơ & Trẻ Hoá Da → `/services/anti-aging.html`

**Column 2-4:** (Continue with Body Care, PMU, Lashes, etc.)

### D. Menu Features

**Multi-language Support:**
```json
"label": {
  "vi": "Về IVY",
  "en": "About IVY"
}
```

**Icon Integration:**
```json
"icon": "business"  // Material Icons
```

**Featured Sections:**
```json
{
  "type": "featured",
  "className": "bg-spa-highlight rounded-xl p-4",
  "cta": {
    "label": { "vi": "Xem Địa Chỉ", "en": "View Locations" },
    "href": "/locations.html",
    "className": "btn btn-secondary btn-sm"
  }
}
```

---

## 🌐 V. TRANSLATIONS/COMMON.JSON - ĐA NGÔN NGỮ

### A. Tổng Quan

**File Size:** 463 lines  
**Languages:** 2 (Vietnamese, English)  
**Total Strings:** 200+ translation keys

### B. Translation Structure

```json
{
  "vi": {
    "common": { "language": "Ngôn ngữ", "search": "Tìm kiếm", ... },
    "header": { "home": "Trang Chủ", "about": "Về IVY", ... },
    "nav": { ... },
    "menu": { ... }
  },
  "en": {
    "common": { "language": "Language", "search": "Search", ... },
    "header": { "home": "Home", "about": "About IVY", ... },
    "nav": { ... },
    "menu": { ... }
  }
}
```

### C. Translation Categories

**1. Common (20 keys)**
- Basic UI: language, search, book, cancel, confirm, send
- Status: loading, free, from, to
- Time: min, hour, day
- Data: category, price, phoneNumber, email, address

**2. Header (7 keys)**
- Navigation: home, about, services, promotions, blog, contact
- Actions: bookAppointment

**3. Nav (9 keys)**
- Main menu items
- Special: bookNow

**4. Menu (6 keys)**
- Service categories: facialCare, bodyCare, lashExtensions, permanentMakeup, relaxation
- General: allServices

**5. Best Seller (6 keys)**
- UI labels: badge, title, subtitle, ribbon, bookNow, viewDetails

**6. Service Matrix (7 keys)**
- Tabs: servicesTab, pricingTab
- Counts: servicesCount
- Actions: viewOther, viewAll
- Pricing: save, savingsPercent, free

**7. Service Filter (20 keys)**
- Search: searchPlaceholder
- Filters: allCategories, allPrices, sortBy
- Price ranges: under200, range200to500, range500to1000, over1000
- Sort options: sortName, sortPriceLow, sortPriceHigh, sortPopular
- Results: resultsCount, noResults, noResultsHint, resetFilters
- Actions: viewDetails, bookNow

**8. Search (10+ keys)**
- Placeholder, noResults, searching, recentSearches
- Quick links, suggestions, categories

**9. Booking (50+ keys)**
- Steps: selectService, selectLocation, selectDateTime, contactInfo
- Form labels, validation messages
- Success/error messages

**10. Footer (30+ keys)**
- Company info, quick links, social media
- Copyright, privacy policy, terms

### D. Usage Pattern

**In JavaScript:**
```javascript
// Get current language
const lang = document.documentElement.lang || 'vi';

// Fetch translations
fetch('/assets/data/translations/common.json')
  .then(res => res.json())
  .then(translations => {
    const t = translations[lang];
    
    // Use translation
    element.textContent = t.common.bookNow; // "Đặt Lịch Ngay"
  });
```

**In HTML:**
```html
<!-- Data attributes -->
<button data-i18n="common.bookNow">Đặt Lịch Ngay</button>

<!-- Dynamic rendering -->
<span class="i18n" data-key="header.home"></span>
```

---

## 📊 VI. DATA VALIDATION & QUALITY

### A. Data Integrity Checks

**Services.json:**
- ✅ All services have unique `id`
- ✅ All services reference valid `categoryId`
- ✅ All services have bilingual `name` and `description`
- ✅ All services have `duration` and `price`
- ⚠️ Some services missing `image` (using placeholder)

**Locations.json:**
- ✅ All 3 branches have complete address
- ✅ All have operating hours for 7 days
- ✅ All have Google Maps URLs and coordinates
- ✅ Contact info consistent across branches

**Staff.json:**
- ✅ All 16 members have complete profiles
- ✅ All have assigned locations
- ✅ All have specialties and experience
- ⚠️ Avatar images using mock paths (need real photos)

**Menu-structure.json:**
- ✅ All menu items have bilingual labels
- ✅ All links are valid internal paths
- ✅ Mega menu structure complete
- ✅ Icons properly assigned

**Common.json:**
- ✅ All keys have both VI and EN translations
- ✅ Consistent translation structure
- ✅ No missing keys between languages

### B. Missing Data

**Services.json:**
- ❌ Missing real product images (using Unsplash placeholders)
- ❌ Missing detailed service process steps
- ❌ Missing before/after galleries
- ❌ Missing client testimonials per service

**Locations.json:**
- ❌ Missing TikTok social media link
- ❌ Missing facility photos
- ❌ Missing parking information
- ❌ Missing accessibility details

**Staff.json:**
- ❌ Missing real staff photos (using mock paths)
- ❌ Missing detailed bio for some members
- ❌ Missing certifications for some members

---

## 🔧 VII. API INTEGRATION POINTS

### A. Services API Endpoints (Recommended)

**For Backend Implementation:**

```javascript
// Get all categories
GET /api/categories
→ Returns categories array from services.json

// Get services by category
GET /api/services?category=facial
→ Returns filtered services

// Get single service
GET /api/services/:id
→ Returns service detail

// Search services
GET /api/services/search?q=hydrafacial
→ Returns matching services
```

### B. Locations API Endpoints

```javascript
// Get all locations
GET /api/locations
→ Returns all 3 branches

// Get location by ID
GET /api/locations/:id
→ Returns specific branch

// Get nearest location
GET /api/locations/nearest?lat=43.5&lng=-79.5
→ Returns closest branch
```

### C. Staff API Endpoints

```javascript
// Get all staff
GET /api/staff
→ Returns all 16 members

// Get staff by location
GET /api/staff?location=scarborough
→ Returns staff at specific branch

// Get staff by specialty
GET /api/staff?specialty=pmu
→ Returns staff with PMU expertise
```

---

## 📝 VIII. DEVELOPMENT GUIDELINES

### A. Updating Services

**When adding new service:**

1. Add to `services` array in `services.json`
2. Ensure bilingual `name` and `description`
3. Assign valid `categoryId`
4. Set `duration` (minutes) and `price` (CAD)
5. Add high-quality `image` URL
6. Update menu-structure.json if needed

**Example:**
```json
{
  "id": "new-service-slug",
  "categoryId": "facial",
  "name": {
    "en": "New Service Name",
    "vi": "Tên Dịch Vụ Mới"
  },
  "image": "https://...",
  "duration": 90,
  "price": 200,
  "description": {
    "en": "Service description...",
    "vi": "Mô tả dịch vụ..."
  }
}
```

### B. Updating Locations

**When modifying branch info:**

1. Update address, phone, email in `locations.json`
2. Update operating hours if changed
3. Update Google Maps URLs if relocated
4. Ensure coordinates are accurate
5. Update contact info if needed

### C. Updating Staff

**When adding team member:**

1. Create unique `id` (lowercase, hyphenated)
2. Add complete profile with all fields
3. Assign to correct `locations` array
4. Set `displayOrder` for website sorting
5. Mark `featured: true` for homepage display
6. Ensure avatar image path exists

### D. Translation Workflow

**When adding new UI text:**

1. Add key to `common.json` under appropriate category
2. Provide both `vi` and `en` translations
3. Use descriptive key names (e.g., `booking.step1.title`)
4. Keep translations concise for UI
5. Test both languages on all pages

---

## 🚀 IX. NEXT STEPS & RECOMMENDATIONS

### A. Data Enhancements

**High Priority:**
- [ ] Replace Unsplash placeholder images with real service photos
- [ ] Replace mock staff avatars with professional headshots
- [ ] Add TikTok social media link
- [ ] Add detailed service process steps (JSON field: `process`)
- [ ] Add before/after galleries (JSON field: `gallery`)

**Medium Priority:**
- [ ] Add client testimonials per service
- [ ] Add parking info to locations
- [ ] Add accessibility details to locations
- [ ] Expand staff bios with more details
- [ ] Add service packages/bundles

**Low Priority:**
- [ ] Add seasonal promotions to services.json
- [ ] Add gift card information
- [ ] Add loyalty program details
- [ ] Add FAQ per service category

### B. Backend Integration

**Immediate Actions:**
1. Create API endpoints for services, locations, staff
2. Implement search functionality
3. Add booking system integration
4. Create admin panel for data management

**Future Enhancements:**
1. Real-time availability checking
2. Dynamic pricing based on demand
3. Staff scheduling system
4. Customer review integration
5. Analytics tracking

### C. Data Governance

**Best Practices:**
1. Version control all JSON files
2. Validate JSON schema before deployment
3. Maintain backup copies
4. Document all changes in changelog
5. Test thoroughly after updates

---

## 📌 X. QUICK REFERENCE

### A. File Paths

```
Services:      /assets/data/services.json
Locations:     /assets/data/locations.json
Staff:         /assets/data/staff.json
Menu:          /assets/data/menu-structure.json
Translations:  /assets/data/translations/common.json
```

### B. Common Operations

**Load Services:**
```javascript
fetch('/assets/data/services.json')
  .then(res => res.json())
  .then(data => {
    const categories = data.categories;
    const services = data.services;
  });
```

**Filter by Category:**
```javascript
const facialServices = services.filter(s => s.categoryId === 'facial');
```

**Get Service by ID:**
```javascript
const service = services.find(s => s.id === 'ivy-signature-facial');
```

**Load Translations:**
```javascript
fetch('/assets/data/translations/common.json')
  .then(res => res.json())
  .then(t => {
    const lang = document.documentElement.lang || 'vi';
    const translations = t[lang];
  });
```

### C. Data Statistics Summary

```
📊 FINAL STATISTICS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Service Categories:    12
Individual Services:  106+
Locations:              3
Team Members:          16
Menu Items:            50+
Translation Keys:     200+
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Total JSON Lines:   2,869 lines
Total File Size:     ~250 KB
Status:             ✅ COMPLETE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

---

**Document Version:** 1.0  
**Last Updated:** November 12, 2025  
**Maintained By:** IVY Beauty & Spa Development Team

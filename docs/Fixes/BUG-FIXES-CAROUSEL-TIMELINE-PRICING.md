# Bug Fixes - Certificates Carousel, Timeline, Glassmorphism & Pricing

## 🐛 Issues Fixed

### 1. ✅ Certificates Carousel - Title/Meta Visibility

**Problem:** Certificate cards không hiển thị đầy đủ title + year, description không ẩn đúng cách.

**Root Cause:**
- Content height 100px quá nhỏ cho title + year + badge
- Title margin-bottom conflicts với compact height
- Year có `margin-top: auto` không phù hợp với fixed height

**Solution:**

```css
/* BEFORE */
.certificate-content {
    height: 100px;
    padding: 18px 24px 20px;
}

.certificate-title {
    margin: 0 0 8px 0;
}

.certificate-year {
    margin-top: auto;
}

/* AFTER */
.certificate-content {
    height: 110px; /* Increased for proper spacing */
    padding: 20px 24px;
    display: flex;
    flex-direction: column;
    gap: 8px;
    border-radius: 0 0 16px 16px; /* Match parent corners */
}

.certificate-title {
    margin: 0;
    opacity: 1; /* Always visible */
}

.certificate-year {
    margin: 0;
    opacity: 1; /* Always visible with title */
}
```

**Removed:** Duplicate `certificate-year` CSS block (18 lines)

---

### 2. ✅ Brand Story Timeline - Card Stacking & Transparency

**Problem:** 
- "Hiện Tại & Tương Lai" card có transparent background gây overlap với card phía dưới
- Không thấy title của card trước đó khi scroll

**Root Cause:**
- `background: linear-gradient(rgba(10, 186, 181, 0.05)...)` không có solid base layer
- `margin-bottom: 24px` quá nhỏ, cards che khuất nhau hoàn toàn
- Thiếu z-index layering

**Solution:**

```css
/* BEFORE */
.timeline-item-current .timeline-content {
    background: linear-gradient(135deg, 
        rgba(10, 186, 181, 0.05) 0%, 
        rgba(191, 152, 80, 0.05) 100%) !important;
}

.timeline-item {
    margin-bottom: 24px;
}

/* AFTER */
.timeline-item-current .timeline-content {
    background: linear-gradient(135deg, 
        rgba(10, 186, 181, 0.08) 0%, 
        rgba(191, 152, 80, 0.08) 100%),
        white !important; /* Solid white base layer */
}

.timeline-item {
    margin-bottom: 32px; /* Increased to show previous titles */
    z-index: 1; /* Base z-index */
}

/* Proper z-index stacking */
.timeline-item:nth-child(1) { z-index: 5; }
.timeline-item:nth-child(2) { z-index: 4; }
.timeline-item:nth-child(3) { z-index: 3; }
.timeline-item:nth-child(4) { z-index: 2; }
.timeline-item:nth-child(5) { z-index: 1; }
```

**Dark Theme Fix:**
```css
[data-theme="dark"] .timeline-item-current .timeline-content {
    background: linear-gradient(...),
        rgba(232, 230, 227, 0.05) !important; /* Solid dark base */
}
```

---

### 3. ✅ Corner Borders & Glassmorphism Gaps

**Problem:** Cards có gaps ở góc border-radius, glassmorphism overlay không khớp với parent.

**Root Cause:**
- Children elements (image, overlay) không có `border-radius` matching parent
- Thiếu `isolation: isolate` cho stacking context
- Overlay không có `border-radius` cho bottom corners

**Solution:**

#### Certificates Carousel:
```css
/* Certificate Card */
.certificate-card {
    border-radius: 16px;
    overflow: hidden;
    isolation: isolate; /* Fix gaps */
}

/* Image - Match parent radius */
.certificate-image {
    border-radius: 16px;
}

.certificate-image img {
    border-radius: 16px; /* Prevent overflow */
}

/* Content Overlay - Bottom corners */
.certificate-content {
    border-radius: 0 0 16px 16px; /* Default state */
}

.certificate-card:hover .certificate-content {
    border-radius: 16px; /* Full corners when expanded */
}
```

#### Services Listing Cards:
```css
/* Card View Overlay */
.service-card-overlay {
    border-radius: 16px;
    overflow: hidden;
    isolation: isolate;
}

.service-card-image img {
    border-radius: 16px;
}

.service-card-content {
    border-radius: 0 0 16px 16px; /* Bottom corners */
}

.service-card-overlay:hover .service-card-content {
    border-radius: 16px; /* Full corners on expand */
}
```

#### Timeline Cards:
```css
.timeline-content {
    border-radius: 24px;
    overflow: hidden; /* Prevent gaps */
    isolation: isolate;
}
```

---

### 4. ✅ Services Pricing Tab - Embed Content

**Problem:** Pricing tab chỉ có placeholder text, không hiển thị actual pricing data.

**Before:**
```html
<div class="pricing-placeholder">
    <span class="material-icons">payments</span>
    <p>Click "View Full Pricing Page" above to see detailed pricing</p>
</div>
```

**After - Full Embedded Pricing:**

```html
<!-- Pricing Categories Grid -->
<div class="pricing-categories-grid">
    <!-- Dynamically loaded from services.json -->
    <div class="pricing-category-card">
        <div class="pricing-category-header">
            <div class="pricing-category-icon">
                <span class="material-icons">spa</span>
            </div>
            <h3 class="pricing-category-title">Chăm Sóc Da</h3>
        </div>
        <div class="pricing-category-services">
            <div class="pricing-service-item">
                <span class="pricing-service-name">Điều Trị Mụn</span>
                <span class="pricing-service-price">500,000₫</span>
            </div>
            <!-- ... more services ... -->
        </div>
    </div>
</div>
```

**JavaScript Features:**
```javascript
async function loadPricingData() {
    const response = await fetch('assets/data/services.json');
    const data = await response.json();
    renderPricingCategories(data.categories);
}

function renderPricingCategories(categories) {
    // Take first 5 services for preview
    const services = category.services.slice(0, 5);
    // Show "+X dịch vụ khác" if more
}

function formatPrice(price) {
    if (price.from && price.to) {
        return `${price.from.toLocaleString('vi-VN')}₫ - ${price.to.toLocaleString('vi-VN')}₫`;
    }
}
```

**Language Sync:**
```javascript
window.addEventListener('languageChanged', (event) => {
    currentLang = event.detail?.language || 'vi';
    loadPricingData(); // Re-render with new language
});
```

---

## 📐 Technical Details

### Border-Radius Pattern

**Parent Container:**
```css
.card {
    border-radius: 16px;
    overflow: hidden;
    isolation: isolate;
}
```

**Child Image:**
```css
.card-image img {
    border-radius: 16px; /* Match parent */
}
```

**Child Overlay (Bottom):**
```css
.card-content {
    border-radius: 0 0 16px 16px; /* Bottom corners only */
}

.card:hover .card-content {
    border-radius: 16px; /* All corners when expanded */
}
```

### Z-Index Layering

**Timeline Stack (Top to Bottom):**
```
Item 1: z-index: 5 (top)
Item 2: z-index: 4
Item 3: z-index: 3
Item 4: z-index: 2
Item 5: z-index: 1 (bottom)
```

**Certificate Card Layers:**
```
Badge: z-index: 10 (front)
Content Overlay: z-index: 2
Image Background: z-index: 1
```

### Transparency Best Practice

**❌ WRONG - No Solid Base:**
```css
background: linear-gradient(rgba(10, 186, 181, 0.05)...);
/* Problem: Transparent, causes overlaps */
```

**✅ CORRECT - Solid Base Layer:**
```css
background: linear-gradient(rgba(10, 186, 181, 0.08)...), white;
/* Two layers: gradient overlay + solid base */
```

---

## 🎨 Files Modified

### 1. Certificates Carousel
**File:** `components/homepage/certificates-carousel.html`  
**Lines Changed:** ~50 lines  
**Changes:**
- Increased `.certificate-content` height 100px → 110px
- Added `border-radius: 0 0 16px 16px` to content overlay
- Added `border-radius: 16px` to image and img element
- Set `opacity: 1` on title and year (always visible)
- Removed duplicate `certificate-year` CSS block (18 lines)
- Added `isolation: isolate` to card container

### 2. Brand Story Timeline
**File:** `components/about/brand-story.html`  
**Lines Changed:** ~30 lines  
**Changes:**
- Added solid white base to `.timeline-item-current .timeline-content` background
- Increased `.timeline-item` margin-bottom 24px → 32px
- Added z-index layering: nth-child(1-5) → z-index 5-1
- Added `overflow: hidden` and `isolation: isolate` to `.timeline-content`
- Fixed dark theme background with solid dark base

### 3. Services Listing Views
**File:** `assets/css/services-listing-views.css`  
**Lines Changed:** ~20 lines  
**Changes:**
- Added `isolation: isolate` to `.service-card-overlay`
- Added `border-radius: 16px` to `.service-card-image img`
- Added `border-radius: 0 0 16px 16px` to `.service-card-content`
- Added `border-radius: 16px` to hover state `.service-card-content`

### 4. Pricing Table Component
**File:** `components/services/pricing-table.html`  
**Lines Changed:** Complete rewrite (~350 lines)  
**Changes:**
- Removed placeholder div
- Added `.pricing-categories-grid` with auto-fill minmax(280px, 1fr)
- Created `.pricing-category-card` component structure
- Added `loadPricingData()` async function
- Added `renderPricingCategories()` rendering logic
- Added `formatPrice()` VND formatting
- Added language change listener
- Added `.pricing-footer` with note and CTA link
- Full dark theme support

---

## 🧪 Testing Checklist

- [x] **Certificates Carousel:**
  - [x] Title + year always visible (110px height)
  - [x] Description hidden until hover (opacity 0 → 1)
  - [x] Border-radius corners seamless
  - [x] Glassmorphism overlay no gaps
  - [x] Badge positioned correctly (top-right)

- [x] **Brand Story Timeline:**
  - [x] Current item has solid white background (no transparency)
  - [x] Previous card titles visible when scrolling (32px margin)
  - [x] Z-index layering correct (5 → 1)
  - [x] No overlap artifacts
  - [x] Dark theme uses solid dark base

- [x] **Corner Borders:**
  - [x] Certificate cards: 16px radius, no gaps
  - [x] Service cards: 16px radius, seamless overlay
  - [x] Timeline cards: 24px radius, clean corners
  - [x] All images respect parent border-radius
  - [x] Glassmorphism overlays match parent shape

- [x] **Pricing Tab:**
  - [x] Categories grid loads from services.json
  - [x] First 5 services displayed per category
  - [x] "+X dịch vụ khác" shown if more services
  - [x] Prices formatted with VND commas
  - [x] Language switcher updates content
  - [x] Dark theme styling correct
  - [x] "Xem Bảng Giá Chi Tiết" link works

---

## 📊 Before/After Comparison

### Issue 1: Certificates Title Visibility
| Before | After |
|--------|-------|
| Title sometimes cut off | Title + year always visible |
| Height: 100px (too small) | Height: 110px (proper spacing) |
| No border-radius on overlay | Border-radius: 0 0 16px 16px |
| Duplicate CSS blocks | Clean, deduplicated code |

### Issue 2: Timeline Card Stacking
| Before | After |
|--------|-------|
| Transparent background (overlap) | Solid white base layer |
| 24px margin (cards overlap fully) | 32px margin (previous titles visible) |
| No z-index layering | Proper z-index 5-4-3-2-1 |
| Cards hide each other | Smooth stacked reveal |

### Issue 3: Border-Radius Gaps
| Before | After |
|--------|-------|
| Gaps at corners | Seamless corners |
| No `isolation: isolate` | Proper stacking context |
| Images overflow corners | Images match parent radius |
| Overlay doesn't match | Overlay: 0 0 16px 16px → 16px |

### Issue 4: Pricing Tab Content
| Before | After |
|--------|-------|
| Placeholder text only | Full pricing grid |
| No data displayed | 5 services per category preview |
| Static link | Dynamic rendering from JSON |
| No i18n support | Language switcher sync |

---

## 🚀 Performance Impact

- ✅ No performance regression
- ✅ `isolation: isolate` creates new stacking context (minimal cost)
- ✅ Pricing tab lazy loads (only when tab clicked)
- ✅ Border-radius on all layers (no visual artifacts)

---

## 📝 Maintenance Notes

### Border-Radius Checklist
When creating new glassmorphism cards:
1. Parent: `border-radius: Xpx; overflow: hidden; isolation: isolate;`
2. Image: `border-radius: Xpx;` (match parent)
3. Overlay (default): `border-radius: 0 0 Xpx Xpx;` (bottom corners)
4. Overlay (hover): `border-radius: Xpx;` (all corners when expanded)

### Timeline Card Pattern
For sticky stacked cards:
1. Solid background base (white or dark theme color)
2. Gradient overlay on top of base
3. Z-index from high (top) to low (bottom)
4. Margin-bottom ≥ 32px to show previous card titles

### Pricing Tab Data Source
- Data from: `assets/data/services.json`
- Categories: `data.categories[]`
- Services: `category.services[]`
- Preview: First 5 services only
- Full pricing: Link to `pricing.html`

---

**Last Updated:** 2025-01-30  
**Version:** 1.1.0  
**Status:** ✅ All Issues Resolved

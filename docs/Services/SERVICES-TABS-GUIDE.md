# Services Tabs Navigation System

## Overview

Services.html sử dụng **Tabs Navigation** thay vì multiple booking CTAs để cải thiện UX và giảm trùng lặp nội dung.

## Architecture Decision: Embedded Tabs vs Button Navigation

**✅ CHOSEN: Embedded Tabs**

**Lý do:**
- Single page experience - không reload
- Tốt hơn cho SEO (all content indexed)
- Faster interaction, smoother UX
- Maintains scroll context
- Lazy loading components on tab click

**Alternative:** Button navigation - chỉ dùng nếu content quá nặng.

---

## Tab Structure

### 4 Tabs:

```html
<button data-tab="categories">
    <span class="material-icons">category</span>
    Service Categories
</button>

<button data-tab="listing">
    <span class="material-icons">view_module</span>
    All Services
</button>

<button data-tab="search">
    <span class="material-icons">search</span>
    Search & Filter
</button>

<button data-tab="pricing">
    <span class="material-icons">payments</span>
    Pricing
</button>
```

### Components Loaded:

| Tab | Component | Path | Lazy Load |
|-----|-----------|------|-----------|
| **Categories** | Service Categories Grid | `components/services/service-categories-grid.html` | ✅ Default |
| **Listing** | Services Listing Grid | `components/services/services-listing-grid.html` | ✅ On Click |
| **Search** | Service Search Filter | `components/services/service-search-filter.html` | ✅ On Click |
| **Pricing** | Pricing Table | `components/services/pricing-table.html` | ✅ On Click |

---

## Lazy Loading Strategy

```javascript
const TAB_COMPONENTS = {
    categories: { 
        container: 'serviceCategoriesGrid',
        path: 'components/services/service-categories-grid.html',
        loaded: false
    },
    // ...
};

async function loadTabComponent(tabName) {
    const config = TAB_COMPONENTS[tabName];
    if (!config || config.loaded) return;
    
    const response = await fetch(config.path);
    const html = await response.text();
    container.innerHTML = html;
    
    // Execute scripts
    executeComponentScripts(container);
    
    config.loaded = true;
}
```

**Benefits:**
- Chỉ load component khi cần
- Giảm initial page load time
- Giữ memory footprint nhỏ

---

## Deep Linking Support

```javascript
// URL: services.html#listing
const hash = window.location.hash.slice(1); // "listing"
const tab = document.querySelector(`[data-tab="${hash}"]`);
tab.click(); // Auto-switch to tab
```

**Examples:**
- `services.html#categories` → Service Categories tab
- `services.html#listing` → All Services tab
- `services.html#search` → Search & Filter tab
- `services.html#pricing` → Pricing tab

---

## Booking CTA Consolidation

### ❌ BEFORE (Duplicates):

```html
<div id="bestSellerCarousel"></div> <!-- Has booking buttons -->
<div id="serviceCategoriesGrid"></div>
<div id="bookingCta"></div> <!-- Duplicate 1 -->
<div id="prefooterCta"></div> <!-- Duplicate 2 -->
<div id="bookingModal"></div> <!-- Duplicate 3 -->
```

### ✅ AFTER (Strategic Placement):

```html
<div id="bestSellerCarousel"></div>
<div id="servicesTabs"></div> <!-- Tabs navigation -->
<div id="whyChooseIvy"></div>
<div id="serviceProcess"></div>

<!-- Single strategic CTA placement -->
<div id="prefooterCta"></div> 
<div id="bookingModal"></div> <!-- Global modal -->
```

**Result:** Giảm từ **3 booking CTAs** xuống **1 strategic placement** + global modal.

---

## Tab Navigation CSS

### Active State:

```css
.services-tab {
    background: transparent;
    color: rgba(43, 44, 40, 0.6);
}

.services-tab.active {
    background: linear-gradient(135deg, #0ABAB5 0%, #088C88 100%);
    color: white;
    box-shadow: 0 4px 16px rgba(10, 186, 181, 0.25);
}
```

### Responsive:

```css
/* Desktop: Horizontal tabs */
.services-tabs-nav {
    display: flex;
    gap: 8px;
    overflow-x: auto;
}

/* Mobile: Vertical stack or scrollable */
@media (max-width: 640px) {
    .services-tab {
        flex-direction: column;
        gap: 6px;
    }
    
    .tab-text {
        font-size: 12px;
    }
}
```

---

## Tab Panel Animation

```css
.services-tab-panel {
    display: none;
    animation: fadeIn 0.5s ease;
}

.services-tab-panel.active {
    display: block;
}

@keyframes fadeIn {
    from {
        opacity: 0;
        transform: translateY(20px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
}
```

**Effect:** Smooth fade-in + slide-up khi switch tabs.

---

## Event System

### Custom Event: `serviceTabChanged`

```javascript
window.addEventListener('serviceTabChanged', (event) => {
    const { tab } = event.detail;
    console.log(`Switched to tab: ${tab}`);
    
    // Re-init components if needed
    if (tab === 'listing' && window.ServicesListing) {
        window.ServicesListing.refresh();
    }
});
```

**Use Cases:**
- Re-initialize Swiper carousels
- Reset filters
- Update analytics tracking

---

## Accessibility

```html
<button class="services-tab active" 
        role="tab" 
        aria-selected="true" 
        aria-controls="tab-categories">
```

**Features:**
- `role="tab"` và `role="tabpanel"`
- `aria-selected` state tracking
- `aria-controls` linking tab to panel
- Keyboard navigation support (arrow keys)

---

## Performance Tips

1. **Lazy Load Components:** Chỉ load khi user click tab
2. **Cache Loaded State:** Không fetch lại nếu đã load
3. **Defer Non-Critical:** Script với `defer` attribute
4. **Optimize Images:** Lazy load images trong service cards
5. **Debounce Events:** Throttle search input

---

## Migration Guide

### From Old Structure:

```html
<!-- OLD -->
<div id="serviceCategoriesGrid"></div>
<div id="bookingCta"></div>

<!-- NEW -->
<div id="servicesTabs">
    <!-- Contains all 4 tabs -->
</div>
```

### Update Component Loader:

```javascript
// OLD
{ id: 'serviceCategoriesGrid', path: '...' },
{ id: 'bookingCta', path: '...' },

// NEW
{ id: 'servicesTabs', path: 'components/services/services-tabs.html' },
```

---

## Files Created

```
Website/
├── components/
│   └── services/
│       ├── services-tabs.html ✨ NEW - Tabs navigation
│       ├── services-listing-grid.html ✨ NEW - All services tab
│       └── pricing-table.html ✨ NEW - Pricing tab
├── assets/
│   ├── js/
│   │   └── services-listing.js ✨ NEW - Services rendering logic
│   └── css/
│       └── services-listing-views.css ✨ NEW - Grid/List/Card views
└── services.html ✅ UPDATED - Removed duplicate CTAs
```

---

## Next Steps

1. ✅ Create reusable card component
2. ✅ Update i18n keys for tab labels
3. ✅ Add analytics tracking for tab switches
4. ✅ Implement keyboard navigation
5. ✅ Test mobile responsiveness

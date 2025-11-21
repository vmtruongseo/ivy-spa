# 🔍 QUICK VIEW FEATURE - Xem Nhanh Dịch Vụ

## 📋 Overview

Thêm tính năng **Quick View** (Xem Nhanh) cho tất cả service listing pages để người dùng có thể preview thông tin dịch vụ mà không cần navigate ra trang chi tiết.

---

## 🎯 Scope - Các trang cần implement

### 1. **Pricing Page** (`pricing.html`)
- **Component:** `pricing-list.html`
- **Script:** `pricing-list.js`
- **Vị trí:** Grid view + List view service cards
- **Button:** Icon "visibility" hoặc "preview"

### 2. **Services Search** (`services-search.html`)
- **Component:** `service-search-filter.html`
- **Script:** `service-filter.js`
- **Vị trí:** Filtered service cards (grid/list/card views)
- **Button:** Icon "visibility" next to Details button

### 3. **Services Tabs - Search View** (`services.html#search`)
- **Component:** Loaded via `services-tabs.html`
- **Script:** `service-filter.js` (shared)
- **Vị trí:** Service cards trong search tab
- **Button:** Same as services-search.html

### 4. **Services Tabs - Pricing View** (`services.html#pricing`)
- **Component:** Loaded via `services-tabs.html`
- **Script:** `pricing-list.js` (shared)
- **Vị trí:** Pricing table service rows
- **Button:** Same as pricing.html

---

## 🎨 UI/UX Design

### Button Design
```html
<!-- Quick View Button -->
<button class="btn-quick-view" 
        data-service-id="${service.id}"
        aria-label="Quick View">
    <i class="material-icons">visibility</i>
    <span class="btn-text">Xem Nhanh</span>
</button>
```

**Styling:**
- Icon-only on mobile (< 768px)
- Icon + Text on tablet/desktop
- Neutral style (not primary/secondary)
- Border + icon color: rgba(43, 44, 40, 0.3)
- Hover: Tiffany Blue accent

**Position:**
- Pricing page: Add to card footer (between price and book button)
- Search results: Add to service-card-footer (before Details button)
- Compact: Icon-only version for tight spaces

---

## 🔧 Modal Component

### New File: `components/service-quick-view-modal.html`

**Structure:**
```html
<!-- Quick View Modal -->
<div id="quickViewModal" class="modal quick-view-modal" style="display: none;">
    <div class="modal-overlay" onclick="closeQuickView()"></div>
    <div class="modal-container">
        <!-- Loading State -->
        <div class="quick-view-loading">
            <div class="spinner"></div>
            <p>Đang tải thông tin dịch vụ...</p>
        </div>
        
        <!-- Content Container -->
        <div class="quick-view-content" style="display: none;">
            <!-- Header -->
            <div class="quick-view-header">
                <div class="service-category"></div>
                <h2 class="service-name"></h2>
                <button class="btn-close" onclick="closeQuickView()">
                    <i class="material-icons">close</i>
                </button>
            </div>
            
            <!-- Body -->
            <div class="quick-view-body">
                <!-- Left: Image Gallery -->
                <div class="quick-view-gallery">
                    <img class="service-image" src="" alt="">
                </div>
                
                <!-- Right: Info -->
                <div class="quick-view-info">
                    <!-- Price & Duration -->
                    <div class="quick-info-row">
                        <div class="info-item">
                            <i class="material-icons">payments</i>
                            <span class="label">Giá</span>
                            <span class="value price"></span>
                        </div>
                        <div class="info-item">
                            <i class="material-icons">schedule</i>
                            <span class="label">Thời gian</span>
                            <span class="value duration"></span>
                        </div>
                    </div>
                    
                    <!-- Description -->
                    <div class="service-description"></div>
                    
                    <!-- Benefits/Highlights -->
                    <div class="service-highlights">
                        <h4>Đặc điểm nổi bật</h4>
                        <ul class="highlights-list"></ul>
                    </div>
                    
                    <!-- Packages (if any) -->
                    <div class="service-packages" style="display: none;">
                        <h4>Gói dịch vụ</h4>
                        <div class="packages-list"></div>
                    </div>
                </div>
            </div>
            
            <!-- Footer -->
            <div class="quick-view-footer">
                <a href="" class="btn btn-secondary full-details-link">
                    <i class="material-icons">info</i>
                    <span>Xem Chi Tiết Đầy Đủ</span>
                </a>
                <button class="btn btn-primary" onclick="bookFromQuickView()">
                    <i class="material-icons">calendar_month</i>
                    <span>Đặt Lịch Ngay</span>
                </button>
            </div>
        </div>
    </div>
</div>

<style>
/* Quick View Modal Styles */
.quick-view-modal {
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;
    z-index: 9999;
    display: flex;
    align-items: center;
    justify-content: center;
}

.quick-view-modal .modal-overlay {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(43, 44, 40, 0.7);
    backdrop-filter: blur(8px);
}

.quick-view-modal .modal-container {
    position: relative;
    background: var(--ivy-body-bg, #FFFAFB);
    border-radius: 16px;
    max-width: 900px;
    width: 90%;
    max-height: 85vh;
    overflow: hidden;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
    animation: modalSlideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}

@keyframes modalSlideUp {
    from {
        opacity: 0;
        transform: translateY(40px) scale(0.95);
    }
    to {
        opacity: 1;
        transform: translateY(0) scale(1);
    }
}

/* Loading State */
.quick-view-loading {
    padding: 80px 40px;
    text-align: center;
}

.quick-view-loading .spinner {
    width: 48px;
    height: 48px;
    border: 4px solid rgba(10, 186, 181, 0.1);
    border-top-color: #0ABAB5;
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
    margin: 0 auto 20px;
}

/* Header */
.quick-view-header {
    padding: 24px 32px;
    border-bottom: 1px solid rgba(43, 44, 40, 0.1);
    position: relative;
}

.quick-view-header .service-category {
    font-family: var(--font-montserrat);
    font-size: 12px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 1px;
    color: var(--ivy-primary);
    margin-bottom: 8px;
}

.quick-view-header .service-name {
    font-family: var(--font-playfair);
    font-size: 28px;
    font-weight: 700;
    color: var(--ivy-ink);
    margin: 0;
    padding-right: 40px;
}

.quick-view-header .btn-close {
    position: absolute;
    top: 24px;
    right: 24px;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: transparent;
    border: 1px solid rgba(43, 44, 40, 0.2);
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.3s ease;
}

.quick-view-header .btn-close:hover {
    background: rgba(43, 44, 40, 0.05);
    border-color: var(--ivy-primary);
}

/* Body */
.quick-view-body {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 32px;
    padding: 32px;
    max-height: calc(85vh - 200px);
    overflow-y: auto;
}

.quick-view-gallery {
    border-radius: 12px;
    overflow: hidden;
    aspect-ratio: 4/3;
    background: rgba(10, 186, 181, 0.05);
}

.quick-view-gallery img {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

/* Info Section */
.quick-info-row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
    margin-bottom: 24px;
}

.info-item {
    padding: 16px;
    background: rgba(10, 186, 181, 0.05);
    border-radius: 8px;
    display: flex;
    flex-direction: column;
    gap: 6px;
}

.info-item .material-icons {
    font-size: 24px;
    color: var(--ivy-primary);
}

.info-item .label {
    font-family: var(--font-montserrat);
    font-size: 12px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    color: rgba(43, 44, 40, 0.6);
}

.info-item .value {
    font-family: var(--font-montserrat);
    font-size: 20px;
    font-weight: 700;
    color: var(--ivy-ink);
}

.info-item .value.price {
    color: var(--ivy-primary);
}

/* Description */
.service-description {
    font-family: var(--font-futura);
    font-size: 15px;
    line-height: 1.6;
    color: rgba(43, 44, 40, 0.8);
    margin-bottom: 24px;
}

/* Highlights */
.service-highlights h4 {
    font-family: var(--font-montserrat);
    font-size: 14px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    color: var(--ivy-ink);
    margin: 0 0 12px;
}

.highlights-list {
    list-style: none;
    padding: 0;
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: 8px;
}

.highlights-list li {
    display: flex;
    align-items: center;
    gap: 8px;
    font-family: var(--font-futura);
    font-size: 14px;
    color: rgba(43, 44, 40, 0.7);
}

.highlights-list li::before {
    content: '✓';
    color: var(--ivy-primary);
    font-weight: bold;
    font-size: 16px;
}

/* Footer */
.quick-view-footer {
    padding: 20px 32px;
    border-top: 1px solid rgba(43, 44, 40, 0.1);
    display: flex;
    gap: 12px;
}

.quick-view-footer .btn {
    flex: 1;
    justify-content: center;
}

/* Responsive */
@media (max-width: 768px) {
    .quick-view-modal .modal-container {
        width: 95%;
        max-height: 90vh;
    }
    
    .quick-view-body {
        grid-template-columns: 1fr;
        gap: 20px;
        padding: 20px;
    }
    
    .quick-view-header {
        padding: 20px;
    }
    
    .quick-view-footer {
        flex-direction: column;
        padding: 16px 20px;
    }
}

/* Dark Mode */
[data-theme="dark"] .quick-view-modal .modal-container {
    background: var(--ivy-surface);
}

[data-theme="dark"] .quick-view-header .service-name {
    color: rgba(232, 230, 227, 0.95);
}

[data-theme="dark"] .service-description {
    color: rgba(232, 230, 227, 0.7);
}
</style>

<script>
// Quick View Modal Logic (will be in separate JS file)
</script>
```

---

## 📝 JavaScript Implementation

### New File: `assets/js/quick-view-modal.js`

```javascript
/**
 * Quick View Modal - Service Preview
 * Allows users to quickly preview service details without navigating away
 */

(function() {
    'use strict';
    
    let currentServiceId = null;
    let servicesData = null;
    
    /**
     * Initialize Quick View System
     */
    function initQuickView() {
        console.log('[Quick View] Initializing...');
        
        // Load services data
        loadServicesData();
        
        // Add event delegation for quick view buttons
        document.addEventListener('click', function(e) {
            const btn = e.target.closest('.btn-quick-view');
            if (btn) {
                e.preventDefault();
                e.stopPropagation();
                const serviceId = btn.dataset.serviceId;
                openQuickView(serviceId);
            }
        });
        
        // Close on Escape key
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape') {
                closeQuickView();
            }
        });
        
        console.log('[Quick View] ✅ Initialized');
    }
    
    /**
     * Load services data from JSON
     */
    async function loadServicesData() {
        try {
            const baseUrl = window.BASE_URL || '';
            const response = await fetch(`${baseUrl}/assets/data/services.json`);
            const data = await response.json();
            servicesData = data;
            console.log('[Quick View] Services data loaded:', data.services.length, 'services');
        } catch (error) {
            console.error('[Quick View] Error loading services:', error);
        }
    }
    
    /**
     * Open Quick View Modal
     */
    async function openQuickView(serviceId) {
        console.log('[Quick View] Opening for service:', serviceId);
        currentServiceId = serviceId;
        
        const modal = document.getElementById('quickViewModal');
        if (!modal) {
            console.error('[Quick View] Modal not found');
            return;
        }
        
        // Show modal with loading state
        modal.style.display = 'flex';
        showLoading();
        
        // Fetch service data
        if (!servicesData) {
            await loadServicesData();
        }
        
        const service = servicesData.services.find(s => s.id === serviceId);
        if (!service) {
            console.error('[Quick View] Service not found:', serviceId);
            closeQuickView();
            return;
        }
        
        // Render service data
        renderQuickView(service);
        
        // Prevent body scroll
        document.body.style.overflow = 'hidden';
    }
    
    /**
     * Show loading state
     */
    function showLoading() {
        const loading = document.querySelector('.quick-view-loading');
        const content = document.querySelector('.quick-view-content');
        if (loading) loading.style.display = 'block';
        if (content) content.style.display = 'none';
    }
    
    /**
     * Render Quick View with service data
     */
    function renderQuickView(service) {
        const lang = getCurrentLanguage();
        
        // Get category info
        const category = servicesData.categories.find(c => c.id === service.categoryId);
        const categoryName = category ? (category.name[lang] || category.name.vi) : '';
        
        // Service name
        const serviceName = service.name[lang] || service.name.vi;
        
        // Description (truncate to 200 chars for quick view)
        const description = service.description[lang] || service.description.vi;
        const shortDesc = description.length > 200 
            ? description.substring(0, 200) + '...' 
            : description;
        
        // Price
        const price = formatPrice(service.price, service.isFree, lang);
        
        // Duration
        const duration = typeof service.duration === 'number'
            ? `${service.duration} ${lang === 'vi' ? 'phút' : 'min'}`
            : service.duration;
        
        // Image
        const imageUrl = service.image || (category ? category.image : '/assets/images/placeholder.jpg');
        
        // Update DOM
        document.querySelector('.quick-view-header .service-category').textContent = categoryName;
        document.querySelector('.quick-view-header .service-name').textContent = serviceName;
        document.querySelector('.quick-view-gallery img').src = imageUrl;
        document.querySelector('.quick-view-gallery img').alt = serviceName;
        document.querySelector('.info-item .value.price').textContent = price;
        document.querySelector('.info-item .value.duration').textContent = duration;
        document.querySelector('.service-description').textContent = shortDesc;
        
        // Highlights
        const highlightsList = document.querySelector('.highlights-list');
        if (service.highlights && service.highlights.length > 0) {
            highlightsList.innerHTML = service.highlights
                .slice(0, 5) // Show max 5 highlights
                .map(h => `<li>${h[lang] || h.vi}</li>`)
                .join('');
        } else {
            highlightsList.innerHTML = '<li>Chuyên gia tư vấn 1-1</li><li>Công nghệ hiện đại</li><li>Bảo hành dài hạn</li>';
        }
        
        // Full details link
        document.querySelector('.full-details-link').href = `/services/${service.id}.html`;
        
        // Hide loading, show content
        document.querySelector('.quick-view-loading').style.display = 'none';
        document.querySelector('.quick-view-content').style.display = 'block';
    }
    
    /**
     * Close Quick View Modal
     */
    function closeQuickView() {
        const modal = document.getElementById('quickViewModal');
        if (modal) {
            modal.style.display = 'none';
            currentServiceId = null;
        }
        
        // Restore body scroll
        document.body.style.overflow = '';
    }
    
    /**
     * Book from Quick View
     */
    function bookFromQuickView() {
        if (currentServiceId && typeof window.openBookingModalWithService === 'function') {
            closeQuickView();
            window.openBookingModalWithService(currentServiceId);
        }
    }
    
    /**
     * Get current language
     */
    function getCurrentLanguage() {
        if (window.i18n && window.i18n.getLanguage) {
            return window.i18n.getLanguage();
        }
        return localStorage.getItem('ivy_language') || 'vi';
    }
    
    /**
     * Format price
     */
    function formatPrice(price, isFree, lang = 'vi') {
        if (isFree) return lang === 'vi' ? 'Miễn Phí' : 'Free';
        if (!price || price === 0) return lang === 'vi' ? 'Liên hệ' : 'Contact';
        
        if (typeof price === 'object') {
            if (price.from) {
                return `${lang === 'vi' ? 'Từ' : 'From'} $${price.from.toLocaleString('en-CA')}`;
            }
        }
        
        return `$${price.toLocaleString('en-CA')} CAD`;
    }
    
    // Export functions to window
    window.openQuickView = openQuickView;
    window.closeQuickView = closeQuickView;
    window.bookFromQuickView = bookFromQuickView;
    
    // Auto-initialize
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initQuickView);
    } else {
        initQuickView();
    }
})();
```

---

## ✅ Implementation Checklist

### Phase 1: Create Modal Component
- [ ] Create `components/service-quick-view-modal.html`
- [ ] Create `assets/js/quick-view-modal.js`
- [ ] Add modal to all pages that need it:
  - [ ] `pricing.html`
  - [ ] `services-search.html`
  - [ ] `services.html`

### Phase 2: Update Service Cards

#### A. Pricing Page (`pricing-list.js`)
- [ ] Add Quick View button to `renderServiceCard()` (grid view)
- [ ] Add Quick View button to `renderServiceListItem()` (list view)
- [ ] Update card footer HTML structure
- [ ] Test button visibility in both view modes

#### B. Services Search (`service-filter.js`)
- [ ] Add Quick View button to `renderServiceCard()`
- [ ] Update `service-card-footer` structure
- [ ] Add event listeners for quick view buttons
- [ ] Test across all 3 view modes (grid, list, card)

#### C. Services Tabs
- [ ] Verify search tab uses `service-filter.js` (shared)
- [ ] Verify pricing tab uses `pricing-list.js` (shared)
- [ ] Test deep linking to tabs with quick view

### Phase 3: Styling & Responsive
- [ ] Add Quick View button styles to `ivy-components.css`
- [ ] Mobile: Icon-only version (< 768px)
- [ ] Tablet: Icon + Text (768px - 1024px)
- [ ] Desktop: Full button (> 1024px)
- [ ] Dark mode support
- [ ] Test on all breakpoints

### Phase 4: Testing
- [ ] Test modal open/close animations
- [ ] Test keyboard navigation (Escape to close)
- [ ] Test loading states
- [ ] Test with missing service data
- [ ] Test booking from quick view
- [ ] Test link to full details page
- [ ] Cross-browser testing (Chrome, Firefox, Safari, Edge)
- [ ] Mobile device testing (iOS, Android)

### Phase 5: Accessibility
- [ ] Add ARIA labels to Quick View buttons
- [ ] Add role="dialog" to modal
- [ ] Focus trap inside modal
- [ ] Screen reader announcements
- [ ] Keyboard accessibility (Tab, Shift+Tab, Escape)

---

## 📦 Files to Create/Modify

### New Files (2)
1. `components/service-quick-view-modal.html` - Modal component
2. `assets/js/quick-view-modal.js` - Modal logic

### Files to Modify (7)
1. `pricing.html` - Add modal include
2. `services-search.html` - Add modal include
3. `services.html` - Add modal include
4. `assets/js/pricing-list.js` - Add Quick View button to cards
5. `assets/js/service-filter.js` - Add Quick View button to cards
6. `assets/css/ivy-components.css` - Add Quick View button styles
7. `components/services/service-search-filter.html` - Update card footer CSS

---

## 🎯 Expected Outcome

**User Flow:**
1. User browses services on pricing/search pages
2. User clicks "Quick View" (visibility icon)
3. Modal slides up with service preview:
   - Image
   - Price & Duration
   - Short description
   - Key highlights
   - 2 CTAs: "Xem Chi Tiết" + "Đặt Lịch"
4. User can:
   - Close modal (click overlay, X button, or Escape)
   - View full details (navigate to service page)
   - Book service (open booking modal)

**Benefits:**
- ✅ Faster service preview (no page navigation)
- ✅ Better UX for comparison shopping
- ✅ Reduced bounce rate
- ✅ Higher conversion (easier booking flow)
- ✅ Mobile-friendly (less scrolling)

---

## 🚀 Priority

**HIGH PRIORITY** - Implement after completing "Coming Soon" pages

**Estimated Time:**
- Component creation: 2 hours
- Integration: 3 hours
- Testing & polish: 2 hours
- **Total: ~7 hours**

---

**Last Updated:** January 2025  
**Status:** 📋 Planning - Ready for Implementation

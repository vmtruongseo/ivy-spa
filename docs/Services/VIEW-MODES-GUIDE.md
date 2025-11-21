# Services View Modes - Grid / List / Card

## Overview

IVY Beauty & Spa có **3 view modes** cho service listing:
1. **Grid View** - Compact 3-column cards
2. **List View** - Horizontal 1-column cards
3. **Card View** - Glassmorphism overlay 3-column

---

## Grid View (Default)

### Layout:
- **Desktop (>1024px):** 3 columns
- **Tablet (640-1024px):** 2 columns  
- **Mobile (<640px):** 1 column

### Structure:

```html
<div class="service-grid-card">
    <div class="service-grid-image">
        <img src="..." alt="...">
    </div>
    <div class="service-grid-content">
        <div class="service-grid-category">
            <span class="material-icons">spa</span>
            Chăm Sóc Da
        </div>
        <h3 class="service-grid-title">Điều Trị Mụn</h3>
        <p class="service-grid-description">...</p>
        <div class="service-grid-meta">
            <div class="service-grid-price">500,000₫</div>
            <div class="service-grid-duration">
                <span class="material-icons">schedule</span>
                60 phút
            </div>
        </div>
    </div>
</div>
```

### CSS:

```css
.services-grid.view-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 24px;
}

.service-grid-card {
    background: white;
    border-radius: 12px;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
    transition: all 0.3s ease;
}

.service-grid-card:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 24px rgba(10, 186, 181, 0.15);
}

.service-grid-image {
    padding-top: 66.67%; /* 3:2 aspect ratio */
    position: relative;
    overflow: hidden;
}

.service-grid-image img {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
}
```

### Features:
- ✅ 3:2 aspect ratio images
- ✅ Hover lift effect (-4px)
- ✅ Category badge với icon
- ✅ 2-line description ellipsis
- ✅ Price + duration metadata

---

## List View

### Layout:
- **Desktop (>1024px):** 280px image + flexible content
- **Tablet (640-1024px):** 220px image + content
- **Mobile (<640px):** Stacked vertical

### Structure:

```html
<div class="service-list-card">
    <div class="service-list-image">
        <img src="..." alt="...">
    </div>
    <div class="service-list-content">
        <div class="service-list-header">
            <div class="service-list-category">...</div>
            <h3 class="service-list-title">...</h3>
        </div>
        <p class="service-list-description">...</p>
        <div class="service-list-footer">
            <div class="service-list-meta">
                <div class="service-list-price">...</div>
                <div class="service-list-duration">...</div>
            </div>
            <button class="service-list-btn">
                <span class="material-icons">arrow_forward</span>
            </button>
        </div>
    </div>
</div>
```

### CSS:

```css
.services-grid.view-list {
    grid-template-columns: 1fr;
}

.service-list-card {
    display: grid;
    grid-template-columns: 280px 1fr;
    gap: 24px;
    background: white;
    border-radius: 12px;
}

.service-list-card:hover {
    transform: translateX(8px);
}

.service-list-image {
    min-height: 220px;
    overflow: hidden;
}

.service-list-content {
    padding: 24px 24px 24px 0;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
}

.service-list-description {
    -webkit-line-clamp: 3; /* 3 lines */
    -webkit-box-orient: vertical;
    overflow: hidden;
}
```

### Features:
- ✅ Horizontal card layout
- ✅ Hover slide right effect (+8px)
- ✅ 3-line description visible
- ✅ Arrow button for navigation
- ✅ More space for content

---

## Card View (Glassmorphism)

### Layout:
- **Desktop (>1024px):** 3 columns, 400px height
- **Tablet (640-1024px):** 2 columns, 400px height
- **Mobile (<640px):** 1 column, 320px height

### Structure:

```html
<div class="service-card-overlay">
    <div class="service-card-image">
        <img src="..." alt="...">
    </div>
    <div class="service-card-content">
        <div class="service-card-badge">
            <span class="material-icons">spa</span>
        </div>
        <div class="service-card-info">
            <div class="service-card-category">Chăm Sóc Da</div>
            <h3 class="service-card-title">Điều Trị Mụn</h3>
            <div class="service-card-price">500,000₫</div>
            <p class="service-card-description">...</p>
        </div>
    </div>
</div>
```

### CSS:

```css
.services-grid.view-card {
    grid-template-columns: repeat(3, 1fr);
}

.service-card-overlay {
    position: relative;
    height: 400px;
    border-radius: 16px;
    overflow: hidden;
}

.service-card-image {
    position: absolute;
    width: 100%;
    height: 100%;
    z-index: 1;
}

.service-card-image img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: all 0.5s ease;
}

.service-card-overlay:hover .service-card-image img {
    transform: scale(1.08);
    filter: blur(4px) brightness(0.85);
}

.service-card-content {
    position: absolute;
    bottom: 0;
    height: 120px;
    background: rgba(255, 250, 251, 0.85);
    backdrop-filter: blur(24px) saturate(180%);
    transition: all 0.7s cubic-bezier(0.25, 0.46, 0.45, 0.94);
    z-index: 2;
}

.service-card-overlay:hover .service-card-content {
    height: 100%;
    background: rgba(255, 250, 251, 0.95);
    backdrop-filter: blur(32px) saturate(200%);
}

.service-card-description {
    opacity: 0;
    max-height: 0;
    transition: opacity 0.5s ease 0.2s, max-height 0.5s ease;
}

.service-card-overlay:hover .service-card-description {
    opacity: 1;
    max-height: 200px;
}
```

### Features:
- ✅ Image background (full height)
- ✅ Glassmorphism overlay (blur + saturation)
- ✅ Height expansion on hover (120px → 100%)
- ✅ Description fade-in on hover (opacity 0 → 1)
- ✅ Image blur + zoom effect
- ✅ Category badge (top-right corner)

---

## View Mode Toggle

```html
<div class="view-mode-toggle">
    <button class="view-toggle-btn active" data-view="grid">
        <span class="material-icons">grid_view</span>
    </button>
    <button class="view-toggle-btn" data-view="list">
        <span class="material-icons">view_list</span>
    </button>
    <button class="view-toggle-btn" data-view="card">
        <span class="material-icons">view_module</span>
    </button>
</div>
```

### JavaScript:

```javascript
viewToggleBtns.forEach(btn => {
    btn.addEventListener('click', function() {
        viewToggleBtns.forEach(b => b.classList.remove('active'));
        this.classList.add('active');
        
        currentView = this.dataset.view;
        servicesGrid.className = `services-grid view-${currentView}`;
        renderServices();
    });
});
```

---

## Responsive Breakpoints

```css
/* Desktop: 3 columns */
@media (min-width: 1024px) {
    .view-grid, .view-card {
        grid-template-columns: repeat(3, 1fr);
    }
}

/* Tablet: 2 columns */
@media (max-width: 1024px) {
    .view-grid, .view-card {
        grid-template-columns: repeat(2, 1fr);
    }
}

/* Mobile: 1 column */
@media (max-width: 640px) {
    .view-grid, .view-card, .view-list {
        grid-template-columns: 1fr;
    }
}
```

---

## Comparison Matrix

| Feature | Grid View | List View | Card View |
|---------|-----------|-----------|-----------|
| **Layout** | Compact 3-col | Horizontal 1-col | Glassmorphism 3-col |
| **Image** | 3:2 ratio, 200px | Full height, 280px | Full height, 400px |
| **Title** | Always visible | Always visible | Always visible |
| **Description** | 2 lines ellipsis | 3 lines ellipsis | Hidden → hover reveal |
| **Meta** | Price + duration | Price + duration | Price only (visible) |
| **Hover Effect** | Lift -4px | Slide +8px | Expand + blur |
| **Best For** | Quick scanning | Detailed reading | Visual browsing |
| **Mobile** | 1 column | Vertical stack | 1 column |

---

## Glassmorphism Pattern

### ❌ WRONG (Color Contrast Failure):

```css
background: #0ABAB5; /* Tiffany Blue */
color: white; /* Contrast 2.1:1 - WCAG FAIL */
```

### ✅ CORRECT (WCAG AA Pass):

```css
/* Light background glassmorphism */
background: rgba(255, 250, 251, 0.85);
backdrop-filter: blur(24px) saturate(180%);
color: #2B2C28; /* Dark text - Contrast >7:1 */

/* On hover - increase opacity */
background: rgba(255, 250, 251, 0.95);
backdrop-filter: blur(32px) saturate(200%);
```

---

## Reusable Pattern

Các components sử dụng pattern tương tự:
1. **Best Seller Carousel** - Card view glassmorphism
2. **Certificates Carousel** - Card view glassmorphism
3. **Services Listing** - Grid/List/Card views
4. **Service Search Filter** - Grid/List/Card views

### Shared CSS Variables:

```css
:root {
    --card-overlay-bg: rgba(255, 250, 251, 0.85);
    --card-overlay-bg-hover: rgba(255, 250, 251, 0.95);
    --card-blur: blur(24px) saturate(180%);
    --card-blur-hover: blur(32px) saturate(200%);
    --card-transition: all 0.7s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}
```

---

## Performance Optimization

### 1. Lazy Load Images

```html
<img src="..." alt="..." loading="lazy">
```

### 2. Use `will-change` for Animations

```css
.service-card-content {
    will-change: height, background;
}
```

### 3. Debounce View Mode Toggle

```javascript
let debounceTimer;
function switchView(view) {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
        currentView = view;
        renderServices();
    }, 150);
}
```

### 4. Virtual Scrolling (Future Enhancement)

Nếu có >500 services, implement virtual scrolling với `IntersectionObserver`.

---

## Dark Theme Support

```css
[data-theme="dark"] .service-grid-card,
[data-theme="dark"] .service-list-card {
    background: rgba(232, 230, 227, 0.05);
}

[data-theme="dark"] .service-card-content {
    background: rgba(26, 26, 26, 0.85);
    border-top-color: rgba(232, 230, 227, 0.1);
}

[data-theme="dark"] .service-card-overlay:hover .service-card-content {
    background: rgba(26, 26, 26, 0.95);
}
```

---

## Files Reference

```
Website/
├── components/
│   └── services/
│       └── services-listing-grid.html
├── assets/
│   ├── js/
│   │   └── services-listing.js
│   └── css/
│       └── services-listing-views.css
```

---

## Testing Checklist

- [ ] Grid view: 3/2/1 columns responsive
- [ ] List view: Horizontal layout on desktop, vertical on mobile
- [ ] Card view: Glassmorphism overlay, hover expansion
- [ ] Description hidden until hover (card view)
- [ ] Image blur + zoom on hover (card view)
- [ ] Category icons display correctly
- [ ] Price formatting (VND with commas)
- [ ] View mode toggle buttons work
- [ ] Dark theme colors correct
- [ ] Accessibility: keyboard navigation
- [ ] Performance: lazy load images

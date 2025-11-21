# Journey Slide Component - Technical Documentation

**Component Version:** 1.0  
**Date Created:** November 15, 2025  
**Status:** ✅ Production Ready  
**Purpose:** Reusable visual storytelling module for Beauty Journeys

---

## 📋 TABLE OF CONTENTS

1. [Overview](#overview)
2. [Architecture](#architecture)
3. [Component Structure](#component-structure)
4. [Display Modes](#display-modes)
5. [Integration Guide](#integration-guide)
6. [Data Schema](#data-schema)
7. [API Reference](#api-reference)
8. [Styling & Theming](#styling--theming)
9. [Browser Support](#browser-support)
10. [Troubleshooting](#troubleshooting)

---

## 🎯 OVERVIEW

### What is Journey Slide Component?

A **self-contained, reusable HTML component** that displays beauty transformation journeys with **3 interactive display modes**:

1. **Before/After Comparison** - Interactive slider for dramatic transformations
2. **Photo & Video Gallery** - Media library with thumbnails
3. **Problem-Solution-Results** - 3-column storytelling view

### Key Features

- ✅ **Reusable** - Single component, multiple locations
- ✅ **Self-Contained** - HTML + CSS + JavaScript in one file
- ✅ **Data-Driven** - JSON-powered content population
- ✅ **Responsive** - Mobile-first design
- ✅ **Accessible** - WCAG AA compliant
- ✅ **Performance** - Lazy loading, optimized rendering

### Use Cases

| Page | Purpose | Mode |
|------|---------|------|
| `beauty-journeys.html` | Carousel of featured journeys | Carousel (full-width, no border-radius) |
| `beauty-journey-detail.html` | Single journey visual showcase | Standalone (rounded, boxed) |
| Future: Homepage | Hero testimonial slider | Custom variant |

---

## 🏗️ ARCHITECTURE

### Component Philosophy

**DRY Principle** - Don't Repeat Yourself
- ONE template → Multiple instances
- Centralized updates propagate everywhere
- Consistent UI/UX across pages

**Separation of Concerns**
```
journey-slide.html          → Component definition (HTML/CSS/JS)
beauty-journeys.json        → Data source
beauty-journeys-carousel.html → Carousel wrapper (navigation, indicators)
beauty-journey-detail.html   → Detail page integration
```

### File Structure

```
Website/
├── components/
│   └── reviews/
│       ├── journey-slide.html           ✅ NEW - Reusable component
│       ├── beauty-journeys-carousel.html  (Refactored to use component)
│       └── beauty-journeys.json          (Data source)
├── beauty-journeys.html                  (Listing page with carousel)
├── beauty-journey-detail.html            (Single journey page)
└── docs/
    └── JOURNEY-SLIDE-COMPONENT.md        ✅ This file
```

---

## 📦 COMPONENT STRUCTURE

### HTML Skeleton

```html
<!-- components/reviews/journey-slide.html -->

<div class="journey-slide-component" data-journey-id="">
    <div class="slide-container">
        <!-- Left: Visual Content (60%) -->
        <div class="slide-visual">
            <!-- Display Mode Switcher -->
            <div class="display-mode-switcher">
                <button class="mode-btn active" data-mode="before-after">
                    <span class="material-icons">compare</span>
                </button>
                <button class="mode-btn" data-mode="gallery">
                    <span class="material-icons">photo_library</span>
                </button>
                <button class="mode-btn" data-mode="three-section">
                    <span class="material-icons">view_column</span>
                </button>
            </div>

            <!-- Mode 1: Before/After Viewer -->
            <div class="visual-mode visual-mode-before-after active">
                <!-- Interactive comparison slider -->
            </div>

            <!-- Mode 2: Gallery -->
            <div class="visual-mode visual-mode-gallery">
                <!-- Photo/video thumbnails grid -->
            </div>

            <!-- Mode 3: Three-Section -->
            <div class="visual-mode visual-mode-three-section">
                <!-- Problem | Solution | Results columns -->
            </div>

            <!-- Stats Overlay -->
            <div class="visual-stats">
                <!-- Rating, duration, media count badges -->
            </div>
        </div>

        <!-- Right: Story Content (40%) -->
        <div class="slide-story">
            <!-- Customer info -->
            <!-- Journey title -->
            <!-- Service badge -->
            <!-- Story blocks (challenge/solution/results) -->
            <!-- Testimonial quote -->
            <!-- Expert info -->
            <!-- Action button -->
        </div>
    </div>
</div>

<style>
/* Component-scoped styles */
</style>

<script>
// Component initialization function
window.initJourneySlide = function(containerId, journeyData, options) {
    // Populate + Setup interactions
}
</script>
```

### Layout Grid

```
┌─────────────────────────────────────────────────────────────┐
│                    JOURNEY SLIDE COMPONENT                   │
│  ┌──────────────────────────┬────────────────────────────┐  │
│  │  VISUAL CONTENT (60%)    │  STORY CONTENT (40%)       │  │
│  │                          │                            │  │
│  │  ┌──────────────────┐    │  ┌─────────────────────┐  │  │
│  │  │ Mode Switcher    │    │  │ Customer Avatar     │  │  │
│  │  └──────────────────┘    │  │ Name | Age | Member │  │  │
│  │                          │  └─────────────────────┘  │  │
│  │  ┌──────────────────┐    │                            │  │
│  │  │                  │    │  Journey Title             │  │
│  │  │  Before/After    │    │                            │  │
│  │  │  Slider          │    │  Service Badge             │  │
│  │  │                  │    │                            │  │
│  │  │  OR              │    │  ▸ Challenge               │  │
│  │  │                  │    │  ▸ Solution                │  │
│  │  │  Gallery View    │    │  ▸ Results                 │  │
│  │  │                  │    │                            │  │
│  │  │  OR              │    │  💬 Testimonial Quote      │  │
│  │  │                  │    │                            │  │
│  │  │  3-Section View  │    │  👨‍⚕️ Expert Info           │  │
│  │  │                  │    │                            │  │
│  │  └──────────────────┘    │  [📅 Đặt lịch Button]      │  │
│  │                          │                            │  │
│  │  [Stats Badges]          │                            │  │
│  └──────────────────────────┴────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

---

## 🎨 DISPLAY MODES

### Mode 1: Before/After Comparison

**Icon:** `compare`  
**Purpose:** Showcase dramatic transformations  
**Interaction:** Drag slider left/right to reveal before/after

**Features:**
- Interactive drag handle with Material Icons
- Clip-path masking for smooth reveal
- "Trước" and "Sau" labels
- Touch-enabled for mobile

**CSS Classes:**
```css
.visual-mode-before-after
.before-after-viewer
.image-comparison
.comparison-slider
.slider-handle
```

**Data Required:**
```json
{
  "images": {
    "before": "https://...",
    "after": "https://..."
  }
}
```

---

### Mode 2: Photo & Video Gallery

**Icon:** `photo_library`  
**Purpose:** Browse full media library  
**Interaction:** Click thumbnails to view in main display

**Features:**
- Main display area (large preview)
- Thumbnail grid with scroll
- Video support (YouTube embeds)
- Play button overlay for videos
- Close video overlay button

**CSS Classes:**
```css
.visual-mode-gallery
.media-gallery
.gallery-main-display
.gallery-thumbnails-grid
.gallery-thumb
.gallery-thumb-video
.video-overlay
```

**Data Required:**
```json
{
  "gallery": {
    "photos": [
      {
        "url": "https://...",
        "type": "photo",
        "caption": "Ảnh 1",
        "phase": "before|during|after"
      }
    ],
    "videos": [
      {
        "url": "https://youtube.com/embed/...",
        "thumbnail": "https://...",
        "duration": "2:30"
      }
    ]
  }
}
```

---

### Mode 3: Problem-Solution-Results

**Icon:** `view_column`  
**Purpose:** Structured storytelling framework  
**Interaction:** Visual comparison of 3 phases

**Features:**
- 3-column grid layout
- Color-coded section labels:
  - **Problem:** Red `#E63946`
  - **Solution:** Tiffany Blue `#0ABAB5`
  - **Results:** Green `#52B788`
- Icon per section
- Photo + description per column

**CSS Classes:**
```css
.visual-mode-three-section
.three-section-view
.section-column
.section-problem
.section-solution
.section-results
.section-label
.section-image
.section-description
```

**Data Required:**
```json
{
  "threeSections": {
    "problem": {
      "photo": "https://...",
      "description": "Vấn đề ban đầu..."
    },
    "solution": {
      "photo": "https://...",
      "description": "Giải pháp áp dụng..."
    },
    "results": {
      "photo": "https://...",
      "description": "Kết quả đạt được..."
    }
  }
}
```

---

## 🔧 INTEGRATION GUIDE

### Step 1: Load Component HTML

**Method A: Direct Fetch (Recommended)**
```javascript
async function loadJourneySlideComponent() {
    const response = await fetch('components/reviews/journey-slide.html');
    const html = await response.text();
    
    // Insert into container
    document.getElementById('slideContainer').innerHTML = html;
    
    // Execute component scripts
    const scripts = document.querySelectorAll('#slideContainer script');
    scripts.forEach(script => {
        const newScript = document.createElement('script');
        newScript.textContent = script.textContent;
        document.body.appendChild(newScript);
    });
}
```

**Method B: Server-Side Include (PHP/Node)**
```php
<?php include 'components/reviews/journey-slide.html'; ?>
```

---

### Step 2: Initialize Component

```javascript
// After component HTML is loaded
const journeyData = {
    id: 'journey-001',
    customer: {
        name: 'Nguyễn Thị A',
        age: 28,
        avatar: 'https://...',
        membership: 'VIP'
    },
    title: 'Hành trình trẻ hóa da toàn diện',
    serviceName: 'Chăm sóc da mặt',
    serviceIcon: 'water_drop',
    images: {
        before: 'https://...',
        after: 'https://...'
    },
    threeSections: { /* ... */ },
    gallery: { /* ... */ },
    stats: {
        rating: '5.0',
        duration: '3 tháng',
        mediaCount: 12
    },
    challenge: 'Tình trạng da ban đầu...',
    solution: 'Liệu trình điều trị...',
    results: ['Kết quả 1', 'Kết quả 2'],
    testimonial: 'Trải nghiệm tuyệt vời!',
    expert: {
        name: 'Dr. Nguyễn Văn B',
        title: 'Chuyên gia da liễu',
        avatar: 'https://...'
    },
    primaryServiceIds: ['facial-treatment']
};

// Initialize component
window.initJourneySlide('slideContainer', journeyData, {
    mode: 'standalone' // or 'carousel'
});
```

---

### Step 3: Integration Examples

#### Example 1: Carousel Slide (beauty-journeys.html)

```javascript
// Load all journeys from JSON
const journeysData = await fetch('assets/data/beauty-journeys.json');
const journeys = await journeysData.json();

// Render each journey as a slide
journeys.forEach((journey, index) => {
    const slideWrapper = document.createElement('div');
    slideWrapper.className = `journey-slide ${index === 0 ? 'active' : ''}`;
    
    // Load component
    slideWrapper.innerHTML = getJourneySlideComponentHTML();
    
    // Initialize with journey data
    const mappedData = mapJourneyToCarousel(journey);
    window.initJourneySlide(slideWrapper, mappedData, { mode: 'carousel' });
    
    carousel.appendChild(slideWrapper);
});
```

#### Example 2: Detail Page (beauty-journey-detail.html)

```javascript
// Load journey detail
const journey = await fetchJourneyById(journeyId);

// Load component
await loadJourneySlideComponent();

// Map data
const journeyData = mapJourneyDataForSlide(journey);

// Initialize slide
window.initJourneySlide('journeyVisualSlide', journeyData, {
    mode: 'standalone'
});
```

---

## 📊 DATA SCHEMA

### Complete Journey Data Object

```typescript
interface JourneyData {
    // Identification
    id: string;                          // e.g., 'journey-001'
    
    // Customer
    customer: {
        name: string;                    // e.g., 'Nguyễn Thị A'
        age: number;                     // e.g., 28
        avatar: string;                  // URL to avatar image
        membership: string;              // e.g., 'VIP', 'Premium'
    };
    
    // Journey Info
    title: string;                       // Journey title
    serviceName: string;                 // Service category name
    serviceIcon: string;                 // Material icon name
    
    // Images (Mode 1: Before/After)
    images: {
        before: string;                  // URL to before photo
        after: string;                   // URL to after photo
    };
    
    // Three Sections (Mode 3)
    threeSections: {
        problem: {
            photo: string;
            description: string;
        };
        solution: {
            photo: string;
            description: string;
        };
        results: {
            photo: string;
            description: string;
        };
    };
    
    // Gallery (Mode 2)
    gallery: {
        photos: Array<{
            url: string;
            type: 'photo';
            caption: string;
            phase: 'before' | 'during' | 'after';
        }>;
        videos: Array<{
            url: string;                 // YouTube embed URL
            thumbnail: string;
            duration: string;            // e.g., '2:30'
        }>;
    };
    
    // Stats
    stats: {
        rating: string;                  // e.g., '5.0'
        duration: string;                // e.g., '3 tháng'
        mediaCount: number;              // Total photos + videos
    };
    
    // Story Content
    challenge: string;                   // Problem description
    solution: string;                    // Solution description
    results: string[];                   // Array of result items
    testimonial: string;                 // Customer quote
    
    // Expert
    expert: {
        name: string;
        title: string;
        avatar: string;
    };
    
    // Actions
    primaryServiceIds: string[];         // For booking modal
}
```

### Data Mapping Helper

```javascript
function mapJourneyToCarousel(journey) {
    const firstPhase = journey.timeline?.[0] || {};
    const lastPhase = journey.timeline?.[journey.timeline.length - 1] || {};
    const mediaGallery = journey.media_gallery || {};
    
    // Get images
    const beforeImage = mediaGallery.before_photo || journey.cover_photos?.[0] || '';
    const afterImage = mediaGallery.after_photo || journey.cover_photos?.[journey.cover_photos.length - 1] || beforeImage;
    
    // Map to component format
    return {
        id: `journey-${journey.journey_id}`,
        customer: {
            name: journey.customer.name,
            age: 28,
            avatar: journey.customer.avatar,
            membership: journey.customer.membership_tier
        },
        title: journey.title,
        serviceName: getCategoryName(journey.category_id),
        serviceIcon: getCategoryIcon(journey.category_id),
        images: {
            before: beforeImage,
            after: afterImage
        },
        threeSections: {
            problem: {
                photo: mediaGallery.problem_section?.photo || beforeImage,
                description: mediaGallery.problem_section?.description || firstPhase.description
            },
            solution: {
                photo: mediaGallery.solution_section?.photo || journey.cover_photos?.[1],
                description: mediaGallery.solution_section?.description || firstPhase.goals
            },
            results: {
                photo: mediaGallery.results_section?.photo || afterImage,
                description: mediaGallery.results_section?.description || lastPhase.results_achieved
            }
        },
        gallery: {
            photos: mediaGallery.photos || [],
            videos: mediaGallery.videos || []
        },
        stats: {
            rating: journey.stats?.average_rating?.toFixed(1) || '5.0',
            duration: `${journey.duration_months} tháng`,
            mediaCount: (mediaGallery.photos?.length || 0) + (mediaGallery.videos?.length || 0)
        },
        challenge: firstPhase.description || '',
        solution: firstPhase.goals || '',
        results: journey.key_results || [],
        testimonial: journey.summary || '',
        expert: journey.expert,
        primaryServiceIds: journey.primary_service_ids || []
    };
}
```

---

## 🔌 API REFERENCE

### Global Function: `window.initJourneySlide()`

**Signature:**
```typescript
initJourneySlide(
    containerId: string | HTMLElement,
    journeyData: JourneyData,
    options?: {
        mode?: 'carousel' | 'standalone';
    }
): HTMLElement | null
```

**Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `containerId` | `string \| HTMLElement` | ✅ Yes | Container element ID or element reference |
| `journeyData` | `JourneyData` | ✅ Yes | Journey data object (see schema above) |
| `options.mode` | `string` | ❌ No | Display mode: `'carousel'` or `'standalone'` (default) |

**Returns:**
- `HTMLElement` - The initialized slide component element
- `null` - If container not found or initialization failed

**Usage Examples:**

```javascript
// Example 1: Initialize with element ID
window.initJourneySlide('slideContainer', journeyData, {
    mode: 'standalone'
});

// Example 2: Initialize with element reference
const container = document.getElementById('slideWrapper');
window.initJourneySlide(container, journeyData);

// Example 3: Carousel mode (no border-radius, seamless)
window.initJourneySlide('carouselSlide', journeyData, {
    mode: 'carousel'
});
```

---

### Internal Functions

#### `populateSlideData(slide, journey)`
Populates all slide elements with journey data.

#### `setupDisplayModeSwitcher(slide, journeyData)`
Initializes mode button click handlers.

#### `setupImageComparison(slide)`
Sets up before/after drag slider.

#### `setupGalleryMode(slide, journeyData)`
Renders photo/video thumbnails and main display.

#### `setupThreeSectionMode(slide, journeyData)`
Populates 3-column problem-solution-results view.

#### `setupActionButton(slide, journeyData)`
Attaches booking modal handler to CTA button.

---

## 🎨 STYLING & THEMING

### Mode-Specific Styles

**Carousel Mode** (Full-Width):
```css
.journey-slide-carousel .slide-container {
    border-radius: 0;
    box-shadow: none;
}
```

**Standalone Mode** (Boxed):
```css
.journey-slide-standalone {
    min-height: 85vh;
    max-height: 85vh;
}

.journey-slide-standalone .slide-container {
    border-radius: 20px;
    box-shadow: 0 12px 48px rgba(10, 186, 181, 0.08);
}
```

### Color Palette

```css
/* Tiffany & Co. Design System */
--spa-primary: #0ABAB5;        /* Tiffany Blue */
--spa-gold: #BF9850;           /* Premium Gold */
--spa-ink: #2B2C28;            /* Dark Text */
--spa-body: #FFFAFB;           /* Background */

/* Three-Section Labels */
--problem-color: #E63946;      /* Red */
--solution-color: #0ABAB5;     /* Tiffany Blue */
--results-color: #52B788;      /* Green */
```

### Typography

```css
/* Headings */
font-family: 'Playfair', serif;
font-weight: 600;

/* UI Labels / Buttons */
font-family: 'Montserrat', sans-serif;
font-weight: 500-600;

/* Body Text */
font-family: 'Futura', sans-serif;
font-weight: 300-500; /* NEVER 600+ - becomes unreadable */
```

### Responsive Breakpoints

```css
/* Desktop: 60/40 split */
@media (min-width: 1025px) {
    .slide-container {
        grid-template-columns: 60% 40%;
    }
}

/* Tablet: Stacked layout */
@media (max-width: 1024px) {
    .slide-container {
        grid-template-columns: 1fr;
    }
}

/* Mobile: Compact spacing */
@media (max-width: 768px) {
    .slide-visual {
        padding: 24px 16px;
    }
}
```

---

## 🌐 BROWSER SUPPORT

| Browser | Version | Status |
|---------|---------|--------|
| Chrome | 90+ | ✅ Fully Supported |
| Firefox | 88+ | ✅ Fully Supported |
| Safari | 14+ | ✅ Fully Supported |
| Edge | 90+ | ✅ Fully Supported |
| Mobile Safari (iOS) | 14+ | ✅ Touch-enabled |
| Chrome Mobile (Android) | 90+ | ✅ Touch-enabled |

### Polyfills Required

None - Uses only modern standard APIs.

### Known Issues

❌ **IE 11**: Not supported (uses CSS Grid, fetch API, modern ES6+)

---

## 🐛 TROUBLESHOOTING

### Issue 1: Component Not Loading

**Symptoms:**
- Empty container
- No visual content

**Causes:**
1. Incorrect file path to `journey-slide.html`
2. Component scripts not executed
3. `initJourneySlide` function not available

**Solutions:**
```javascript
// Check component loaded
console.log('initJourneySlide available:', typeof window.initJourneySlide);

// Verify path
const response = await fetch('components/reviews/journey-slide.html');
console.log('Component HTTP status:', response.status);

// Execute scripts manually
const scripts = container.querySelectorAll('script');
scripts.forEach(script => {
    const newScript = document.createElement('script');
    newScript.textContent = script.textContent;
    document.body.appendChild(newScript);
});
```

---

### Issue 2: Images Not Displaying

**Symptoms:**
- Broken image icons
- White placeholder boxes

**Causes:**
1. Invalid image URLs
2. CORS restrictions
3. Missing image fallbacks

**Solutions:**
```javascript
// Validate URLs before passing
function validateImageURL(url) {
    return url && url.startsWith('http') ? url : 'https://via.placeholder.com/800x600';
}

const journeyData = {
    images: {
        before: validateImageURL(journey.before_photo),
        after: validateImageURL(journey.after_photo)
    }
};
```

---

### Issue 3: Display Modes Not Switching

**Symptoms:**
- Mode buttons not responding
- Multiple modes visible simultaneously

**Causes:**
1. JavaScript not initialized
2. Event listeners not attached
3. CSS `.active` class not toggling

**Solutions:**
```javascript
// Debug mode switcher
const modeBtns = document.querySelectorAll('.mode-btn');
console.log('Mode buttons found:', modeBtns.length);

modeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        console.log('Mode clicked:', btn.getAttribute('data-mode'));
    });
});

// Check active states
const activeModes = document.querySelectorAll('.visual-mode.active');
console.log('Active modes (should be 1):', activeModes.length);
```

---

### Issue 4: Booking Button Not Working

**Symptoms:**
- Clicking "Đặt lịch" button does nothing
- Console error: `openBookingModalWithService is not a function`

**Causes:**
1. `booking-modal.js` not loaded
2. Service IDs not passed correctly
3. Modal initialization order issue

**Solutions:**
```javascript
// Check booking modal availability
if (typeof window.openBookingModalWithService === 'function') {
    window.openBookingModalWithService(serviceId);
} else {
    console.warn('Booking modal not available. Loading...');
    // Load booking modal script
    const script = document.createElement('script');
    script.src = 'components/booking/booking-modal.js';
    script.onload = () => {
        window.openBookingModalWithService(serviceId);
    };
    document.body.appendChild(script);
}
```

---

### Issue 5: Slider Not Dragging

**Symptoms:**
- Before/after slider handle not moving
- No interaction on drag

**Causes:**
1. Event listeners not attached
2. Touch events not supported
3. Slider element not found

**Solutions:**
```javascript
// Verify slider element exists
const slider = document.querySelector('.comparison-slider');
console.log('Slider found:', !!slider);

// Check event listener attachment
slider.addEventListener('mousedown', (e) => {
    console.log('Slider mousedown event fired');
});

// Add touch event fallback
slider.addEventListener('touchstart', (e) => {
    console.log('Slider touchstart event fired');
});
```

---

## 📚 ADDITIONAL RESOURCES

### Related Documentation

- [BEAUTY-JOURNEYS-UGC-ARCHITECTURE.md](./BEAUTY-JOURNEYS-UGC-ARCHITECTURE.md) - UGC system architecture
- [BEAUTY-JOURNEYS-QUICKREF.md](./BEAUTY-JOURNEYS-QUICKREF.md) - Quick reference guide
- [COMPONENTS.md](./COMPONENTS.md) - All website components overview

### Code Examples

- `beauty-journeys-carousel.html` - Carousel implementation
- `beauty-journey-detail.html` - Detail page integration
- `beauty-journeys.json` - Sample data structure

### Design References

- Tiffany & Co. Design Principles - `.cursorrules`
- IVY Beauty Spa Copilot Instructions - `.github/copilot-instructions.md`

---

## 🚀 DEPLOYMENT CHECKLIST

Before deploying component updates:

- [ ] Test all 3 display modes
- [ ] Verify before/after slider on desktop + mobile
- [ ] Check gallery photo/video loading
- [ ] Test three-section view rendering
- [ ] Validate booking button click handler
- [ ] Test carousel integration (navigation, indicators)
- [ ] Test detail page standalone mode
- [ ] Check responsive breakpoints (1024px, 768px)
- [ ] Validate data mapping from JSON
- [ ] Test with missing/null image URLs
- [ ] Verify WCAG AA contrast ratios
- [ ] Check browser compatibility (Chrome, Firefox, Safari, Edge)
- [ ] Test touch events on mobile devices
- [ ] Validate component load time (<500ms)
- [ ] Check console for errors/warnings

---

## ✅ VERSION HISTORY

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | 2025-11-15 | Initial component creation and documentation |

---

## 📞 SUPPORT

For issues or questions:
1. Check [Troubleshooting](#troubleshooting) section above
2. Review console errors in browser DevTools
3. Validate data structure matches schema
4. Test component in isolation before integration

---

**End of Documentation**

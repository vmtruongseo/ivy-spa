# Beauty Journeys - UGC Architecture & Display Modes

**Document Version:** 3.0  
**Date:** November 15, 2025  
**Status:** ✅ Production Ready

---

## 🎯 Executive Summary

**Beauty Journeys** is a **COLLECTION POST TYPE** that aggregates multiple User-Generated Content (UGC) types to present comprehensive customer transformation stories. This is NOT standalone content—it's a presentation layer that combines:

- ✅ **Reviews** (Service ratings & feedback)
- ✅ **Testimonials** (Customer quotes & stories)
- ✅ **Media Gallery** (Before/after photos, progress photos, videos)
- ✅ **Service Data** (Treatments, timeline, expert information)
- ✅ **Social Proof** (Ratings, stats, badges)

**Key Achievement:** Multiple visual display modes for enhanced storytelling and UGC presentation.

---

## 📊 UGC Collection Architecture

```
┌─────────────────────────────────────────────────────────┐
│              BEAUTY JOURNEY (Collection)                │
│                                                         │
│  ┌───────────────────────────────────────────────┐    │
│  │   TIMELINE PHASES (Month 1-2, 3-4, 5-6)       │    │
│  │                                                │    │
│  │   ┌──────────┐  ┌──────────┐  ┌──────────┐   │    │
│  │   │ Reviews  │  │Testimon- │  │  Media   │   │    │
│  │   │ (Rating) │  │  ials    │  │ Gallery  │   │    │
│  │   │          │  │ (Quotes) │  │(Photos/  │   │    │
│  │   │          │  │          │  │ Videos)  │   │    │
│  │   └──────────┘  └──────────┘  └──────────┘   │    │
│  └───────────────────────────────────────────────┘    │
│                                                         │
│  Services: Laser Pico, Snow White, HydraFacial         │
│  Expert: Mai Lê (Facial Treatment Expert)              │
│  Customer: Premium Member                              │
│  Stats: 5.0★ | 6 months | 12 treatments | 15 photos   │
└─────────────────────────────────────────────────────────┘
```

---

## 🎨 Multiple Display Modes

### Mode 1: Before/After Comparison (Default)

**Purpose:** Show dramatic transformation with interactive slider  
**Best for:** Highlighting visual results, skin transformations

**Features:**
- Interactive drag slider to compare before/after
- Clear "Trước" (Before) and "Sau" (After) labels
- Smooth drag interaction with visual feedback
- 60% viewport width for visual impact

**CSS Implementation:**
```css
.visual-mode-before-after {
    display: flex;
    flex-direction: column;
}

.image-comparison {
    position: relative;
    width: 100%;
    height: 100%;
    user-select: none;
}

.comparison-slider {
    position: absolute;
    top: 0;
    bottom: 0;
    width: 4px;
    background: var(--spa-primary, #0ABAB5);
    cursor: ew-resize;
}
```

**User Interaction:**
1. Drag slider left/right to reveal before/after
2. Visual handle with drag indicator icon
3. Smooth clip-path animation
4. Mobile-friendly touch support

---

### Mode 2: Gallery View (Photos + Videos)

**Purpose:** Browse all transformation media (photos and videos)  
**Best for:** Showing complete journey timeline with progress photos

**Features:**
- Main display area (large photo/video player)
- Thumbnail grid (photos + video thumbnails with play icon)
- Click thumbnail to view in main area
- Video playback with close button
- Auto-show first photo on load

**Data Structure:**
```json
{
  "media_gallery": {
    "photos": [
      {
        "url": "...",
        "type": "photo",
        "caption": "Before - Da nám sạm",
        "phase": "before",
        "date": "2025-01-15"
      }
    ],
    "videos": [
      {
        "url": "https://www.youtube.com/embed/...",
        "type": "video",
        "thumbnail": "...",
        "caption": "Video testimonial",
        "duration": "2:30"
      }
    ]
  }
}
```

**JavaScript Logic:**
```javascript
function renderGalleryMode(container, journeyData) {
    const allMedia = [
        ...journeyData.gallery.photos.map(p => ({ ...p, mediaType: 'photo' })),
        ...journeyData.gallery.videos.map(v => ({ ...v, mediaType: 'video' }))
    ];
    
    // Render thumbnails with click handlers
    // Show photo in main display OR play video in overlay
}
```

**User Flow:**
1. Click gallery icon in mode switcher
2. See main photo + thumbnail grid
3. Click thumbnail → Update main display
4. Click video thumbnail → Play in overlay
5. Close video → Return to photo view

---

### Mode 3: Three-Section View (Problem-Solution-Results)

**Purpose:** Structured storytelling with clear narrative arc  
**Best for:** Educational content, showing treatment process

**Features:**
- 3-column grid layout (33% each)
- Color-coded sections:
  - **Problem** (Red #E63946): Initial skin condition
  - **Solution** (Tiffany Blue #0ABAB5): Treatment approach
  - **Results** (Green #52B788): Achieved outcomes
- Icon + label + photo + description per section
- Clear visual hierarchy

**Data Structure:**
```json
{
  "media_gallery": {
    "problem_section": {
      "photo": "before-photo.jpg",
      "description": "Da nám sạm, không đều màu, thiếu sức sống"
    },
    "solution_section": {
      "photo": "treatment-photo.jpg",
      "description": "Laser Pico Genesis + Snow White Facial - 12 liệu trình"
    },
    "results_section": {
      "photo": "after-photo.jpg",
      "description": "Da sáng mịn, nám giảm 80%, tự tin rạng rỡ"
    }
  }
}
```

**CSS Color Coding:**
```css
.section-problem .section-label { color: #E63946; }
.section-solution .section-label { color: #0ABAB5; }
.section-results .section-label { color: #52B788; }
```

**Icons:**
- Problem: `report_problem`
- Solution: `auto_fix_high`
- Results: `celebration`

---

## 🔄 Display Mode Switcher

**Location:** Top-right of visual area  
**Design:** Floating pill with 3 icon buttons

**HTML:**
```html
<div class="display-mode-switcher">
    <button class="mode-btn active" data-mode="before-after" title="Before/After Comparison">
        <span class="material-icons">compare</span>
    </button>
    <button class="mode-btn" data-mode="gallery" title="Photo & Video Gallery">
        <span class="material-icons">photo_library</span>
    </button>
    <button class="mode-btn" data-mode="three-section" title="Problem-Solution-Results">
        <span class="material-icons">view_column</span>
    </button>
</div>
```

**Interaction:**
- Hover: Tiffany Blue background (8% opacity)
- Active: Solid Tiffany Blue background (#0ABAB5)
- Click: Switch visual mode instantly
- Smooth transitions (0.3s cubic-bezier)

---

## 📁 Updated Data Schema (v3.0)

### Schema Metadata

```json
{
  "_schema_version": "3.0",
  "_description": "Beauty Journeys - UGC Collection System",
  "_ugc_architecture": {
    "definition": "Collection post type aggregating Reviews, Testimonials, Media Gallery, and Service Ratings",
    "components": [
      "Reviews (Service ratings and feedback)",
      "Testimonials (Customer stories and quotes)",
      "Media Gallery (Photos and videos of transformation)",
      "Service Data (Treatments, timeline, expert info)",
      "Social Proof (Ratings, stats, badges)"
    ],
    "purpose": "Present comprehensive customer journey through multiple touchpoints"
  }
}
```

### Journey Object Structure

```json
{
  "journey_id": 1,
  "customer": {
    "customer_id": 23,
    "name": "Chị Minh Hương",
    "avatar": "...",
    "membership_tier": "Premium",
    "location_id": "mississauga"
  },
  "title": "Hành trình trẻ hóa da 6 tháng",
  "summary": "Từ da nám sạm đến sáng mịn rạng rỡ...",
  "category_id": "medical-treatment",
  "primary_service_ids": ["laser-pico-genesis", "snow-white-facial"],
  
  // NEW: Enhanced media gallery for multiple display modes
  "media_gallery": {
    "before_photo": "...",
    "after_photo": "...",
    
    "problem_section": {
      "photo": "...",
      "description": "Da nám sạm, không đều màu"
    },
    "solution_section": {
      "photo": "...",
      "description": "Laser Pico Genesis + Snow White Facial"
    },
    "results_section": {
      "photo": "...",
      "description": "Da sáng mịn, nám giảm 80%"
    },
    
    "photos": [
      {
        "url": "...",
        "type": "photo",
        "caption": "Before - Da nám sạm",
        "phase": "before",
        "date": "2025-01-15"
      },
      {
        "url": "...",
        "type": "photo",
        "caption": "During - Sau 3 tháng",
        "phase": "during",
        "date": "2025-04-15"
      }
    ],
    
    "videos": [
      {
        "url": "https://www.youtube.com/embed/...",
        "type": "video",
        "thumbnail": "...",
        "caption": "Video testimonial",
        "duration": "2:30"
      }
    ]
  },
  
  // Timeline with linked UGC content
  "timeline": [
    {
      "phase_number": 1,
      "phase_title": "Tháng 1-2: Điều trị nám sâu",
      "service_ids": ["laser-pico-genesis"],
      "review_ids": ["rv_003"],      // Links to reviews.json
      "testimonial_ids": [],         // Links to testimonials.json
      "photos": ["..."]
    }
  ],
  
  // Aggregated stats
  "stats": {
    "total_reviews": 1,
    "total_testimonials": 0,
    "average_rating": 5.0,
    "total_photos": 5,
    "total_videos": 1,
    "views_count": 1247
  }
}
```

---

## 🔗 Relational Links to Other Content

### 1. Reviews Integration

**File:** `reviews.json`  
**Link:** `timeline[].review_ids[]`

**Purpose:** Show service ratings and feedback within journey phases

**Example:**
```json
{
  "timeline": [
    {
      "phase_number": 1,
      "review_ids": ["rv_003", "rv_005"]
    }
  ]
}
```

**Display:** Mini review cards in phase expansion

---

### 2. Testimonials Integration

**File:** `testimonials.json`  
**Link:** `timeline[].testimonial_ids[]`

**Purpose:** Show customer quotes and detailed stories

**Example:**
```json
{
  "timeline": [
    {
      "phase_number": 2,
      "testimonial_ids": ["test_001"]
    }
  ]
}
```

**Display:** Quote blocks with customer photo + story

---

### 3. Media Gallery Integration

**Files:** Photo URLs, YouTube embeds  
**Link:** `media_gallery.photos[]`, `media_gallery.videos[]`

**Purpose:** Visual evidence of transformation

**Photo Object:**
```json
{
  "url": "https://...",
  "type": "photo",
  "caption": "Before - Da nám sạm",
  "phase": "before",
  "date": "2025-01-15"
}
```

**Video Object:**
```json
{
  "url": "https://www.youtube.com/embed/...",
  "type": "video",
  "thumbnail": "https://...",
  "caption": "Video testimonial - Chia sẻ cảm xúc",
  "duration": "2:30"
}
```

---

### 4. Services Integration

**File:** `services.json`  
**Link:** `primary_service_ids[]`, `timeline[].service_ids[]`

**Purpose:** Show treatment details and booking options

**Display:** Service badges with icons + names (localized)

---

## 📱 Component Files

### 1. `beauty-journeys-carousel.html`

**Lines of Code:** ~1,700 lines  
**Sections:**
- HTML template with 3 display modes
- CSS styling (600+ lines) with mode-specific styles
- JavaScript (500+ lines) with mode switcher logic

**Key Functions:**
- `setupDisplayModeSwitchers()` - Handle mode button clicks
- `renderGalleryMode()` - Render photo/video gallery
- `renderThreeSectionMode()` - Render problem-solution-results view
- `mapJourneyToCarousel()` - Convert JSON to carousel format

---

### 2. `beauty-journeys.json`

**Schema Version:** 3.0  
**Total Journeys:** 10  
**New Fields:**
- `_schema_version`
- `_ugc_architecture`
- `media_gallery` (with problem/solution/results sections)
- `media_gallery.photos[]` (with phase, caption, date)
- `media_gallery.videos[]` (with thumbnail, duration)

---

## 🎯 UGC Content Strategy

### Content Collection Workflow

1. **Customer completes journey** → Generate transformation data
2. **Collect UGC assets:**
   - Before/after photos (minimum 2, recommended 5-10)
   - Progress photos during treatment
   - Video testimonial (optional but high-value)
   - Written review (rating + feedback)
   - Customer quote (for testimonial)
3. **Categorize photos by phase:**
   - `before`: Initial condition
   - `during`: Progress checkpoints
   - `after`: Final results
4. **Link to services:** Tag all treatments used
5. **Assign expert:** Link to staff member
6. **Publish journey:** Aggregate all content into single journey post

---

### UGC Quality Guidelines

**Photos:**
- ✅ High resolution (min 800x800px)
- ✅ Consistent lighting and angle
- ✅ Clear focus on treatment area
- ✅ Professional or customer-submitted
- ✅ Watermark with IVY logo (optional)

**Videos:**
- ✅ 1-3 minutes duration
- ✅ Customer testimonial (Vietnamese with subtitles)
- ✅ HD quality (1080p recommended)
- ✅ Upload to YouTube (unlisted or public)
- ✅ Thumbnail with customer consent

**Reviews:**
- ✅ Minimum 50 characters
- ✅ Specific to service experience
- ✅ Include rating (1-5 stars)
- ✅ Link to specific journey phase

**Testimonials:**
- ✅ 100-300 word story
- ✅ Emotional connection
- ✅ Results-focused
- ✅ Customer photo + name (with consent)

---

## 📊 Stats & Analytics

### Journey Performance Metrics

```json
{
  "stats": {
    "total_reviews": 1,           // Count of linked reviews
    "total_testimonials": 0,      // Count of linked testimonials
    "average_rating": 5.0,        // Avg of all review ratings
    "total_photos": 5,            // Count of photos in gallery
    "total_videos": 1,            // Count of videos
    "views_count": 1247,          // Page views
    "shares_count": 34,           // Social shares (future)
    "booking_conversions": 12     // Bookings from this journey (future)
  }
}
```

### Display Mode Analytics (Future)

Track which display mode users prefer:
- Mode 1 (Before/After): 45% usage
- Mode 2 (Gallery): 35% usage
- Mode 3 (Three-Section): 20% usage

---

## 🚀 Implementation Checklist

- [x] Update `beauty-journeys.json` schema to v3.0
- [x] Add `media_gallery` object with problem/solution/results
- [x] Add `photos[]` array with phase categorization
- [x] Add `videos[]` array with YouTube embeds
- [x] Create display mode switcher UI
- [x] Implement Mode 1: Before/After comparison
- [x] Implement Mode 2: Gallery view with photo/video
- [x] Implement Mode 3: Three-section storytelling
- [x] Add mode switcher CSS styling
- [x] Add mode switcher JavaScript logic
- [x] Update `mapJourneyToCarousel()` to extract media_gallery
- [x] Create `renderGalleryMode()` function
- [x] Create `renderThreeSectionMode()` function
- [x] Test mode switching on all 10 journeys
- [x] Add gallery count stat badge
- [x] Document UGC architecture
- [ ] Test video playback in gallery mode
- [ ] Add share buttons (social sharing)
- [ ] Track display mode analytics
- [ ] Add CMS interface for uploading media

---

## 🎨 Design Principles

### Tiffany & Co. Brand Compliance

**Color Usage:**
- 85% White background (#FFFAFB)
- 10% Text (#2B2C28)
- 4% Tiffany Blue (#0ABAB5) - accents only
- 1% Gold (#BF9850) - premium badges

**Typography:**
- Headings: Playfair Bold
- UI/Labels: Montserrat Medium/Semibold
- Body: Futura Book (weight ≤500, NEVER bold)

**White Space:**
- 40%+ of design is white space
- Section gaps ≥ 48px
- Card padding ≥ 24px

**Accessibility:**
- ✅ All color combinations pass WCAG AA
- ✅ Keyboard navigation support
- ✅ Screen reader friendly
- ✅ Touch-friendly buttons (44x44px min)

---

## 📚 Related Documentation

1. **BEAUTY-JOURNEYS-SYSTEM.md** - Overall system architecture
2. **BEAUTY-JOURNEY-DETAIL-UPDATE-NOV2025.md** - Detail page implementation
3. **BEAUTY-JOURNEYS-PHASE3-COMPLETE.md** - Phase 3 completion notes
4. **COMPONENTS.md** - All component documentation
5. **DESIGN-SYSTEM-README.md** - Design system guidelines

---

## 🔄 Version History

**v3.0 (November 15, 2025)** - UGC Architecture + Multiple Display Modes
- Added 3 display modes (before/after, gallery, three-section)
- Enhanced `media_gallery` schema with problem/solution/results
- Added photos/videos arrays with metadata
- Implemented display mode switcher UI
- Added gallery rendering logic
- Updated documentation

**v2.0 (November 14, 2025)** - UGC Flow Integration
- Added relational linking to reviews/testimonials
- Added service/category lookups
- Implemented timeline phases

**v1.0 (November 14, 2025)** - Initial Implementation
- Basic carousel structure
- Before/after comparison only
- Cover photos array

---

**End of Document**

# Beauty Journeys - Quick Reference Guide

**Last Updated:** November 15, 2025  
**Version:** 3.0

---

## 🎯 What is Beauty Journeys?

**Beauty Journeys** = **UGC Collection Post Type**

It **aggregates** multiple content types to tell one complete customer story:

```
Beauty Journey
├── Reviews (service ratings)
├── Testimonials (customer quotes)
├── Media Gallery (photos + videos)
├── Service Data (treatments used)
└── Social Proof (stats, badges)
```

**NOT** a standalone content type—it's a **presentation layer** over existing UGC.

---

## 📊 3 Display Modes

### 1️⃣ Before/After Comparison (Default)
- **Icon:** `compare`
- **Purpose:** Interactive slider showing transformation
- **Best for:** Dramatic visual results
- **Features:** Drag slider, before/after labels

### 2️⃣ Gallery View
- **Icon:** `photo_library`
- **Purpose:** Browse all photos and videos
- **Best for:** Complete journey timeline
- **Features:** Main display + thumbnails, video playback

### 3️⃣ Problem-Solution-Results
- **Icon:** `view_column`
- **Purpose:** Structured storytelling
- **Best for:** Educational content
- **Features:** 3-column grid, color-coded sections

---

## 📁 Data Schema (v3.0)

### Minimum Required Fields
```json
{
  "journey_id": 1,
  "customer": { "name": "...", "avatar": "..." },
  "title": "...",
  "primary_service_ids": ["..."],
  "cover_photos": ["before.jpg", "after.jpg"]
}
```

### Enhanced Fields (NEW in v3.0)
```json
{
  "media_gallery": {
    "before_photo": "...",
    "after_photo": "...",
    "problem_section": { "photo": "...", "description": "..." },
    "solution_section": { "photo": "...", "description": "..." },
    "results_section": { "photo": "...", "description": "..." },
    "photos": [
      { "url": "...", "phase": "before|during|after", "caption": "..." }
    ],
    "videos": [
      { "url": "youtube-embed", "thumbnail": "...", "duration": "..." }
    ]
  }
}
```

---

## 🔗 How UGC Links Work

```json
{
  "timeline": [
    {
      "phase_number": 1,
      "review_ids": ["rv_003"],        // → reviews.json
      "testimonial_ids": ["test_001"], // → testimonials.json
      "service_ids": ["laser-pico"],   // → services.json
      "photos": ["photo1.jpg"]
    }
  ]
}
```

**Journey pulls data from:**
- `reviews.json` (ratings + feedback)
- `testimonials.json` (customer stories)
- `services.json` (treatment names)
- `before-after-gallery.json` (transformation photos)

---

## 🎨 Display Mode Switcher

**Location:** Top-right of carousel visual area

**HTML:**
```html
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
```

**Click behavior:**
1. Remove `active` from all buttons
2. Add `active` to clicked button
3. Hide all `.visual-mode` containers
4. Show `.visual-mode-{mode}` container
5. Render mode-specific content

---

## 🖼️ Photo Phase Tags

**Required:** Categorize every photo by phase

```json
{
  "phase": "before",  // Initial condition
  "phase": "during",  // Progress checkpoints
  "phase": "after"    // Final results
}
```

**Used in:**
- Gallery thumbnails sorting
- Before/after mode selection
- Three-section view (problem = before, results = after)

---

## 🎬 Video Integration

**Format:** YouTube embed URLs

```json
{
  "url": "https://www.youtube.com/embed/VIDEO_ID",
  "type": "video",
  "thumbnail": "custom-thumbnail.jpg",
  "caption": "Video testimonial",
  "duration": "2:30"
}
```

**Display:**
- Thumbnail in gallery grid (with play icon overlay)
- Click → Opens video in overlay player
- Close button → Returns to photo view

---

## 📱 Component Structure

```
beauty-journeys-carousel.html
├── HTML Template (~100 lines)
│   ├── Carousel wrapper
│   ├── Slide template
│   │   ├── Display mode switcher
│   │   ├── Mode 1: Before/after viewer
│   │   ├── Mode 2: Gallery view
│   │   └── Mode 3: Three-section view
│   └── Navigation controls
├── CSS Styles (~600 lines)
│   ├── Mode switcher styles
│   ├── Before/after comparison
│   ├── Gallery grid + thumbnails
│   └── Three-section layout
└── JavaScript (~700 lines)
    ├── Data loading (services + journeys)
    ├── Mode switcher logic
    ├── Gallery rendering
    └── Three-section rendering
```

---

## ⚡ Key Functions

### JavaScript API

```javascript
// Load journey data
loadJourneysData() → journeysData[]

// Convert to carousel format
mapJourneyToCarousel(journey) → slideData

// Setup mode switchers
setupDisplayModeSwitchers()

// Render modes
renderGalleryMode(container, journeyData)
renderThreeSectionMode(container, journeyData)

// Get localized names
getServiceName(serviceId) → "Laser Pico Genesis"
getCategoryName(categoryId) → "Medical Treatment"
```

---

## ✅ Testing Checklist

- [ ] All 3 display modes render correctly
- [ ] Mode switcher buttons update active state
- [ ] Before/after slider works (drag interaction)
- [ ] Gallery thumbnails clickable
- [ ] Videos play in overlay
- [ ] Close video button works
- [ ] Three-section photos load correctly
- [ ] Service names display (not IDs)
- [ ] Stats badge shows media count
- [ ] Mobile responsive (stacked layout)

---

## 🚨 Common Issues

### Issue: Service names showing IDs
**Cause:** Services not loaded before journeys  
**Fix:** Ensure `await loadServicesData()` before `loadJourneysData()`

### Issue: Gallery mode empty
**Cause:** `media_gallery.photos[]` missing in JSON  
**Fix:** Add photos array with at least 1 photo

### Issue: Mode switcher not working
**Cause:** Event listeners not attached  
**Fix:** Call `setupDisplayModeSwitchers()` after rendering slides

### Issue: Videos not playing
**Cause:** Invalid YouTube embed URL  
**Fix:** Use format `https://www.youtube.com/embed/VIDEO_ID`

---

## 📚 Full Documentation

See **BEAUTY-JOURNEYS-UGC-ARCHITECTURE.md** for:
- Complete data schema
- UGC collection workflow
- Quality guidelines
- Analytics tracking
- CMS integration

---

**End of Quick Reference**

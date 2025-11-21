# Quick Test Guide - View Modes

## 🚀 How to Test

### 1. Open Test Page
```
File: Website/services-search.html
URL: http://localhost:3000/services-search.html (if using local server)
Or: Double-click file to open in browser
```

### 2. Locate View Toggle
```
Look for: 3 icon buttons at top-right of search results
Icons: Grid (grid_view), List (view_list), Card (view_carousel)
Default: Grid icon should be Tiffany Blue
```

### 3. Test Each View Mode

#### Grid View (Default)
- [x] Click Grid button
- Check: Multi-column layout (3-4 columns on desktop)
- Check: Images 200px height
- Check: Vertical cards
- Check: Hover: Card lifts up (translateY -4px)

#### List View
- [x] Click List button
- Check: Single column
- Check: Horizontal cards (image left, content right)
- Check: Image 240px width
- Check: More description visible
- Mobile: Should revert to vertical

#### Card View
- [x] Click Card button
- Check: Large images (420px height)
- Check: Overlay at bottom (90px height)
- Check: Glassmorphism effect (blurred background)
- Hover card:
  - [x] Overlay expands to 100%
  - [x] Description fades in
  - [x] Image scales + blurs
- Mobile: Image 300px height

### 4. Test Interactions

#### Toggle Switching
- Click Grid → List → Card → Grid
- Check: Smooth transition (no flicker)
- Check: Active button changes color
- Check: Layout updates instantly

#### Search + View Modes
- Search for "facial"
- Switch views while filtered
- Check: Results persist across views
- Check: Count stays correct

#### Filter + View Modes
- Select category "Professional Facials"
- Switch to Card view
- Check: Filter works
- Check: Card overlay works with filtered results

### 5. Responsive Testing

#### Desktop (>1024px)
- Grid: 3-4 columns
- List: 1 column horizontal
- Card: 2-3 large columns

#### Tablet (768px - 1024px)
- Grid: 2-3 columns
- List: 1 column
- Card: 2 columns

#### Mobile (<768px)
- All views: 1 column
- List: Vertical layout
- Card: Smaller images (300px)

---

## ✅ Success Criteria

### Visual
- [x] Buttons have clear active state (Tiffany Blue)
- [x] Grid layout changes smoothly
- [x] Card overlay visible with blur effect
- [x] Images maintain aspect ratio
- [x] No layout shifts or jumps

### Functional
- [x] Click changes view mode
- [x] Services render correctly in all views
- [x] Hover effects work
- [x] Mobile: Single column enforced
- [x] Filters work across all views

### Performance
- [x] Instant view switching (<100ms)
- [x] No console errors
- [x] Smooth animations (60fps)
- [x] Images load properly

---

## 🐛 Common Issues to Check

### Issue 1: Card Overlay Not Showing
**Symptom:** Content at bottom but no glassmorphism
**Fix:** Check browser supports backdrop-filter (Chrome/Edge/Safari)
**Fallback:** Background color should still work

### Issue 2: Mobile All Same
**Symptom:** Grid/List/Card look identical on mobile
**Expected:** Yes! All force 1 column on mobile (<768px)
**Difference:** Only image heights differ

### Issue 3: Toggle Not Changing
**Symptom:** Click button but view doesn't change
**Check:** 
1. Console for JavaScript errors
2. service-filter.js loaded?
3. service-search-filter.html component injected?

### Issue 4: Glassmorphism Too Transparent
**Symptom:** Overlay text hard to read
**Solution:** Increase opacity in service-search-filter.html
```css
/* Line ~465 */
background: rgba(255, 250, 251, 0.85); /* Increase from 0.75 */
```

---

## 📸 Screenshot Reference

### Grid View
```
[ Card ] [ Card ] [ Card ]
[ Card ] [ Card ] [ Card ]
```

### List View
```
[Image] Content content content content...
[Image] Content content content content...
```

### Card View
```
┌─────────────────┐
│                 │
│   Large Image   │  ← 420px height
│                 │
│   [Overlay]     │  ← 90px collapsed
└─────────────────┘

Hover:
┌─────────────────┐
│   Blurred Image │
│   [Overlay]     │
│   Category      │  ← 100% expanded
│   Title         │
│   Description   │
│   Meta          │
└─────────────────┘
```

---

## 🎯 Quick Checklist

```
□ Open services-search.html
□ See 3 view toggle buttons
□ Click Grid - Multi-column layout
□ Click List - Single column horizontal
□ Click Card - Large cards with overlay
□ Hover card - Overlay expands
□ Mobile - All views become 1 column
□ No console errors
□ Smooth transitions
```

**Time to test:** ~5 minutes  
**Browser:** Chrome/Edge (best), Firefox/Safari (ok)

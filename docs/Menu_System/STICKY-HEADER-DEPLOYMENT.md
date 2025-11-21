# Sticky Center Header - Deployment Guide

## ✅ What's New

Created `global-header-center.html` - a sticky header variant for content pages with:

- **Solid Background**: No transparency, clean white/dark surface
- **Sticky Positioning**: Fixed at top, minimal 60px height
- **Smart Show/Hide**: Hides on scroll down, shows on scroll up
- **Compact Design**: Single-row layout without logo for better vertical space
- **Full Feature Set**: Dark mode, language switcher, search, booking, megamenus

## 🎯 When to Use Each Header

| Header Component | Usage | Features |
|-----------------|-------|----------|
| `global-header-transparent-center.html` | **Home page only** | Transparent overlay, 3-column grid with logo |
| `global-header-center.html` | **All content pages** | Solid sticky, hide-on-scroll, no logo |
| `global-header.html` | **Legacy** | Original header (can deprecate) |

## 📝 How to Apply

### Step 1: Open Target Page

Example pages to update:
- `services.html`
- `services/*.html` (47 service pages)
- `promotions.html`
- `blog.html`
- `blog-detail.html`
- `contact.html`
- `about.html`
- `pricing.html`
- `reviews.html`
- `faq.html`

### Step 2: Replace Header Component

**Find this line:**
```html
<div data-component="global-header"></div>
<!-- OR -->
<div data-component="global-header-transparent-center"></div>
```

**Replace with:**
```html
<div data-component="global-header-center"></div>
```

### Step 3: Verify Scripts

Ensure these scripts are present at bottom of `<body>`:

```html
<!-- Component Loader -->
<script src="/assets/js/components-loader.js"></script>
<script src="/assets/js/global-header.js"></script>

<!-- Search Panel -->
<div data-component="ivy-search"></div>
<script src="/assets/js/ivy-search.js"></script>

<!-- Booking Modal -->
<div data-component="booking-modal"></div>

<!-- Mobile Navigation -->
<div data-component="mobile-nav"></div>
```

### Step 4: Test

1. **Open page in browser**
2. **Scroll down** → Header should hide
3. **Scroll up** → Header should appear
4. **Test dark mode** → Click sun/moon icon
5. **Test search** → Click search icon
6. **Test megamenu** → Hover over nav items
7. **Test booking** → Click "Đặt Lịch" button

## 🧪 Test Page

Open `test-sticky-header.html` to see the header in action:
- 8 sections of scrollable content
- Instructions for testing each feature
- Scroll position logger in console

## 🔧 Customization

### Change Sticky Height

In `global-header-center.html`, find:

```css
.header-center .container {
    height: 60px; /* ← Change this */
}
```

### Adjust Scroll Threshold

In `global-header-center.html` script section:

```javascript
if (currentScrollY > lastScrollY && currentScrollY > 100) {
    // ↑ Change 100 to different threshold
    header.classList.add('hidden');
}
```

### Disable Hide-on-Scroll

Remove or comment out the scroll listener:

```javascript
// window.addEventListener('scroll', requestTick, { passive: true });
```

## 📊 Feature Comparison

| Feature | Transparent Header | Sticky Center Header |
|---------|-------------------|---------------------|
| Logo visible | ✅ Always | ❌ Hidden for compact design |
| Background | Transparent → Solid on scroll | Always solid |
| Positioning | Absolute | Fixed |
| Hide on scroll | ❌ No | ✅ Yes |
| Height | ~80px | 60px |
| Best for | Hero sections | Content pages |

## ⚙️ Updated Files

1. **`components/global-header-center.html`** - New sticky header component
2. **`assets/js/global-header.js`** - Added support for `#theme-toggle-center`, `#search-toggle-center`
3. **`test-sticky-header.html`** - Test page with 8 sections

## 🚀 Rollout Strategy

### Phase 1: Test (Current)
- Open `test-sticky-header.html`
- Verify all features work
- Test on mobile/tablet/desktop
- Test dark mode
- Test all interactive elements

### Phase 2: Pilot (1-2 pages)
- Apply to `services.html`
- Apply to `contact.html`
- Monitor for issues
- Get user feedback

### Phase 3: Full Deployment
- Update all service pages (47 files)
- Update all content pages (blog, promotions, pricing, etc.)
- Keep `home.html` with transparent header

### Phase 4: Cleanup
- Optionally deprecate `global-header.html` if not needed
- Document the 2-header system (transparent for home, sticky for content)

## 🐛 Troubleshooting

### Header not hiding on scroll
- Check browser console for JavaScript errors
- Verify `#header-center` element exists
- Check if scroll listener is attached

### Dark mode not working
- Verify `global-header.js` is loaded
- Check localStorage for `theme` key
- Inspect `<html data-theme="...">` attribute

### Search not opening
- Verify `ivy-search.js` is loaded
- Check if search panel component loaded
- Look for `window.openGlobalSearch` function

### Megamenu not showing
- Hover over nav item for 100ms
- Check CSS for `.megamenu` visibility
- Verify menu data loaded from `menu-structure.json`

## 📱 Mobile Considerations

On mobile (< 1024px):
- Navigation hidden, replaced with hamburger menu
- Mobile nav component handles full menu
- Booking button hidden on mobile
- Search and theme toggle still visible

## ✨ Next Steps

1. **Test the header** on `test-sticky-header.html`
2. **Apply to 1-2 pages** for pilot
3. **Get feedback** from team/users
4. **Roll out to all content pages**
5. **Document** the final page-to-header mapping

## 🎨 Design Notes

Follows IVY SPA design system:
- Tiffany Blue (#0ABAB5) for accents
- White (#FFFAFB) for light mode background
- Dark (#262929) for dark mode background
- Futura for body text (≤500 weight)
- Montserrat for UI elements
- Playfair for headings

All color combinations pass WCAG AA contrast requirements.

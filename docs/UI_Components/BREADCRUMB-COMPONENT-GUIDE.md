# Breadcrumb Component - User Guide

## 📋 Overview

Dynamic breadcrumb navigation component with full i18n (internationalization) support for IVY Beauty & Spa website.

**Created:** November 12, 2025  
**Status:** ✅ Production Ready  
**i18n Support:** ✅ Full (Vietnamese & English)

---

## 🎯 Features

- ✅ **Dynamic rendering** from JavaScript configuration
- ✅ **Full i18n support** - auto-updates on language change
- ✅ **Schema.org structured data** for SEO
- ✅ **Accessibility compliant** (ARIA labels, semantic HTML)
- ✅ **Material Icons** support for home icon
- ✅ **Responsive design** (mobile-optimized)
- ✅ **Dark mode support**
- ✅ **Tiffany & Co. design principles** (minimal, elegant)

---

## 📁 Files

```
Website/
├── components/
│   └── breadcrumb.html              # Component HTML + styles
├── assets/
│   └── js/
│       └── breadcrumb-renderer.js   # JavaScript renderer class
└── breadcrumb-demo.html             # Interactive demo page
```

---

## 🚀 Quick Start

### Step 1: Add Container to Your Page

```html
<!-- In your HTML body -->
<div id="breadcrumb"></div>
```

### Step 2: Initialize in JavaScript

```javascript
import BreadcrumbRenderer from './assets/js/breadcrumb-renderer.js';

const breadcrumb = new BreadcrumbRenderer({
  containerId: 'breadcrumb',
  items: [
    { label: 'nav.home', href: '/home.html', icon: 'home' },
    { label: 'nav.services', href: '/services.html' },
    { label: 'menu.facialCare' } // Current page (no href)
  ]
});

// Inject component HTML
document.getElementById('breadcrumb').innerHTML = `
  <nav class="breadcrumb" role="navigation" aria-label="Breadcrumb">
    <div class="container mx-auto px-6">
      <ol class="breadcrumb-list"></ol>
    </div>
  </nav>
`;

// Render
breadcrumb.render();
```

---

## 📖 Usage Examples

### Example 1: Simple Two-Level Breadcrumb

```javascript
const breadcrumb = new BreadcrumbRenderer({
  containerId: 'breadcrumb',
  items: [
    { label: 'nav.home', href: '/home.html', icon: 'home' },
    { label: 'nav.about' }
  ]
});
breadcrumb.render();
```

**Output:**
```
🏠 Home > About IVY
```

---

### Example 2: Service Category Page

```javascript
const breadcrumb = new BreadcrumbRenderer({
  containerId: 'breadcrumb',
  items: [
    { label: 'nav.home', href: '/home.html', icon: 'home' },
    { label: 'nav.services', href: '/services.html' },
    { label: 'menu.facialCare' }
  ]
});
breadcrumb.render();
```

**Output:**
```
🏠 Home > Services > Facial Care
```

---

### Example 3: Service Detail Page

```javascript
const breadcrumb = new BreadcrumbRenderer({
  containerId: 'breadcrumb',
  items: [
    { label: 'nav.home', href: '/home.html', icon: 'home' },
    { label: 'nav.services', href: '/services.html' },
    { label: 'menu.facialCare', href: '/services/facial.html' },
    { label: 'Hydrafacial MD' } // Plain text (service name)
  ]
});
breadcrumb.render();
```

**Output:**
```
🏠 Home > Services > Facial Care > Hydrafacial MD
```

---

### Example 4: Using Bilingual Data from JSON

If your data comes from `services.json` or `menu-structure.json`:

```javascript
// Load service data
const service = servicesData.find(s => s.id === 'hydrafacial');

const breadcrumb = new BreadcrumbRenderer({
  containerId: 'breadcrumb',
  items: [
    { label: 'nav.home', href: '/home.html', icon: 'home' },
    { label: 'nav.services', href: '/services.html' },
    { label: 'menu.facialCare', href: '/services/facial.html' },
    { label: service.name } // { "vi": "Hydrafacial MD", "en": "Hydrafacial MD" }
  ]
});
breadcrumb.render();
```

**Renderer automatically extracts correct language!**

---

## 🔧 Configuration

### Constructor Options

```typescript
interface BreadcrumbConfig {
  containerId: string;        // ID of container element (required)
  items: BreadcrumbItem[];    // Array of breadcrumb items (required)
}

interface BreadcrumbItem {
  label: string | object;     // Translation key or bilingual object
  href?: string | null;       // Link URL (null/undefined = current page)
  icon?: string;              // Material icon name (optional)
}
```

### Label Types

**1. Translation Key (Recommended)**
```javascript
{ label: 'nav.services' }
// Looks up translation in common.json
```

**2. Bilingual Object**
```javascript
{ label: { "vi": "Dịch Vụ", "en": "Services" } }
// Extracts correct language automatically
```

**3. Plain Text**
```javascript
{ label: 'Hydrafacial MD' }
// Used as-is (not translated)
```

---

## 🌐 i18n Integration

### Translation Keys Used

Add these to `assets/data/translations/common.json`:

```json
{
  "vi": {
    "nav": {
      "home": "Trang Chủ",
      "about": "Về IVY",
      "services": "Dịch Vụ",
      "blog": "Blog",
      "contact": "Liên Hệ"
    },
    "menu": {
      "facialCare": "Chăm Sóc Da Mặt",
      "bodyCare": "Chăm Sóc Toàn Thân"
    }
  },
  "en": {
    "nav": {
      "home": "Home",
      "about": "About IVY",
      "services": "Services",
      "blog": "Blog",
      "contact": "Contact"
    },
    "menu": {
      "facialCare": "Facial Care",
      "bodyCare": "Body Care"
    }
  }
}
```

### Auto-Update on Language Change

Breadcrumb automatically re-renders when user switches language:

```javascript
// User clicks language switcher
window.i18n.changeLanguage('en');

// Breadcrumb updates automatically! 🎉
// "Trang Chủ > Dịch Vụ" → "Home > Services"
```

---

## 🎨 Styling

### CSS Variables

Breadcrumb uses IVY theme variables:

```css
.breadcrumb {
  background: var(--color-body, #FFFAFB);
  border-bottom: 1px solid rgba(43, 44, 40, 0.1);
}

.breadcrumb-link {
  color: var(--color-ink, #2B2C28);
  font-family: 'Montserrat', sans-serif;
}

.breadcrumb-link:hover {
  color: var(--color-primary, #0ABAB5);
}

.breadcrumb-current {
  color: var(--color-primary, #0ABAB5);
  font-weight: 600;
}
```

### Customization

All styles are in `components/breadcrumb.html`. Modify as needed:

- Font sizes: `font-size: 0.875rem`
- Colors: CSS variables
- Spacing: `gap: 0.5rem`
- Mobile breakpoint: `@media (max-width: 768px)`

---

## 📱 Responsive Behavior

### Desktop (>768px)
- Font size: `0.875rem`
- Icon size: `1.125rem`
- Padding: `1rem 0`

### Mobile (≤768px)
- Font size: `0.8125rem`
- Icon size: `1rem`
- Padding: `0.75rem 0`
- Items wrap to multiple lines if needed

---

## ♿ Accessibility

### ARIA Attributes

```html
<nav role="navigation" aria-label="Breadcrumb">
  <ol itemscope itemtype="https://schema.org/BreadcrumbList">
    <li itemprop="itemListElement" itemscope>
      <a itemprop="item" href="/">
        <span itemprop="name">Home</span>
      </a>
      <meta itemprop="position" content="1">
    </li>
  </ol>
</nav>
```

### Keyboard Navigation
- All links are keyboard accessible (Tab/Shift+Tab)
- Focus styles use default browser (or can be customized)

---

## 🔍 SEO Benefits

### Schema.org Structured Data

Google understands breadcrumb hierarchy via `BreadcrumbList` schema:

```html
<ol itemscope itemtype="https://schema.org/BreadcrumbList">
  <li itemprop="itemListElement" itemscope>
    <a itemprop="item" href="/services.html">
      <span itemprop="name">Services</span>
    </a>
    <meta itemprop="position" content="2">
  </li>
</ol>
```

**Result:** Rich snippets in Google search results showing page hierarchy.

---

## 🧪 Testing

### Test the Demo Page

1. Open `breadcrumb-demo.html` in browser
2. Click "Tiếng Việt" / "English" buttons
3. Verify breadcrumbs update instantly
4. Check responsive behavior (resize window)

### Browser Testing Checklist

- [ ] Chrome (desktop + mobile)
- [ ] Firefox
- [ ] Safari (desktop + mobile)
- [ ] Edge

---

## 🐛 Troubleshooting

### Breadcrumb Not Rendering

**Check container exists:**
```javascript
const container = document.getElementById('breadcrumb');
if (!container) {
  console.error('Container #breadcrumb not found');
}
```

**Check breadcrumb-list exists:**
```html
<!-- Must have this structure -->
<div id="breadcrumb">
  <nav class="breadcrumb">
    <ol class="breadcrumb-list"></ol>
  </nav>
</div>
```

### Translations Not Working

**Check i18n loaded:**
```javascript
if (!window.i18n) {
  console.error('i18n system not loaded');
}
```

**Check translation keys exist:**
```javascript
const translation = window.i18n.t('nav.services');
console.log(translation); // Should return "Dịch Vụ" or "Services"
```

### Language Not Switching

**Subscribe to language changes:**
```javascript
window.i18n.subscribe((lang) => {
  console.log('Language changed to:', lang);
  breadcrumb.render(); // Force re-render if needed
});
```

---

## 🔄 API Reference

### Methods

#### `render()`
Renders breadcrumb items to DOM.

```javascript
breadcrumb.render();
```

#### `setItems(newItems)`
Updates breadcrumb items and re-renders.

```javascript
breadcrumb.setItems([
  { label: 'nav.home', href: '/', icon: 'home' },
  { label: 'New Page' }
]);
```

#### `addItem(item)`
Appends a new breadcrumb item.

```javascript
breadcrumb.addItem({ label: 'Sub Page' });
```

#### `updateLanguage(lang)`
Manually updates language (usually not needed - auto-subscribes).

```javascript
breadcrumb.updateLanguage('en');
```

#### `destroy()`
Cleans up breadcrumb (removes from DOM).

```javascript
breadcrumb.destroy();
```

---

## 📋 Implementation Checklist

Use this when adding breadcrumb to new pages:

### For Service Category Pages (12 pages)

- [ ] `services/facial.html`
- [ ] `services/medical-treatment.html`
- [ ] `services/advanced-treatment.html`
- [ ] `services/anti-aging.html`
- [ ] `services/head-spa.html`
- [ ] `services/body-treatment.html`
- [ ] `services/massage.html`
- [ ] `services/pmu.html`
- [ ] `services/lashes.html`
- [ ] `services/packages.html`
- [ ] `services/waxing.html`
- [ ] `services/laser-hair-removal.html`

**Template:**
```javascript
const breadcrumb = new BreadcrumbRenderer({
  containerId: 'breadcrumb',
  items: [
    { label: 'nav.home', href: '../home.html', icon: 'home' },
    { label: 'nav.services', href: '../services.html' },
    { label: 'menu.facialCare' } // Change per category
  ]
});
```

---

## 🚀 Next Steps

1. **Test demo page:** Open `breadcrumb-demo.html`
2. **Apply to service category pages:** Replace hardcoded breadcrumbs
3. **Apply to service detail pages:** Add dynamic breadcrumbs
4. **Test all pages:** Verify i18n works correctly

---

## 📞 Support

For questions or issues:
- Check `breadcrumb-demo.html` for working examples
- Review `assets/js/breadcrumb-renderer.js` source code
- See `i18n-audit-report-REVISED.md` for i18n guidelines

---

**Created by:** GitHub Copilot  
**Date:** November 12, 2025  
**Version:** 1.0.0  
**Status:** ✅ Production Ready

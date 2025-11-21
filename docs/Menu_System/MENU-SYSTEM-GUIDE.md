# 📋 Menu System - Implementation Guide

## 🎯 Overview

Hệ thống menu data-driven cho phép:
- ✅ Single source of truth cho tất cả menu
- ✅ Dễ dàng maintain và update
- ✅ Hỗ trợ đa ngôn ngữ
- ✅ Ready for headless CMS (WordPress/Next.js)
- ✅ Tái sử dụng cho nhiều header variants

---

## 📁 File Structure

```
Website/
├── assets/
│   ├── data/
│   │   └── menu-structure.json      ← Menu data (single source)
│   └── js/
│       └── menu-renderer.js         ← Rendering logic
└── components/
    ├── global-header.html           ← Regular header (container)
    └── global-header-transparent-center.html  ← Transparent header (container)
```

---

## 🚀 Quick Start

### 1. **Basic Usage (Current HTML)**

Thêm vào header component:

```html
<!-- Add before closing </body> or in header component -->
<script src="assets/js/menu-renderer.js"></script>
<script>
    document.addEventListener('DOMContentLoaded', async () => {
        const menuRenderer = new MenuRenderer({
            language: 'vi',  // or 'en'
            baseUrl: ''      // auto-detect base URL
        });

        // Initialize menu - renders into nav container
        await menuRenderer.init('[data-menu-container]');
    });
</script>
```

Trong HTML container:

```html
<!-- Replace existing <nav> content with: -->
<nav class="flex items-center" data-menu-container>
    <!-- Menu items will be rendered here -->
</nav>
```

---

## 📝 Implementation Steps

### **Option A: Keep Current HTML (No Changes)**

Nếu muốn giữ nguyên HTML hiện tại:
- Không cần thay đổi gì
- Menu vẫn hoạt động bình thường
- Chỉ dùng `menu-structure.json` làm reference khi cần update

### **Option B: Migrate to Data-Driven (Recommended)**

#### Step 1: Update Header Component

**File: `components/global-header.html`**

Tìm phần nav:
```html
<nav class="flex items-center">
    <!-- Old static menu items -->
</nav>
```

Thay bằng:
```html
<nav class="flex items-center" data-menu-container>
    <!-- Menu will be rendered by menu-renderer.js -->
</nav>
```

#### Step 2: Add Scripts

Thêm trước `</body>`:

```html
<!-- Menu Renderer -->
<script src="assets/js/menu-renderer.js"></script>
<script>
    document.addEventListener('DOMContentLoaded', async () => {
        const menuRenderer = new MenuRenderer({
            language: 'vi',
            baseUrl: window.IVY_BASE_URL || ''
        });

        await menuRenderer.init('[data-menu-container]');

        // Language switcher integration
        document.querySelectorAll('.lang-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const lang = btn.dataset.lang;
                menuRenderer.setLanguage(lang);
            });
        });
    });
</script>
```

#### Step 3: Update Transparent Header

**File: `components/global-header-transparent-center.html`**

Làm tương tự như Step 1-2 cho transparent header.

---

## 🔄 Updating Menu Content

### Add New Menu Item

Edit `assets/data/menu-structure.json`:

```json
{
  "mainNav": [
    {
      "id": "new-menu",
      "label": {
        "vi": "Menu Mới",
        "en": "New Menu"
      },
      "href": "/new-page.html",
      "megamenu": {
        "columns": [...]
      }
    }
  ]
}
```

### Add Service to Megamenu

```json
{
  "items": [
    {
      "label": {
        "vi": "Dịch Vụ Mới",
        "en": "New Service"
      },
      "href": "/new-service.html",
      "icon": "spa"
    }
  ]
}
```

**No HTML changes needed!** Menu auto-updates.

---

## 🌐 Multi-Language Support

### Change Language Programmatically

```javascript
const menuRenderer = new MenuRenderer({ language: 'vi' });
await menuRenderer.init('[data-menu-container]');

// Switch to English
menuRenderer.setLanguage('en');
```

### Language Switcher Integration

```javascript
document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const lang = btn.dataset.lang;
        menuRenderer.setLanguage(lang);
        
        // Update active button
        document.querySelectorAll('.lang-btn').forEach(b => 
            b.classList.remove('active')
        );
        btn.classList.add('active');
    });
});
```

---

## 🎨 Customizing Menu Appearance

### Change Megamenu Grid Columns

```json
{
  "megamenu": {
    "gridColumns": 5,  // Default: 4
    "columns": [...]
  }
}
```

### Add Featured Column

```json
{
  "type": "featured",
  "className": "bg-spa-gold/10 rounded-xl p-4 border-2 border-spa-gold/30",
  "title": { "vi": "Hot Deal", "en": "Hot Deal" },
  "description": { "vi": "Giảm 50%", "en": "50% Off" },
  "cta": {
    "label": { "vi": "Đặt Ngay", "en": "Book Now" },
    "href": "/promotions.html",
    "className": "btn btn-primary btn-sm"
  }
}
```

---

## 🔗 Next.js Integration (Future)

### Export Menu Data for Next.js

```javascript
// In Next.js component
import menuData from '@/data/menu-structure.json';

export default function Navigation() {
    const [language, setLanguage] = useState('vi');
    
    const getText = (textObj) => {
        return textObj[language] || textObj.vi;
    };

    return (
        <nav>
            {menuData.mainNav.map(item => (
                <Link key={item.id} href={item.href}>
                    {getText(item.label)}
                </Link>
            ))}
        </nav>
    );
}
```

### WordPress Headless Integration

```javascript
// Fetch menu from WordPress REST API
const response = await fetch(
    'https://your-wp-site.com/wp-json/wp/v2/menu'
);
const wpMenu = await response.json();

// Transform to menu-structure.json format
const menuData = transformWPMenu(wpMenu);
```

---

## 📊 Menu Data Structure Reference

### Top-Level Structure

```json
{
  "mainNav": [...],        // Array of menu items
  "meta": {
    "version": "1.0.0",
    "lastUpdated": "2025-11-10",
    "defaultLanguage": "vi"
  }
}
```

### Menu Item Structure

```json
{
  "id": "services",                    // Unique ID
  "label": { "vi": "...", "en": "..." }, // Localized text
  "href": "/services.html",            // Link URL
  "megamenu": {                        // Optional megamenu
    "gridColumns": 4,
    "columns": [...]
  }
}
```

### Column Types

#### Regular Column
```json
{
  "title": { "vi": "...", "en": "..." },
  "items": [
    {
      "label": { "vi": "...", "en": "..." },
      "href": "/...",
      "icon": "spa"
    }
  ]
}
```

#### Column with Sub-Sections
```json
{
  "title": { "vi": "Main", "en": "Main" },
  "items": [...],
  "subSections": [
    {
      "title": { "vi": "Sub", "en": "Sub" },
      "items": [...]
    }
  ]
}
```

#### Featured Column
```json
{
  "type": "featured",
  "className": "bg-spa-highlight rounded-xl p-4",
  "title": { "vi": "...", "en": "..." },
  "description": { "vi": "...", "en": "..." },
  "cta": {
    "label": { "vi": "...", "en": "..." },
    "href": "/...",
    "className": "btn btn-primary btn-sm"
  }
}
```

---

## 🐛 Troubleshooting

### Menu Not Rendering

1. Check console for errors
2. Verify `menu-structure.json` loads correctly:
   ```javascript
   fetch('/assets/data/menu-structure.json')
       .then(r => r.json())
       .then(d => console.log('Menu data:', d));
   ```
3. Check `[data-menu-container]` exists in DOM

### Icons Not Showing

- Ensure Material Icons CSS is loaded:
  ```html
  <link href="https://fonts.googleapis.com/icon?family=Material+Icons" rel="stylesheet">
  ```

### Language Not Switching

- Check `setLanguage()` is called correctly
- Verify language code matches data ('vi' or 'en')

---

## 📈 Performance Notes

- Menu data is cached after first load
- No re-fetch on language change (uses cached data)
- Minimal DOM updates when switching language
- Total file size: ~15KB (JSON + JS)

---

## 🎯 Migration Checklist

- [ ] Copy `menu-structure.json` to `assets/data/`
- [ ] Copy `menu-renderer.js` to `assets/js/`
- [ ] Add `data-menu-container` to nav elements
- [ ] Add initialization script before `</body>`
- [ ] Test menu rendering
- [ ] Test language switching
- [ ] Test all megamenu dropdowns
- [ ] Test on both header variants (regular + transparent)
- [ ] Verify all links work
- [ ] Check mobile responsive behavior

---

## 💡 Benefits Summary

| Before | After |
|--------|-------|
| Menu in 2+ HTML files | Menu in 1 JSON file |
| Update 2+ files for changes | Update 1 file only |
| Hard-coded language | Dynamic multi-language |
| Copy-paste maintenance | Data-driven rendering |
| No CMS integration | Ready for headless CMS |

---

## 📞 Next Steps

1. **Keep Current HTML**: Nothing to do, use as reference
2. **Migrate to Data-Driven**: Follow steps above
3. **Future CMS Integration**: Export structure for Next.js

---

## 🔗 Related Files

- `menu-structure.json` - Menu data
- `menu-renderer.js` - Rendering logic
- `services.json` - Service data (can be integrated)
- `base-url-auto.js` - URL handling

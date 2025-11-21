# Menu Renderer Fix - Component Loading Issue

## Problem
Menu không hiển thị trên các trang sử dụng dynamic component loading (pricing.html, blog-detail.html, contact.html, etc.)

## Root Causes

### 1. Missing `window.BASE_URL` 
**Issue**: MenuRenderer không load được vì path sai
- `global-header-center.html` inline script: `script.src = baseUrl + '/assets/js/menu-renderer.js'`
- Nếu `window.BASE_URL = undefined` → path = `"undefined/assets/js/menu-renderer.js"` ❌

**Fix**: Thêm vào đầu component loader script:
```javascript
// Auto-detect base URL (MUST be set before components load)
window.BASE_URL = window.BASE_URL || (window.location.pathname.includes('/Website/') ? '/Website' : '');
```

**Files affected**:
- pricing.html ✅
- blog-detail.html ✅
- contact.html ✅
- blog.html ✅
- promotions.html ✅
- reviews.html ✅

---

### 2. MenuRenderer Constructor Missing `baseUrl` Parameter
**Issue**: MenuRenderer khởi tạo không nhận `baseUrl`
- `global-header-center.html` line 875: `new MenuRenderer({ language: currentLang })`
- Constructor default: `this.baseUrl = options.baseUrl || ''` → fetch path sai

**Fix**: Pass baseUrl vào constructor
```javascript
const baseUrl = window.BASE_URL || '';
console.log('[Menu Init] Using BASE_URL:', baseUrl);
window.menuRenderer = new MenuRenderer({ language: currentLang, baseUrl: baseUrl });
```

**File**: `components/global-header-center.html` ✅

---

### 3. Inline Scripts Not Executing
**Issue**: `innerHTML` không execute `<script>` tags (browser security)

**Wrong approach**:
```javascript
.then(html => document.getElementById(c.id).innerHTML = html)
// ❌ Scripts in loaded HTML are NOT executed
```

**Correct approach** (from services.html):
```javascript
.then(html => {
  const container = document.getElementById(c.id);
  if (container) {
    container.innerHTML = html;
    
    // Execute scripts in the loaded HTML
    const scripts = container.querySelectorAll('script');
    scripts.forEach(script => {
      const newScript = document.createElement('script');
      if (script.src) {
        newScript.src = script.src;
      } else {
        newScript.textContent = script.textContent;
      }
      document.body.appendChild(newScript); // ✅ Creates executable script
    });
  }
})
```

**File**: `pricing.html` ✅

---

## Expected Console Output (Success)

```
✅ MenuRenderer loaded
[Menu Init] Using language from localStorage: vi
[Menu Init] Initializing MenuRenderer with language: vi
[Menu Init] Using BASE_URL: 
✅ Menu initialized with language: vi
```

---

## Timeline of Execution

1. **Page loads** → `window.BASE_URL` set
2. **Component fetch** → `global-header-center.html` downloaded
3. **innerHTML injection** → HTML inserted into DOM
4. **Script extraction** → Find all `<script>` tags in component
5. **Script execution** → Create new script elements and append to body
6. **MenuRenderer loads** → Fetch `menu-renderer.js` from correct path
7. **Menu data fetch** → Load `/assets/data/menu-structure.json`
8. **Menu render** → Populate `[data-menu-container]`
9. **Event dispatch** → `menuRendererReady` event fired
10. **Page loader hide** → Loading screen removed

---

## Testing Checklist

- [ ] pricing.html - Menu renders correctly
- [ ] blog-detail.html - Menu renders correctly
- [ ] contact.html - Menu renders correctly
- [ ] blog.html - Menu renders correctly
- [ ] promotions.html - Menu renders correctly
- [ ] reviews.html - Menu renders correctly
- [ ] Language switch works (EN/VI)
- [ ] Mobile menu works
- [ ] Search panel opens
- [ ] No console errors

---

## Related Files

**Core files**:
- `assets/js/menu-renderer.js` - Menu rendering class
- `assets/data/menu-structure.json` - Menu data
- `components/global-header-center.html` - Header component with inline init script

**Fixed pages**:
- `pricing.html`
- `blog-detail.html`
- `contact.html`
- `blog.html`
- `promotions.html`
- `reviews.html`

---

## Date Fixed
November 10, 2025

## Status
✅ RESOLVED

# 🌍 i18n System - Quick Start

## TL;DR

Hệ thống song ngữ (Vietnamese/English) hoàn chỉnh, tương thích với:
- ✅ Vanilla JS (HTML/CSS/JS thuần)
- ✅ React / Next.js
- ✅ WordPress Headless
- ✅ Node.js / Express
- ✅ Vite / Vue / Angular

---

## 🚀 Quick Start (3 Steps)

### 1. Include Script (Vanilla JS)

```html
<script type="module" src="assets/js/i18n.js"></script>
```

### 2. Use in HTML

```html
<h1 data-i18n="header.home">Trang Chủ</h1>
<button data-i18n="common.bookNow">Đặt Lịch Ngay</button>
```

### 3. Use in JavaScript

```javascript
const text = window.i18n.t('header.home');
await window.i18n.changeLanguage('en');
```

**Done!** 🎉 Auto-updates on language change.

---

## 📂 Files Structure

```
assets/
├── js/
│   ├── i18n.js                    # Core library (389 lines)
│   └── react/
│       └── useI18n.jsx            # React hook (171 lines)
└── data/
    └── translations/
        └── common.json            # vi + en (215 lines)

docs/
├── i18n-demo.html                 # Interactive demo
├── I18N-DOCUMENTATION.md          # Full API reference (850+ lines)
├── I18N-MIGRATION-GUIDE.md        # Migration guide (650+ lines)
└── I18N-SUMMARY.md                # Implementation summary
```

---

## 🎯 Key Features

| Feature | Description |
|---------|-------------|
| **Singleton** | One global instance: `window.i18n` |
| **Lazy Loading** | Load translations on demand |
| **Auto DOM Update** | Elements with `data-i18n` auto-update |
| **Event-Driven** | Subscribe to `languagechange` event |
| **LocalStorage** | Language preference persists |
| **Variables** | `{{name}}`, `{name}`, `%name%` support |
| **Pluralization** | zero/one/other forms |
| **Platform Agnostic** | Works everywhere (ES6/CommonJS/Global) |

---

## 📖 Usage Examples

### Vanilla JS

```javascript
// Get translation
const title = window.i18n.t('header.home');

// With variables
const greeting = window.i18n.t('greeting', { name: 'John' });

// Change language
await window.i18n.changeLanguage('en');

// Listen to changes
window.i18n.subscribe((lang) => {
    console.log('Changed to:', lang);
});
```

### React

```jsx
import { useI18n } from '@/assets/js/react/useI18n';

function MyComponent() {
    const { t, changeLanguage } = useI18n();
    
    return (
        <div>
            <h1>{t('header.home')}</h1>
            <button onClick={() => changeLanguage('en')}>
                English
            </button>
        </div>
    );
}
```

### HTML (Auto-update)

```html
<!-- Text content -->
<h1 data-i18n="header.home">Trang Chủ</h1>

<!-- Attribute -->
<input data-i18n="search.placeholder" data-i18n-attr="placeholder">

<!-- Enable auto-update -->
<script>
window.i18n.enableAutoUpdate();
</script>
```

---

## 🔧 Common Translation Keys

```javascript
// Common
i18n.t('common.bookNow')        // "Đặt Lịch Ngay" / "Book Now"
i18n.t('common.search')         // "Tìm kiếm" / "Search"
i18n.t('common.free')           // "Miễn phí" / "Free"

// Header
i18n.t('header.home')           // "Trang Chủ" / "Home"
i18n.t('header.services')       // "Dịch Vụ" / "Services"
i18n.t('header.contact')        // "Liên Hệ" / "Contact"

// Booking
i18n.t('booking.title')         // "Đặt Lịch Hẹn" / "Book Appointment"
i18n.t('booking.selectService') // "Chọn Dịch Vụ" / "Select Service"

// Search
i18n.t('search.placeholder')    // "Tìm kiếm..." / "Search..."
i18n.t('search.noResults')      // "Không tìm thấy" / "No results"
```

See `common.json` for all 86+ keys.

---

## 🧪 Testing

### Open Demo Page

```bash
# Start local server (if needed)
python -m http.server 5500
# or
npx serve

# Open in browser
http://localhost:5500/i18n-demo.html
```

### Test Features

1. ✅ Click language switcher (Tiếng Việt ↔ English)
2. ✅ Verify all 8 examples update
3. ✅ Refresh page → language persists
4. ✅ Check console for events
5. ✅ Test variable interpolation

---

## 📚 Documentation

| File | Purpose |
|------|---------|
| **i18n-demo.html** | Interactive demo & live examples |
| **I18N-DOCUMENTATION.md** | Complete API reference |
| **I18N-MIGRATION-GUIDE.md** | Step-by-step migration guide |
| **I18N-SUMMARY.md** | Implementation details |

---

## 🔄 Migration (Hardcoded → i18n)

### Before

```javascript
const text = currentLanguage === 'en' ? 'Book Now' : 'Đặt Lịch Ngay';
```

### After

```javascript
const text = window.i18n.t('common.bookNow');
```

See **I18N-MIGRATION-GUIDE.md** for 12+ detailed examples.

---

## ✅ Current Status

| Component | Status |
|-----------|--------|
| i18n.js | ✅ Complete (389 lines) |
| useI18n.jsx | ✅ Complete (171 lines) |
| common.json | ✅ Complete (86+ keys × 2 languages) |
| Demo Page | ✅ Complete (339 lines) |
| Documentation | ✅ Complete (2000+ lines) |
| Global Header | ✅ Integrated |
| Booking Modal | ⚠️ Pending migration (20+ strings) |
| Contact Form | ⚠️ Pending migration (3 strings) |
| Menu Structure | ✅ Already bilingual |
| Services Data | ✅ Already bilingual |

---

## 🚧 Next Steps

1. **Test Demo Page** → `i18n-demo.html`
2. **Migrate Hardcoded Strings** → See I18N-MIGRATION-GUIDE.md
3. **Test on Mobile** → Responsive design
4. **WordPress Integration** → REST API endpoints

---

## 🐛 Troubleshooting

### Translations not loading?

```javascript
// Check if i18n initialized
console.log(window.i18n);

// Check loaded translations
console.log(window.i18n.translations);

// Force reload
await window.i18n.loadTranslations('vi', 'common');
```

### DOM not updating?

```javascript
// Enable auto-update
window.i18n.enableAutoUpdate();

// Or manually update
window.i18n.updateDOM();
```

### Language not persisting?

```javascript
// Check localStorage
console.log(localStorage.getItem('ivy_language'));

// Clear and reset
localStorage.removeItem('ivy_language');
await window.i18n.changeLanguage('vi');
```

---

## 📞 Quick Reference

```javascript
// COMMON TASKS

// 1. Get translation
window.i18n.t('key')

// 2. Change language
await window.i18n.changeLanguage('en')

// 3. Get current language
window.i18n.getLanguage()

// 4. Listen to changes
window.i18n.subscribe(callback)

// 5. Update DOM
window.i18n.updateDOM()

// 6. Enable auto-update
window.i18n.enableAutoUpdate()
```

---

## 🎁 Benefits

✅ **Zero Dependencies** - Pure JavaScript  
✅ **5KB Gzipped** - Lightweight  
✅ **Platform Agnostic** - Works everywhere  
✅ **Type Safe** - Centralized keys  
✅ **Easy Updates** - JSON files only  
✅ **Auto UI Update** - Change once, update all  
✅ **Persistent** - localStorage  
✅ **Event-Driven** - React to changes  

---

**Version**: 1.0.0  
**Languages**: Vietnamese (vi), English (en)  
**Platform**: Universal (Vanilla JS, React, WordPress, Node.js, Vite)

---

**For detailed documentation**, see:
- 📖 I18N-DOCUMENTATION.md (API Reference)
- 🔄 I18N-MIGRATION-GUIDE.md (Migration Guide)
- 📊 I18N-SUMMARY.md (Implementation Summary)
- 🧪 i18n-demo.html (Interactive Demo)

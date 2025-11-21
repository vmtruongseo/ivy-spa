# IVY SPA - i18n System Documentation

## 🌍 Universal Internationalization System

Hệ thống song ngữ được thiết kế để **tương thích với mọi platform**:
- ✅ Vanilla JS (Static HTML)
- ✅ React/Next.js
- ✅ WordPress Headless
- ✅ Node.js/Express
- ✅ Vite/Vue/Angular

---

## 📦 Architecture

### Core Components

```
assets/
├── js/
│   ├── i18n.js                 # Core i18n class (Universal)
│   └── react/
│       └── useI18n.jsx         # React Hook wrapper
└── data/
    └── translations/
        ├── common.json         # Common translations (vi + en)
        ├── services.json       # Service-specific (future)
        └── pages/              # Page-specific (future)
            ├── home.json
            ├── about.json
            └── ...
```

### Design Principles

1. **Singleton Pattern** - One global instance
2. **Event-Driven** - Notify all subscribers on language change
3. **Lazy Loading** - Load translations on demand
4. **LocalStorage Persistence** - Remember user preference
5. **Fallback Support** - Always have a backup language

---

## 🚀 Quick Start

### 1. Vanilla JS / Static HTML

#### Include Script

```html
<!-- Auto-initializes on page load -->
<script type="module" src="assets/js/i18n.js"></script>
```

#### Use in HTML (Auto-update)

```html
<!-- Text content -->
<h1 data-i18n="header.home">Trang Chủ</h1>

<!-- Attribute (placeholder, title, etc) -->
<input data-i18n="search.placeholder" data-i18n-attr="placeholder" />

<!-- Multiple elements -->
<button data-i18n="common.bookNow">Đặt Lịch Ngay</button>
<p data-i18n="footer.allRightsReserved">Bản quyền</p>
```

#### Use in JavaScript

```javascript
// Wait for i18n to be ready
document.addEventListener('DOMContentLoaded', async () => {
    await window.i18n.init();
    
    // Get translation
    const text = window.i18n.t('header.home');
    console.log(text); // "Trang Chủ" or "Home"
    
    // Change language
    await window.i18n.changeLanguage('en');
    
    // With variables
    const greeting = window.i18n.t('greeting', {
        name: 'John',
        spa: 'IVY Beauty Spa'
    });
});
```

#### Listen to Language Changes

```javascript
// Subscribe to changes
window.i18n.subscribe((newLang) => {
    console.log('Language changed to:', newLang);
    // Update your custom UI
});

// Or listen to custom event
window.addEventListener('languagechange', (e) => {
    console.log('New language:', e.detail.language);
});
```

---

### 2. React / Next.js

#### Setup Provider (Optional but Recommended)

```jsx
// _app.js or layout.js
import { I18nProvider } from '@/assets/js/react/useI18n';

function App({ Component, pageProps }) {
    return (
        <I18nProvider namespace="common">
            <Component {...pageProps} />
        </I18nProvider>
    );
}
```

#### Use Hook

```jsx
import { useI18n } from '@/assets/js/react/useI18n';

function MyComponent() {
    const { t, language, changeLanguage, isLoading } = useI18n();
    
    return (
        <div>
            <h1>{t('header.home')}</h1>
            
            <button onClick={() => changeLanguage('en')}>
                English
            </button>
            
            {isLoading && <Spinner />}
        </div>
    );
}
```

#### With Variables

```jsx
const greeting = t('welcome', {
    name: user.name,
    spa: 'IVY Beauty Spa'
});
```

#### Pluralization

```jsx
const { tp } = useI18n();

// Translation file:
// "items": { "zero": "Không có", "one": "{{count}} item", "other": "{{count}} items" }

const text = tp('items', itemCount);
```

---

### 3. WordPress Headless (GraphQL/REST API)

#### Load Translations from WP

```javascript
// Custom fetch for WordPress
const i18n = new I18n({
    fetchTranslations: async (lang, namespace) => {
        const response = await fetch(`/wp-json/ivy/v1/translations/${lang}/${namespace}`);
        return response.json();
    }
});
```

#### WP REST API Endpoint (functions.php)

```php
add_action('rest_api_init', function() {
    register_rest_route('ivy/v1', '/translations/(?P<lang>[a-z]{2})/(?P<namespace>[a-zA-Z-]+)', [
        'methods' => 'GET',
        'callback' => 'ivy_get_translations',
    ]);
});

function ivy_get_translations($request) {
    $lang = $request['lang'];
    $namespace = $request['namespace'];
    
    // Load from JSON file or database
    $file = get_template_directory() . "/translations/{$namespace}.json";
    $data = json_decode(file_get_contents($file), true);
    
    return $data[$lang] ?? [];
}
```

---

### 4. Node.js / Express

#### Server-side Setup

```javascript
// server.js
import I18n from './assets/js/i18n.js';

const i18n = new I18n({
    defaultLanguage: 'vi',
    translationsPath: './assets/data/translations/'
});

await i18n.init();

app.get('/api/translations/:lang/:namespace', async (req, res) => {
    const { lang, namespace } = req.params;
    const translations = await i18n.loadTranslations(lang, namespace);
    res.json(translations);
});
```

#### SSR with Express

```javascript
app.get('/:lang?/*', async (req, res) => {
    const lang = req.params.lang || 'vi';
    await i18n.changeLanguage(lang);
    
    const html = renderTemplate({
        title: i18n.t('header.home'),
        content: i18n.t('page.content')
    });
    
    res.send(html);
});
```

---

## 📝 Translation File Format

### Structure

```json
{
  "vi": {
    "common": {
      "search": "Tìm kiếm",
      "bookNow": "Đặt Lịch Ngay"
    },
    "header": {
      "home": "Trang Chủ",
      "services": "Dịch Vụ"
    }
  },
  "en": {
    "common": {
      "search": "Search",
      "bookNow": "Book Now"
    },
    "header": {
      "home": "Home",
      "services": "Services"
    }
  }
}
```

### Nested Keys (Dot Notation)

```javascript
// Access: i18n.t('header.navigation.home')
{
  "header": {
    "navigation": {
      "home": "Trang Chủ",
      "about": "Về Chúng Tôi"
    }
  }
}
```

### Variable Interpolation

```json
{
  "greeting": "Xin chào {{name}}, chào mừng đến với {{spa}}!",
  "priceRange": "Từ {{min}} đến {{max}}"
}
```

```javascript
i18n.t('greeting', { name: 'John', spa: 'IVY SPA' });
// → "Xin chào John, chào mừng đến với IVY SPA!"
```

### Pluralization

```json
{
  "items": {
    "zero": "Không có item",
    "one": "{{count}} item",
    "other": "{{count}} items"
  }
}
```

```javascript
i18n.tp('items', 0);  // "Không có item"
i18n.tp('items', 1);  // "1 item"
i18n.tp('items', 5);  // "5 items"
```

---

## 🔧 API Reference

### Core Methods

#### `i18n.init(namespace = 'common')`
Initialize i18n system and load translations.

```javascript
await i18n.init('common');
```

#### `i18n.t(key, options = {})`
Get translation by key.

```javascript
// Basic
i18n.t('header.home');

// With variables
i18n.t('greeting', { name: 'John' });

// Different namespace
i18n.t('services.facial', { namespace: 'services' });
```

#### `i18n.tp(key, count, options = {})`
Get translation with pluralization.

```javascript
i18n.tp('items', 5);
```

#### `i18n.changeLanguage(lang)`
Change current language.

```javascript
await i18n.changeLanguage('en');
```

#### `i18n.getLanguage()`
Get current language code.

```javascript
const lang = i18n.getLanguage(); // 'vi' or 'en'
```

#### `i18n.subscribe(callback)`
Subscribe to language changes.

```javascript
const unsubscribe = i18n.subscribe((newLang) => {
    console.log('Changed to:', newLang);
});

// Later: unsubscribe()
```

#### `i18n.updateDOM()`
Update all elements with `data-i18n` attribute.

```javascript
i18n.updateDOM();
```

#### `i18n.enableAutoUpdate()`
Enable automatic DOM updates on language change.

```javascript
i18n.enableAutoUpdate();
```

---

## 🎯 Integration Examples

### With Booking Modal

```javascript
// booking-modal.js
let currentLanguage = 'vi';

// Listen to language changes
window.addEventListener('ivy:languagechange', (e) => {
    currentLanguage = e.detail.language;
    updateBookingModal();
});

function updateBookingModal() {
    document.querySelector('.modal-title').textContent = 
        window.i18n.t('booking.title');
    
    document.querySelector('.select-service-label').textContent = 
        window.i18n.t('booking.selectService');
}
```

### With Menu Renderer

```javascript
// menu-renderer.js
class MenuRenderer {
    constructor(options) {
        this.language = window.i18n?.getLanguage() || 'vi';
        
        // Listen to language changes
        window.addEventListener('languagechange', (e) => {
            this.language = e.detail.language;
            this.renderMenu();
        });
    }
    
    getMenuItemName(item) {
        return item.name[this.language] || item.name.vi;
    }
}
```

### With Search Function

```javascript
// global-search.js
function renderSearchResults(results) {
    return results.map(item => {
        const name = item.name[window.i18n.getLanguage()];
        const viewText = window.i18n.t('search.viewService');
        
        return `
            <div class="search-result">
                <h3>${name}</h3>
                <a href="${item.url}">${viewText}</a>
            </div>
        `;
    });
}
```

---

## 🔄 Migration Guide

### From Static Text to i18n

#### Before:
```html
<h1>Trang Chủ</h1>
<button>Đặt Lịch Ngay</button>
```

#### After:
```html
<h1 data-i18n="header.home">Trang Chủ</h1>
<button data-i18n="common.bookNow">Đặt Lịch Ngay</button>
```

### From Inline Conditions to i18n

#### Before:
```javascript
const text = lang === 'en' ? 'Book Now' : 'Đặt Lịch Ngay';
```

#### After:
```javascript
const text = i18n.t('common.bookNow');
```

---

## ✅ Best Practices

### 1. **Organize by Namespace**

```
translations/
├── common.json       # Shared across all pages
├── services.json     # Service-related
├── booking.json      # Booking flow
└── pages/
    ├── home.json     # Homepage specific
    └── about.json    # About page specific
```

### 2. **Use Semantic Keys**

```json
// ❌ Bad
{ "text1": "Home", "text2": "Services" }

// ✅ Good
{ "header.home": "Home", "header.services": "Services" }
```

### 3. **Keep Translations Flat When Possible**

```json
// Avoid deep nesting
{
  "page": {
    "section": {
      "subsection": {
        "item": "Value"  // Too deep!
      }
    }
  }
}

// Better
{
  "page.section.item": "Value"
}
```

### 4. **Use Variables for Dynamic Content**

```json
{
  "welcome": "Welcome {{name}}",
  "priceFrom": "From {{price}}",
  "duration": "{{minutes}} minutes"
}
```

### 5. **Handle Missing Translations Gracefully**

```javascript
// Always provide fallback
const title = i18n.t('page.title') || 'Default Title';
```

---

## 🧪 Testing

### Test Translation Keys

```javascript
// Check if key exists
const hasKey = i18n.t('header.home') !== 'header.home';

// Test all languages
['vi', 'en'].forEach(async lang => {
    await i18n.changeLanguage(lang);
    console.log(`Home (${lang}):`, i18n.t('header.home'));
});
```

### Test Auto-Update

```html
<div id="test-element" data-i18n="header.home"></div>

<script>
async function testAutoUpdate() {
    const el = document.getElementById('test-element');
    
    await i18n.changeLanguage('vi');
    console.assert(el.textContent === 'Trang Chủ');
    
    await i18n.changeLanguage('en');
    console.assert(el.textContent === 'Home');
}
</script>
```

---

## 📊 Performance

- **Initial Load**: ~5KB (i18n.js + common.json)
- **Per Language**: ~2-3KB per namespace
- **Lazy Loading**: Only load namespaces when needed
- **Caching**: Translations cached in memory
- **LocalStorage**: User preference persisted

---

## 🐛 Troubleshooting

### Translations Not Loading

```javascript
// Check if i18n is initialized
if (!window.i18n) {
    console.error('i18n not loaded');
}

// Check network requests
console.log('Loading translations...');
await i18n.init();
console.log('Translations loaded:', i18n.translations);
```

### DOM Not Updating

```javascript
// Ensure auto-update is enabled
i18n.enableAutoUpdate();

// Or manually update
i18n.updateDOM();
```

### Language Not Changing

```javascript
// Check if language is supported
const supported = i18n.getSupportedLanguages();
console.log('Supported:', supported);

// Force reload translations
await i18n.loadTranslations('en', 'common');
await i18n.changeLanguage('en');
```

---

## 🚀 Future Enhancements

- [ ] ICU Message Format support
- [ ] Date/time localization
- [ ] Number formatting
- [ ] Currency conversion
- [ ] RTL language support
- [ ] Translation management UI
- [ ] Auto-detection from browser
- [ ] Server-side rendering optimization

---

## 📚 Resources

- **Demo Page**: `/i18n-demo.html`
- **Translation Files**: `/assets/data/translations/`
- **Core Library**: `/assets/js/i18n.js`
- **React Hook**: `/assets/js/react/useI18n.jsx`

---

**Version**: 1.0.0  
**Compatible**: Vanilla JS, React, WordPress, Node.js, Vite  
**License**: IVY Beauty & Spa Proprietary

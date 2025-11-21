# Migration Guide: Hardcoded Strings → i18n System

## 📋 Overview

This guide shows how to migrate existing hardcoded bilingual strings to the centralized i18n system.

---

## 🎯 Migration Targets

### Priority Files

1. **booking-modal.js** - 20+ instances
2. **contact-form-loader.js** - 3 instances
3. **global-header.js** - Already integrated ✅

---

## 🔧 Migration Steps

### Step 1: Identify Hardcoded Patterns

Search for these patterns:

```javascript
// Pattern 1: Ternary operator
currentLanguage === 'en' ? 'English' : 'Vietnamese'
lang === 'en' ? 'English' : 'Vietnamese'

// Pattern 2: If-else blocks
if (currentLanguage === 'en') {
    return 'English';
} else {
    return 'Vietnamese';
}

// Pattern 3: Switch statements
switch (currentLanguage) {
    case 'en': return 'English';
    case 'vi': return 'Vietnamese';
}
```

### Step 2: Add Translations to common.json

**Before migration**, ensure translation keys exist in `/assets/data/translations/common.json`:

```json
{
  "vi": {
    "booking": {
      "unsavedChanges": "Bạn có thông tin chưa hoàn tất..."
    }
  },
  "en": {
    "booking": {
      "unsavedChanges": "You have unsaved changes..."
    }
  }
}
```

### Step 3: Replace Code

**Before:**
```javascript
const message = currentLanguage === 'en' 
    ? 'You have unsaved changes. Are you sure you want to close?' 
    : 'Bạn có thông tin chưa hoàn tất. Bạn có chắc muốn đóng?';
```

**After:**
```javascript
const message = window.i18n.t('booking.unsavedChanges');
```

---

## 📝 Example Migrations

### Example 1: booking-modal.js Line 128

**Current Code:**
```javascript
if (confirm(currentLanguage === 'en' 
    ? 'You have unsaved changes. Are you sure you want to close?' 
    : 'Bạn có thông tin chưa hoàn tất. Bạn có chắc muốn đóng?')) {
    closeModal();
}
```

**Migration:**

1. Add to `common.json`:
```json
{
  "vi": {
    "booking": {
      "unsavedChanges": "Bạn có thông tin chưa hoàn tất. Bạn có chắc muốn đóng?"
    }
  },
  "en": {
    "booking": {
      "unsavedChanges": "You have unsaved changes. Are you sure you want to close?"
    }
  }
}
```

2. Update code:
```javascript
if (confirm(window.i18n.t('booking.unsavedChanges'))) {
    closeModal();
}
```

---

### Example 2: booking-modal.js Line 319 (Price Display)

**Current Code:**
```javascript
return currentLanguage === 'en' ? 'Free' : 'Miễn phí';
```

**Migration:**

1. Translation already exists in `common.json`:
```json
{
  "vi": { "common": { "free": "Miễn phí" } },
  "en": { "common": { "free": "Free" } }
}
```

2. Update code:
```javascript
return window.i18n.t('common.free');
```

---

### Example 3: booking-modal.js Line 332 (Duration Format)

**Current Code:**
```javascript
return `${minutes} ${currentLanguage === 'en' ? 'min' : 'phút'}`;
```

**Migration:**

1. Translation already exists:
```json
{
  "vi": { "common": { "min": "phút" } },
  "en": { "common": { "min": "min" } }
}
```

2. Update code:
```javascript
return `${minutes} ${window.i18n.t('common.min')}`;
```

---

### Example 4: booking-modal.js Line 341 (Search Title)

**Current Code:**
```javascript
<h3>${currentLanguage === 'en' ? 'Search Services' : 'Tìm Kiếm Dịch Vụ'}</h3>
```

**Migration:**

1. Translation already exists:
```json
{
  "vi": { "booking": { "searchServices": "Tìm Kiếm Dịch Vụ" } },
  "en": { "booking": { "searchServices": "Search Services" } }
}
```

2. Update code:
```javascript
<h3>${window.i18n.t('booking.searchServices')}</h3>
```

---

### Example 5: booking-modal.js Line 359 (Search Results Count)

**Current Code:**
```javascript
const text = `${currentLanguage === 'en' ? 'Found' : 'Tìm thấy'} ${filteredServices.length} ${currentLanguage === 'en' ? 'services' : 'dịch vụ'}`;
```

**Migration:**

1. Add composite translation with variables:
```json
{
  "vi": { 
    "booking": { 
      "foundResults": "Tìm thấy {{count}} dịch vụ" 
    } 
  },
  "en": { 
    "booking": { 
      "foundResults": "Found {{count}} services" 
    } 
  }
}
```

2. Update code:
```javascript
const text = window.i18n.t('booking.foundResults', { 
    count: filteredServices.length 
});
```

---

### Example 6: booking-modal.js Line 371 (Filter Label)

**Current Code:**
```javascript
<label>${currentLanguage === 'en' ? 'Filter by Category' : 'Lọc Theo Nhóm Dịch Vụ'}</label>
```

**Migration:**

1. Translation already exists:
```json
{
  "vi": { "booking": { "filterByCategory": "Lọc Theo Nhóm Dịch Vụ" } },
  "en": { "booking": { "filterByCategory": "Filter by Category" } }
}
```

2. Update code:
```javascript
<label>${window.i18n.t('booking.filterByCategory')}</label>
```

---

### Example 7: booking-modal.js Line 384 (All Services)

**Current Code:**
```javascript
<p>${currentLanguage === 'en' ? 'All Services' : 'Tất Cả Dịch Vụ'}</p>
```

**Migration:**

1. Translation already exists:
```json
{
  "vi": { "booking": { "allServices": "Tất Cả Dịch Vụ" } },
  "en": { "booking": { "allServices": "All Services" } }
}
```

2. Update code:
```javascript
<p>${window.i18n.t('booking.allServices')}</p>
```

---

### Example 8: booking-modal.js Line 406-407 (Select Services Header)

**Current Code:**
```javascript
const header = `
    ${currentLanguage === 'en' ? 'Select Services' : 'Chọn Dịch Vụ'} 
    <span>(${currentLanguage === 'en' ? 'Select one or more' : 'Có thể chọn nhiều dịch vụ'})</span>
`;
```

**Migration:**

1. Translations already exist:
```json
{
  "vi": { 
    "booking": { 
      "selectService": "Chọn Dịch Vụ",
      "selectOneOrMore": "Có thể chọn nhiều dịch vụ"
    } 
  },
  "en": { 
    "booking": { 
      "selectService": "Select Services",
      "selectOneOrMore": "Select one or more"
    } 
  }
}
```

2. Update code:
```javascript
const header = `
    ${window.i18n.t('booking.selectService')} 
    <span>(${window.i18n.t('booking.selectOneOrMore')})</span>
`;
```

---

### Example 9: booking-modal.js Line 414-417 (Selected Services Counter)

**Current Code:**
```javascript
const counterText = `
    <span>${currentLanguage === 'en' ? 'Selected Services' : 'Dịch Vụ Đã Chọn'}: ${bookingData.services.length}</span>
    <button>${currentLanguage === 'en' ? 'Clear all' : 'Xóa tất cả'}</button>
`;
```

**Migration:**

1. Add composite translation:
```json
{
  "vi": { 
    "booking": { 
      "selectedCount": "Dịch Vụ Đã Chọn: {{count}}",
      "clearAll": "Xóa tất cả"
    } 
  },
  "en": { 
    "booking": { 
      "selectedCount": "Selected Services: {{count}}",
      "clearAll": "Clear all"
    } 
  }
}
```

2. Update code:
```javascript
const counterText = `
    <span>${window.i18n.t('booking.selectedCount', { count: bookingData.services.length })}</span>
    <button>${window.i18n.t('booking.clearAll')}</button>
`;
```

---

### Example 10: booking-modal.js Line 487 (FREE Badge)

**Current Code:**
```javascript
const badge = isFreeService 
    ? `<span>${currentLanguage === 'en' ? 'FREE' : 'MIỄN PHÍ'}</span>` 
    : '';
```

**Migration:**

1. Add uppercase variant:
```json
{
  "vi": { "common": { "freeTag": "MIỄN PHÍ" } },
  "en": { "common": { "freeTag": "FREE" } }
}
```

2. Update code:
```javascript
const badge = isFreeService 
    ? `<span>${window.i18n.t('common.freeTag')}</span>` 
    : '';
```

---

### Example 11: contact-form-loader.js Line 44

**Current Code:**
```javascript
const placeholder = (contactFormCurrentLang === 'en' ? 'Select location' : 'Chọn chi nhánh') + ' *';
```

**Migration:**

1. Translation already exists:
```json
{
  "vi": { "contact": { "selectLocation": "Chọn chi nhánh" } },
  "en": { "contact": { "selectLocation": "Select location" } }
}
```

2. Update code:
```javascript
const placeholder = window.i18n.t('contact.selectLocation') + ' *';
```

---

### Example 12: contact-form-loader.js Line 55 (Main Location Label)

**Current Code:**
```javascript
if (location.isMain) {
    option.textContent += ' ' + (contactFormCurrentLang === 'en' ? '(Main)' : '(Chính)');
}
```

**Migration:**

1. Translation already exists:
```json
{
  "vi": { "contact": { "main": "Chính" } },
  "en": { "contact": { "main": "Main" } }
}
```

2. Update code:
```javascript
if (location.isMain) {
    option.textContent += ` (${window.i18n.t('contact.main')})`;
}
```

---

## 🔄 Listen to Language Changes

After migration, ensure your code updates when language changes:

### Method 1: Subscribe to i18n events

```javascript
// In your module initialization
window.i18n.subscribe((newLang) => {
    console.log('Language changed to:', newLang);
    rerenderYourComponent();
});
```

### Method 2: Listen to custom events

```javascript
window.addEventListener('languagechange', (e) => {
    console.log('New language:', e.detail.language);
    updateYourUI();
});

// Or IVY-specific event
window.addEventListener('ivy:languagechange', (e) => {
    console.log('IVY language changed:', e.detail.language);
    refreshData();
});
```

### Method 3: Auto-update DOM elements

For static HTML that doesn't need JavaScript re-rendering:

```html
<!-- Add data-i18n attribute -->
<h1 data-i18n="booking.title">Đặt Lịch Hẹn</h1>
<button data-i18n="common.bookNow">Đặt Lịch Ngay</button>

<!-- Auto-updates when language changes -->
<script>
window.i18n.enableAutoUpdate(); // Enable once
</script>
```

---

## 📊 Complete Migration Checklist

### booking-modal.js

- [ ] Line 128: unsavedChanges confirmation
- [ ] Line 319: Free price display
- [ ] Line 332: Duration format (min)
- [ ] Line 341: Search Services title
- [ ] Line 346: Search placeholder
- [ ] Line 359: Found results count (2 instances)
- [ ] Line 371: Filter by Category
- [ ] Line 384: All Services
- [ ] Line 406: Select Services
- [ ] Line 407: Select one or more
- [ ] Line 414: Selected Services counter
- [ ] Line 417: Clear all button
- [ ] Line 487: FREE badge
- [ ] Line 498: No services found
- [ ] Line 655: Free price (duplicate)
- [ ] Line 661: Duration format (duplicate)
- [ ] Line 679: Free skin analysis message
- [ ] Line 685: Booking Confirmation title

### contact-form-loader.js

- [ ] Line 44: Select location placeholder
- [ ] Line 55: (Main) location label
- [ ] Line 71: Select service placeholder

### Other Files

- [ ] Search for additional `lang === 'en'` patterns
- [ ] Update menu-structure.json to bilingual format
- [ ] Update services.json to bilingual format

---

## ✅ Validation

After migration, test:

1. **Language Switching**: Click language switcher, verify all text updates
2. **LocalStorage**: Refresh page, language preference persists
3. **Events**: Subscribe to events, verify they fire on change
4. **Fallbacks**: Remove a translation key, ensure fallback works
5. **Variables**: Test translations with {{variables}}

---

## 🎁 Benefits After Migration

✅ **Single Source of Truth**: All translations in JSON files  
✅ **Easy Translation Updates**: No code changes needed  
✅ **Consistency**: Same translation used everywhere  
✅ **Type Safety**: Centralized key management  
✅ **Platform Agnostic**: Works in Vanilla JS, React, WordPress, Node.js  
✅ **Auto-Update**: Change language once, entire UI updates  
✅ **Performance**: Translations cached in memory  
✅ **Maintainability**: Add new languages without touching code

---

## 🚀 Next Steps

1. Complete booking-modal.js migration (highest priority)
2. Complete contact-form-loader.js migration
3. Add bilingual support to data files:
   - menu-structure.json: `{ "name": { "vi": "...", "en": "..." } }`
   - services.json: `{ "name": { "vi": "...", "en": "..." } }`
4. Create services.json translation namespace for service-specific content
5. Test thoroughly across all pages

---

**Migration Template:**

```javascript
// BEFORE
const text = currentLanguage === 'en' ? 'English' : 'Vietnamese';

// STEP 1: Add to common.json
{
  "vi": { "namespace": { "key": "Vietnamese" } },
  "en": { "namespace": { "key": "English" } }
}

// STEP 2: Replace code
const text = window.i18n.t('namespace.key');

// STEP 3: Test language switching
```

---

**Questions?** See `I18N-DOCUMENTATION.md` for full API reference.

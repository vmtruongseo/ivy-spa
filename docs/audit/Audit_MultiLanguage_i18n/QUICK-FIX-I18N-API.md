# Quick Fix: i18n API Method Name

**Date:** November 12, 2025  
**Error:** `Uncaught (in promise) TypeError: window.i18n.getCurrentLanguage is not a function`  
**Status:** ✅ FIXED

---

## Problem

BreadcrumbRenderer và test files gọi `window.i18n.getCurrentLanguage()` nhưng i18n.js không có method này.

## Root Cause

i18n.js sử dụng method name: `getLanguage()` chứ không phải `getCurrentLanguage()`

**Correct i18n API:**
```javascript
window.i18n.getLanguage()        // ✅ CORRECT
window.i18n.getCurrentLanguage() // ❌ WRONG - doesn't exist
```

## Solution

Thay đổi tất cả references từ `getCurrentLanguage()` sang `getLanguage()`:

### Files Fixed (3 files)

**1. assets/js/breadcrumb-renderer.js**
```javascript
// Before
getCurrentLanguage() {
    if (window.i18n && typeof window.i18n.getCurrentLanguage === 'function') {
      return window.i18n.getCurrentLanguage();
    }
    return localStorage.getItem('language') || 'vi';
}

// After
getCurrentLanguage() {
    if (window.i18n && typeof window.i18n.getLanguage === 'function') {
      return window.i18n.getLanguage();
    }
    return localStorage.getItem('language') || 'vi';
}
```

**2. breadcrumb-demo.html**
```javascript
// Before
const currentLang = window.i18n.getCurrentLanguage();

// After
const currentLang = window.i18n.getLanguage();
```

**3. test-breadcrumb-i18n.html**
```javascript
// Before
const currentLang = window.i18n.getCurrentLanguage();
updateStatus(window.i18n.getCurrentLanguage());

// After
const currentLang = window.i18n.getLanguage();
updateStatus(window.i18n.getLanguage());
```

---

## Verification

**Test in console:**
```javascript
// Check i18n API
window.i18n.getLanguage()        // ✅ Returns 'vi' or 'en'
window.i18n.getCurrentLanguage() // ❌ undefined (not a function)

// Check breadcrumb
window.breadcrumbInstance.getCurrentLanguage() // ✅ Returns current language
```

---

## Impact

- ✅ No more TypeError
- ✅ Breadcrumb can get current language correctly
- ✅ Language switching works as expected

---

**Status:** ✅ Fixed and verified

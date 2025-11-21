# Language State Synchronization Test

## 🎯 Test Objectives
Verify language state is synchronized across:
1. localStorage
2. i18n.currentLanguage
3. MenuRenderer language
4. Language button displays (all 3 header variants)
5. Mobile menu items
6. Page navigation

## 📋 Test Cases

### Test 1: Fresh Page Load (No localStorage)
**Steps:**
1. Clear localStorage: `localStorage.clear()`
2. Reload page: `F5`

**Expected:**
- ✅ All language buttons show "VI"
- ✅ Menu displays Vietnamese
- ✅ Mobile menu displays Vietnamese
- ✅ localStorage.getItem('ivy_language') = 'vi'
- ✅ window.i18n.getLanguage() = 'vi'

**Console Check:**
```javascript
console.log('Storage:', localStorage.getItem('ivy_language'));
console.log('i18n:', window.i18n.getLanguage());
console.log('MenuRenderer:', window.menuRenderer.language);
console.log('Buttons:', document.querySelectorAll('#current-lang, #current-lang-transparent, #current-lang-center'));
```

---

### Test 2: Page Load with Existing Language (EN)
**Steps:**
1. Set localStorage: `localStorage.setItem('ivy_language', 'en')`
2. Reload page: `F5`

**Expected:**
- ✅ All language buttons show "EN"
- ✅ Menu displays English
- ✅ Mobile menu displays English
- ✅ localStorage.getItem('ivy_language') = 'en'
- ✅ window.i18n.getLanguage() = 'en'
- ✅ window.menuRenderer.language = 'en'

**Console Logs to Verify:**
```
[Menu Init] Syncing with localStorage: en
[Menu Init] Initializing MenuRenderer with language: en
✅ Menu initialized with language: en
[Language Sync] Syncing language buttons with: en
[Language Sync] ✅ Synced X buttons and Y options
```

---

### Test 3: Language Switch VI → EN (First Click)
**Steps:**
1. Start with VI (clear localStorage, reload)
2. Click language dropdown
3. Select "EN"

**Expected:**
- ✅ Menu changes to English IMMEDIATELY
- ✅ Mobile menu (if opened) shows English
- ✅ ALL language buttons show "EN"
- ✅ localStorage updated to 'en'
- ✅ Button active state switches to EN option

**Console Logs:**
```
[Language Switcher] Click detected on option: <button data-lang="en">
[Language Switcher] Selected language: en
[i18n.changeLanguage] Called with lang: en
[i18n.changeLanguage] Loading translations for: en common
[Header] Language changed to: en
[MenuRenderer] setLanguage called - OLD: vi → NEW: en
[Language Switcher] Updated 3 language button texts to: EN
```

---

### Test 4: Language Switch EN → VI (Second Click)
**Steps:**
1. From EN state (after Test 3)
2. Click language dropdown
3. Select "VI"

**Expected:**
- ✅ Menu changes to Vietnamese IMMEDIATELY
- ✅ ALL language buttons show "VI"
- ✅ localStorage updated to 'vi'
- ✅ Mobile menu synced

**Console Check:**
```
[i18n.changeLanguage] Called with lang: vi
[Header] Language changed to: vi
[MenuRenderer] setLanguage called - OLD: en → NEW: vi
[Language Switcher] Updated 3 language button texts to: VI
```

---

### Test 5: Cross-Page Navigation
**Steps:**
1. On home.html, switch to EN
2. Navigate to about.html
3. Check language state

**Expected:**
- ✅ about.html loads with EN
- ✅ Language button shows "EN"
- ✅ Menu displays English
- ✅ Mobile menu displays English

**Verify:**
```javascript
// On about.html after navigation
localStorage.getItem('ivy_language') // Should be 'en'
window.i18n.getLanguage() // Should be 'en'
window.menuRenderer.language // Should be 'en'
```

---

### Test 6: Mobile Menu Sync
**Steps:**
1. Set language to EN
2. Open mobile menu (hamburger button)
3. Check menu items

**Expected:**
- ✅ nav.about → "ABOUT IVY"
- ✅ nav.services → "SERVICES"
- ✅ nav.promotions → "PROMOTIONS"
- ✅ nav.bookNow → "Book Now"

**Then:**
4. Switch to VI
5. Mobile menu auto-updates (if already open)

**Expected:**
- ✅ nav.about → "Về IVY"
- ✅ nav.services → "Dịch Vụ"
- ✅ nav.promotions → "Khuyến Mãi"

---

### Test 7: Multiple Header Variants on Same Page
**Steps:**
1. On a page with multiple headers (rare, but test in dev)
2. Switch language in ONE header
3. Check ALL headers

**Expected:**
- ✅ ALL headers show same language
- ✅ All dropdown active states match
- ✅ All language button texts match

---

### Test 8: localStorage Persistence After Reload
**Steps:**
1. Set language to EN
2. Wait 2 seconds
3. Hard reload: `Ctrl+Shift+R`

**Expected:**
- ✅ Page loads with EN
- ✅ No flash of VI content
- ✅ MenuRenderer initializes with EN immediately

---

## 🐛 Known Issues & Fixes

### Issue 1: Menu Initializes with Wrong Language
**Symptom:** localStorage = 'en' but menu shows Vietnamese on first load

**Root Cause:** MenuRenderer initialized before i18n finishes loading translations

**Fix Applied:** 
```javascript
// In global-header-*.html initializeMenu()
const storedLang = localStorage.getItem('ivy_language');
if (storedLang && storedLang !== currentLang) {
    console.log('[Menu Init] Syncing with localStorage:', storedLang);
    currentLang = storedLang;
}
```

### Issue 2: Language Button Not Synced Across Headers
**Symptom:** Click EN in transparent header, but center header still shows VI

**Fix Applied:**
```javascript
// Update ALL language button texts
const allLangTexts = document.querySelectorAll('#current-lang, #current-lang-transparent, #current-lang-center');
allLangTexts.forEach(langText => {
    langText.textContent = selectedLang.toUpperCase();
});
```

### Issue 3: Active State Not Synced on Page Load
**Symptom:** Button shows "EN" but VI option has checkmark

**Fix Applied:**
```javascript
function syncLanguageButtonsWithStorage() {
    // Update button texts + active states
    allLangOptions.forEach(option => {
        if (optionLang === currentLang) {
            option.classList.add('active');
            checkIcon.classList.remove('opacity-0');
        } else {
            option.classList.remove('active');
            checkIcon.classList.add('opacity-0');
        }
    });
}
```

---

## 📊 Diagnostic Commands

```javascript
// Quick State Check
function checkLanguageState() {
    console.log('=== LANGUAGE STATE ===');
    console.log('localStorage:', localStorage.getItem('ivy_language'));
    console.log('i18n.currentLanguage:', window.i18n?.getLanguage());
    console.log('MenuRenderer.language:', window.menuRenderer?.language);
    
    const buttons = document.querySelectorAll('#current-lang, #current-lang-transparent, #current-lang-center');
    console.log('Language Buttons:', Array.from(buttons).map(b => b.textContent));
    
    const activeOptions = document.querySelectorAll('.lang-option.active, .lang-option-transparent.active');
    console.log('Active Options:', Array.from(activeOptions).map(o => o.getAttribute('data-lang')));
    
    console.log('======================');
}

// Run in console
checkLanguageState();
```

```javascript
// Force Language Change Test
async function testLanguageChange(lang) {
    console.log(`\n>>> Testing language change to: ${lang}`);
    await window.i18n.changeLanguage(lang);
    setTimeout(() => {
        checkLanguageState();
    }, 500);
}

// Test EN
testLanguageChange('en');

// Test VI
testLanguageChange('vi');
```

```javascript
// Verify Synchronization
function verifySyncedState() {
    const storage = localStorage.getItem('ivy_language');
    const i18n = window.i18n?.getLanguage();
    const menu = window.menuRenderer?.language;
    const buttons = Array.from(document.querySelectorAll('#current-lang, #current-lang-transparent, #current-lang-center'))
        .map(b => b.textContent.toLowerCase());
    
    const allMatch = buttons.every(b => b === storage) && i18n === storage && menu === storage;
    
    console.log(allMatch ? '✅ ALL IN SYNC!' : '❌ STATE MISMATCH!');
    console.log({ storage, i18n, menu, buttons });
    
    return allMatch;
}

verifySyncedState();
```

---

## ✅ Success Criteria

All tests pass with:
- ✅ No console errors
- ✅ Language changes work on first click
- ✅ State persists across page navigation
- ✅ All UI elements synchronized
- ✅ Mobile menu translations correct
- ✅ No race conditions or timing issues

---

**Status:** 🟢 READY FOR TESTING
**Date:** 2025-11-10
**Last Updated:** Language sync improvements applied

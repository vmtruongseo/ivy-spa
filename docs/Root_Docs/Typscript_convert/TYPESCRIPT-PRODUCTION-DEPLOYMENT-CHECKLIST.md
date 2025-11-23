# TypeScript Production Deployment Checklist

**Date:** November 18, 2025
**Status:** Migration Complete - Ready for Deployment
**Version:** TypeScript 5.3+ | ES2020 Output

---

## 📊 Pre-Deployment Verification

### ✅ Build Verification (COMPLETE)

- [X] All 41 TypeScript files compile successfully (0 errors)
- [X] Total lines: 16,211 TypeScript code
- [X] Build artifacts generated: 205 files
  - [X] 41 compiled JavaScript files (.js)
  - [X] 41 type definition files (.d.ts)
  - [X] 82 source map files (.js.map + .d.ts.map)
- [X] Strict mode enabled - full type safety
- [X] Module format: ES2020 with `type="module"`

### ✅ Bug Fixes Applied (COMPLETE)

- [X] Fixed 15+ module loading errors (`type="module"` added to dynamic scripts)
- [X] Fixed 2 Unicode encoding errors (Vietnamese characters)
- [X] Added global hotkeys feature (Ctrl+K, Ctrl+B, Esc)
- [X] All HTML pages updated to use compiled modules

---

## 🚀 Deployment Steps

### Phase 1: Backup Current Production (30 minutes)

#### Step 1.1: Backup JavaScript Files

```powershell
# Create backup directory
New-Item -ItemType Directory -Path "c:\Khach hang\IVY spa\Website\assets\js\backup-$(Get-Date -Format 'yyyy-MM-dd-HHmm')" -Force

# Copy all current JS files to backup
Copy-Item "c:\Khach hang\IVY spa\Website\assets\js\*.js" -Destination "c:\Khach hang\IVY spa\Website\assets\js\backup-$(Get-Date -Format 'yyyy-MM-dd-HHmm')"
```

**Checklist:**

- [ ] Backup created successfully
- [ ] Verify backup contains all 42+ JS files
- [ ] Note backup directory path: `___________________________`

#### Step 1.2: Backup HTML Pages (Optional but Recommended)

```powershell
# Backup critical HTML pages that load scripts
$pages = @("home.html", "services.html", "about.html", "faq.html", "reviews.html")
New-Item -ItemType Directory -Path "c:\Khach hang\IVY spa\Website\backup-html-$(Get-Date -Format 'yyyy-MM-dd-HHmm')" -Force

foreach ($page in $pages) {
    Copy-Item "c:\Khach hang\IVY spa\Website\$page" -Destination "c:\Khach hang\IVY spa\Website\backup-html-$(Get-Date -Format 'yyyy-MM-dd-HHmm')"
}
```

**Checklist:**

- [X] HTML backup created
- [ ] Backup location: `___________________________`

---

### Phase 2: Deploy Compiled TypeScript Files (1 hour)

#### Step 2.1: Copy Compiled JavaScript Files

**CRITICAL:** TypeScript compiled files must be placed in a **separate subdirectory** to avoid conflicts with original files.

**Option A: Side-by-Side Deployment (Recommended for Testing)**

```powershell
# Copy all compiled files to Website/assets/js/dist/
robocopy "c:\Khach hang\IVY spa\Website-TypeScript\assets\js\dist" "c:\Khach hang\IVY spa\Website\assets\js\dist" /E /MT:8
```

**Checklist:**

- [X] `dist/` folder created in production
- [X] All 41 .js files copied
- [X] All 41 .d.ts files copied
- [X] All 82 source map files copied
- [X] Folder structure preserved (utils/, components/, pages/, infrastructure/)

**Option B: Replace Original Files (For Full Production)**
⚠️ **WARNING:** Only use after thorough testing!

```powershell
# Delete old JS files (DANGEROUS - ensure backup exists!)
Remove-Item "c:\Khach hang\IVY spa\Website\assets\js\*.js" -Exclude "*.backup.js"

# Copy compiled files to root
Copy-Item "c:\Khach hang\IVY spa\Website-TypeScript\assets\js\dist\*\*.js" -Destination "c:\Khach hang\IVY spa\Website\assets\js\" -Recurse -Force
```

**DO NOT USE Option B without testing Option A first!**

---

### Phase 3: Update HTML Script References (2 hours)

#### Step 3.1: Update Script Paths

**For Option A (Side-by-Side):**
Change all script paths from `/assets/js/` to `/assets/js/dist/`:

**Example Changes:**

```html
<!-- BEFORE -->
<script src="/assets/js/i18n.js"></script>
<script src="/assets/js/components-loader.js"></script>
<script src="/assets/js/global-header.js"></script>

<!-- AFTER -->
<script type="module" src="/assets/js/dist/utils/i18n.js"></script>
<script type="module" src="/assets/js/dist/utils/components-loader.js"></script>
<script type="module" src="/assets/js/dist/pages/global-header.js"></script>
```

**Files to Update (18 core pages):**

- [ ] home.html
- [ ] about.html
- [ ] services.html
- [ ] services-search.html
- [ ] category.html
- [ ] service-detail.html
- [ ] pricing.html
- [ ] contact.html
- [ ] locations.html
- [ ] reviews.html
- [ ] beauty-journeys.html
- [ ] beauty-journey-detail.html
- [ ] videos.html
- [ ] blog.html
- [ ] blog-detail.html
- [ ] faq.html
- [ ] promotions.html

**Components to Update:**

- [ ] global-header-center.html
- [ ] global-header-transparent-center.html
- [ ] footer.html
- [ ] breadcrumb.html
- [ ] services-tabs.html
- [ ] services-search-filter.html

#### Step 3.2: Add `type="module"` to Script Tags

**CRITICAL:** All TypeScript compiled files use ES6 modules and REQUIRE `type="module"`

**Pattern to apply:**

```html
<script type="module" src="/assets/js/dist/utils/i18n.js"></script>
```

**Automated Find & Replace (VS Code):**

```regex
# Find:
<script src="/assets/js/(.*?)\.js"></script>

# Replace with:
<script type="module" src="/assets/js/dist/$1.js"></script>
```

**Checklist:**

- [ ] All script tags updated with `type="module"`
- [ ] All paths point to `/dist/` subdirectory
- [ ] Folder structure in paths correct (utils/, components/, pages/)

---

### Phase 4: Browser Testing (3-4 hours)

#### Step 4.1: Local Testing Checklist

**Test Server:**

```powershell
cd "c:\Khach hang\IVY spa\Website"
npx http-server -p 8000 -c-1
```

**Browser:** Chrome (latest version)

**Test Each Page:**

- [ ] **home.html** - Hero, carousels, testimonials, booking modal, search
- [ ] **services.html** - Service filter, matrix grid, pricing tabs
- [ ] **about.html** - Team grid, facilities, awards
- [ ] **category.html** - Service listing, category labels, i18n
- [ ] **service-detail.html** - Gallery, quick view, booking, related services
- [ ] **faq.html** - Accordion, search, categories
- [ ] **reviews.html** - Review renderer, filters, modal
- [ ] **blog.html** - Blog grid, categories, search
- [ ] **contact.html** - Contact form, validation, map

**Test Features:**

- [ ] Language switcher (VI ↔ EN) works on all pages
- [ ] Theme toggle (Light ↔ Dark) works correctly
- [ ] Mobile menu opens/closes properly
- [ ] Search panel (Ctrl+K) opens with all results
- [ ] Booking modal (Ctrl+B) opens with service pre-selection
- [ ] All modals close with Esc key
- [ ] Service filter works (category, search, sort)
- [ ] Carousels auto-play and navigation
- [ ] Image gallery lightbox
- [ ] FAQ accordion expand/collapse

#### Step 4.2: Console Error Check

**Open DevTools → Console Tab**

**Expected:** 0 errors on every page

**Common Errors to Watch:**

- ❌ `Uncaught SyntaxError: Unexpected token 'export'` → Missing `type="module"`
- ❌ `Uncaught TypeError: Cannot read properties of null` → DOM element not found
- ❌ `Failed to fetch` → Incorrect file path
- ❌ `Module not found` → Path mismatch in imports

**Resolution:**

- [ ] Document all errors found: `___________________________`
- [ ] Fix errors before proceeding
- [ ] Re-test until console is clean

#### Step 4.3: Network Tab Verification

**Open DevTools → Network Tab → Filter: JS**

**Verify:**

- [ ] All script files return `200 OK` status
- [ ] No `404 Not Found` errors
- [ ] Module files have `Content-Type: application/javascript`
- [ ] Total JS payload size: `_____ KB` (should be ~500-800 KB for all modules)

#### Step 4.4: Mobile Responsive Testing

**Test on:**

- [ ] iPhone 12/13/14 Pro (390x844)
- [ ] Samsung Galaxy S21 (360x800)
- [ ] iPad Pro (1024x1366)

**Features to test:**

- [ ] Mobile menu accordion
- [ ] Touch gestures on carousels
- [ ] Modal scroll behavior
- [ ] Form input focus
- [ ] Language switcher dropdown

---

### Phase 5: Performance Testing (1-2 hours)

#### Step 5.1: Lighthouse Audit

**Run Lighthouse in Chrome DevTools:**

**Target Scores:**

- [ ] Performance: ≥ 90
- [ ] Accessibility: ≥ 95
- [ ] Best Practices: ≥ 95
- [ ] SEO: ≥ 90

**Results:**

- Performance: `_____`
- Accessibility: `_____`
- Best Practices: `_____`
- SEO: `_____`

#### Step 5.2: Bundle Size Analysis

**Check compiled file sizes:**

```powershell
Get-ChildItem "c:\Khach hang\IVY spa\Website\assets\js\dist" -Recurse -Filter "*.js" | 
    Measure-Object -Property Length -Sum | 
    Select-Object @{Name="TotalSizeKB";Expression={[math]::Round($_.Sum/1KB, 2)}}
```

**Expected:** ~500-800 KB total for all modules

**Largest Files:**

- [ ] global-header.js: `_____ KB`
- [ ] global-search.js: `_____ KB`
- [ ] booking-modal.js: `_____ KB`
- [ ] service-filter.js: `_____ KB`

**Optimization Notes:**

- If any file > 100 KB, consider code splitting
- Use lazy loading for non-critical modules
- Minification can reduce size by ~30%

---

### Phase 6: Cross-Browser Testing (2 hours)

#### Step 6.1: Browser Compatibility

**Test on:**

- [ ] Google Chrome (latest) - Primary target
- [ ] Mozilla Firefox (latest)
- [ ] Microsoft Edge (latest)
- [ ] Safari 15+ (macOS/iOS)

**Test Results:**

**Chrome:**

- [ ] All features working
- [ ] Console clean (0 errors)
- [ ] Performance acceptable

**Firefox:**

- [ ] All features working
- [ ] Console clean (0 errors)
- [ ] Performance acceptable

**Edge:**

- [ ] All features working
- [ ] Console clean (0 errors)
- [ ] Performance acceptable

**Safari:**

- [ ] All features working
- [ ] Console clean (0 errors)
- [ ] Performance acceptable

**Issues Found:**

```
Browser: _____________
Issue: _____________________________________________
Resolution: _____________________________________________
```

---

### Phase 7: Production Deployment (1 hour)

#### Step 7.1: Final Verification

**Pre-Deployment Checklist:**

- [ ] All browser tests passed
- [ ] Console clean on all pages
- [ ] No network errors (all 200 OK)
- [ ] Performance scores acceptable
- [ ] Mobile responsive working
- [ ] All features tested and working

#### Step 7.2: Deploy to Production

**If using Option A (Side-by-Side):**

- [ ] Compiled files already in `/dist/` folder
- [ ] HTML pages updated to use `/dist/` paths
- [ ] `type="module"` added to all script tags

**If using Option B (Replace):**
⚠️ **FINAL WARNING: Ensure backup exists!**

- [ ] Backup verified and accessible
- [ ] Replace old JS files with compiled versions
- [ ] Test IMMEDIATELY after deployment

#### Step 7.3: Post-Deployment Monitoring

**Monitor for 24-48 hours:**

- [ ] Check error logs for JavaScript errors
- [ ] Monitor user feedback/complaints
- [ ] Watch analytics for bounce rate changes
- [ ] Test booking form submissions

**Rollback Plan (if issues occur):**

```powershell
# Restore from backup
Copy-Item "c:\Khach hang\IVY spa\Website\assets\js\backup-YYYY-MM-DD-HHmm\*" -Destination "c:\Khach hang\IVY spa\Website\assets\js\" -Force

# Revert HTML script tags to original paths
# (Manual restoration or use Git revert)
```

---

## 📊 Success Metrics

### Technical Metrics

- [ ] 0 JavaScript console errors across all pages
- [ ] 0 network request failures (404/500)
- [ ] All 41 TypeScript modules loading correctly
- [ ] Page load time ≤ 3 seconds (3G network)
- [ ] Lighthouse Performance score ≥ 90

### User Experience Metrics

- [ ] Language switching works smoothly (< 100ms)
- [ ] Theme toggle applies instantly
- [ ] Search results appear within 200ms
- [ ] Booking modal opens within 100ms
- [ ] Mobile menu animations smooth (60 FPS)

### Business Metrics (Monitor post-deployment)

- [ ] Booking form submission rate maintained or improved
- [ ] Page bounce rate ≤ 40%
- [ ] Average session duration ≥ 2 minutes
- [ ] Mobile conversion rate stable

---

## 🐛 Troubleshooting Guide

### Issue: "Unexpected token 'export'" Error

**Cause:** Missing `type="module"` on script tag

**Solution:**

```html
<!-- Add type="module" -->
<script type="module" src="/assets/js/dist/utils/i18n.js"></script>
```

---

### Issue: Module Not Found (404)

**Cause:** Incorrect file path or folder structure mismatch

**Check:**

1. Verify file exists in `dist/` folder
2. Check folder structure: `dist/utils/`, `dist/components/`, `dist/pages/`
3. Verify path in HTML matches compiled output

**Solution:**

```html
<!-- Correct path includes folder structure -->
<script type="module" src="/assets/js/dist/components/booking-modal.js"></script>
```

---

### Issue: "Cannot read properties of null"

**Cause:** DOM element not found (script runs before HTML loads)

**Solution 1:** Move script to end of `<body>`

```html
<body>
    <!-- Content -->
  
    <script type="module" src="/assets/js/dist/pages/global-header.js"></script>
</body>
```

**Solution 2:** Use DOMContentLoaded

```javascript
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
```

---

### Issue: i18n Translations Not Loading

**Cause:** Race condition - i18n not initialized before usage

**Check:**

1. Verify `i18n.js` loads before other scripts
2. Check `translations.json` path is correct
3. Ensure BASE_URL is set correctly

**Solution:** Load i18n first

```html
<!-- Load i18n FIRST -->
<script type="module" src="/assets/js/dist/utils/i18n.js"></script>
<!-- Then other modules -->
<script type="module" src="/assets/js/dist/pages/global-header.js"></script>
```

---

## 📝 Deployment Log

**Deployment Date:** `___________________________`
**Deployed By:** `___________________________`
**Backup Location:** `___________________________`
**Issues Encountered:** `___________________________`
**Resolution Time:** `___________________________`
**Status:** ☐ Success ☐ Partial ☐ Rollback Required

**Notes:**

```
___________________________________________________________
___________________________________________________________
___________________________________________________________
```

---

## ✅ Sign-Off

**Technical Lead:** `___________________________` Date: `_______`
**QA Tester:** `___________________________` Date: `_______`
**Project Manager:** `___________________________` Date: `_______`

**Deployment Status:** ☐ Approved for Production ☐ Requires Further Testing

---

**Last Updated:** November 18, 2025
**Version:** TypeScript 5.3+ Migration - v1.0
**Next Review:** After 1 week of production monitoring

# Quick Fix Guide - IVY Beauty Spa

## 🔴 URGENT: Fix Transparent Header Menu (5 minutes)

The transparent header on home.html has broken menu links (all href="#").

### Step-by-Step Fix:

1. Open `components/global-header-transparent-center.html`
2. Find line ~537 (Dịch Vụ megamenu)
3. Replace the entire Services megamenu section with the fixed version from `global-header.html`

**OR use this PowerShell command:**

```powershell
# This will be done in next update - manual fix recommended for now
# The file needs megamenu structure copied from global-header.html lines 57-159
```

---

## 🟡 Fix Missing Images (Quick Unsplash Method)

### Videos Page Images

**File:** `components/videos/videos-grid.html`

Replace these 12 broken image paths:
```
assets/images/videos/video-1.jpg  → https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&q=80
assets/images/videos/video-2.jpg  → https://images.unsplash.com/photo-1570554886111-e80fcca6a029?w=800&q=80
assets/images/videos/video-3.jpg  → https://images.unsplash.com/photo-1515377905703-c4788e51af15?w=800&q=80
assets/images/videos/video-4.jpg  → https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=800&q=80
assets/images/videos/video-5.jpg  → https://images.unsplash.com/photo-1519415510236-718bdfcd89c8?w=800&q=80
assets/images/videos/video-6.jpg  → https://images.unsplash.com/photo-1522337660859-02fbefca4702?w=800&q=80
assets/images/videos/video-7.jpg  → https://images.unsplash.com/photo-1560750588-73207b1ef5b8?w=800&q=80
assets/images/videos/video-8.jpg  → https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&q=80
assets/images/videos/video-9.jpg  → https://images.unsplash.com/photo-1526758097130-bab247274f58?w=800&q=80
assets/images/videos/video-10.jpg → https://images.unsplash.com/photo-1595959183082-7b570b7e08e2?w=800&q=80
assets/images/videos/video-11.jpg → https://images.unsplash.com/photo-1620331311520-246422fd82f9?w=800&q=80
assets/images/videos/video-12.jpg → https://images.unsplash.com/photo-1512207736890-6ffed8a84e8d?w=800&q=80
```

**PowerShell Quick Fix:**
```powershell
cd "c:\Khach hang\IVY spa\Website\components\videos"

$content = Get-Content "videos-grid.html" -Raw

$replacements = @{
    'assets/images/videos/video-1.jpg' = 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&q=80'
    'assets/images/videos/video-2.jpg' = 'https://images.unsplash.com/photo-1570554886111-e80fcca6a029?w=800&q=80'
    'assets/images/videos/video-3.jpg' = 'https://images.unsplash.com/photo-1515377905703-c4788e51af15?w=800&q=80'
    'assets/images/videos/video-4.jpg' = 'https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=800&q=80'
    'assets/images/videos/video-5.jpg' = 'https://images.unsplash.com/photo-1519415510236-718bdfcd89c8?w=800&q=80'
    'assets/images/videos/video-6.jpg' = 'https://images.unsplash.com/photo-1522337660859-02fbefca4702?w=800&q=80'
    'assets/images/videos/video-7.jpg' = 'https://images.unsplash.com/photo-1560750588-73207b1ef5b8?w=800&q=80'
    'assets/images/videos/video-8.jpg' = 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&q=80'
    'assets/images/videos/video-9.jpg' = 'https://images.unsplash.com/photo-1526758097130-bab247274f58?w=800&q=80'
    'assets/images/videos/video-10.jpg' = 'https://images.unsplash.com/photo-1595959183082-7b570b7e08e2?w=800&q=80'
    'assets/images/videos/video-11.jpg' = 'https://images.unsplash.com/photo-1620331311520-246422fd82f9?w=800&q=80'
    'assets/images/videos/video-12.jpg' = 'https://images.unsplash.com/photo-1512207736890-6ffed8a84e8d?w=800&q=80'
}

foreach ($old in $replacements.Keys) {
    $content = $content -replace [regex]::Escape($old), $replacements[$old]
}

Set-Content "videos-grid.html" -Value $content
Write-Host "✅ Fixed 12 video thumbnail images" -ForegroundColor Green
```

---

## 🟢 Quick Test All Pages

### PowerShell Test Script
```powershell
# Start dev server
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'c:\Khach hang\IVY spa\Website'; npx http-server -p 8000 -c-1 --cors"

# Wait for server to start
Start-Sleep -Seconds 3

# Open all pages in browser
$pages = @(
    "index.html",
    "home.html",
    "about.html",
    "services.html",
    "contact.html",
    "blog.html",
    "reviews.html",
    "promotions.html",
    "videos.html",
    "faq.html"
)

foreach ($page in $pages) {
    Write-Host "Opening $page..." -ForegroundColor Cyan
    Start-Process "http://localhost:8000/$page"
    Start-Sleep -Seconds 2
}

Write-Host "✅ All pages opened! Check console in each tab (F12)" -ForegroundColor Green
```

---

## 📋 Console Error Checklist

Open each page and check for these errors:

### ✅ What SHOULD Work:
- CSS files load (ivy-theme-variables.css, ivy-components.css)
- Tailwind CSS loads from CDN
- Futura font loads
- Material Icons load
- global-header.html component loads
- footer.html component loads
- booking-modal.html component loads

### ❌ What Might FAIL:
- Page-specific component files (blog-hero.html, etc.)
- Images in components
- JavaScript initialization for components
- Some old CSS variable references

### How to Check:
1. Press F12 to open DevTools
2. Go to Console tab
3. Look for red errors
4. Go to Network tab
5. Filter by "404" to see missing files

---

## 🔍 Verify Component Files Exist

### PowerShell Script:
```powershell
cd "c:\Khach hang\IVY spa\Website\components"

Write-Host "Checking blog components..." -ForegroundColor Yellow
Test-Path "blog/blog-hero.html"
Test-Path "blog/blog-featured.html"
Test-Path "blog/blog-grid.html"
Test-Path "blog/blog-pagination.html"
Test-Path "blog/blog-search.html"
Test-Path "blog/blog-categories.html"
Test-Path "blog/blog-popular.html"
Test-Path "blog/blog-tags.html"

Write-Host "Checking videos components..." -ForegroundColor Yellow
Test-Path "videos/videos-hero.html"
Test-Path "videos/videos-categories.html"
Test-Path "videos/videos-featured.html"
Test-Path "videos/videos-grid.html"
Test-Path "videos/videos-load-more.html"
Test-Path "videos/videos-playlist.html"
Test-Path "videos/videos-cta.html"
Test-Path "videos/videos-modal.html"

Write-Host "Checking promotions components..." -ForegroundColor Yellow
Test-Path "promotions/promotions-hero.html"
Test-Path "promotions/promotions-active-grid.html"
Test-Path "promotions/promotions-newsletter.html"
Test-Path "promotions/promotions-expired.html"
Test-Path "promotions/promotions-terms.html"

Write-Host "Checking reviews components..." -ForegroundColor Yellow
Test-Path "reviews/reviews-hero.html"
Test-Path "reviews/reviews-stats.html"
Test-Path "reviews/reviews-filter.html"
Test-Path "reviews/reviews-sort.html"

Write-Host "Checking contact components..." -ForegroundColor Yellow
Test-Path "contact/contact-hero.html"
Test-Path "contact/contact-form.html"
Test-Path "contact/contact-locations.html"
Test-Path "contact/contact-map.html"
Test-Path "contact/contact-alternative.html"

Write-Host "Checking faq components..." -ForegroundColor Yellow
Test-Path "faq/faq-hero.html"
Test-Path "faq/faq-search.html"
Test-Path "faq/faq-categories.html"
Test-Path "faq/faq-items.html"
Test-Path "faq/faq-cta.html"
```

If any return `False`, that component file is missing and will cause 404 error!

---

## 🎯 Priority Order

Do these tasks in this exact order:

### 1. Fix Transparent Header (5 min)
- Ensures home.html navigation works
- Critical for user experience

### 2. Test Component Files (10 min)
- Run verification script above
- Document which files are missing
- Remove missing files from component loaders temporarily

### 3. Fix Video Images (5 min)
- Run PowerShell script above
- Videos page will work immediately

### 4. Browser Test All Pages (30 min)
- Run test script
- Document all console errors
- Take screenshots of issues

### 5. Fix Remaining Errors (varies)
- Based on what testing reveals

---

## 📞 Emergency Fixes

### If Pages Don't Load At All:
```powershell
# Check if dev server is running
Get-Process | Where-Object {$_.ProcessName -like "*node*"}

# Restart dev server
cd "c:\Khach hang\IVY spa\Website"
npx http-server -p 8000 -c-1 --cors
```

### If CSS Doesn't Load:
1. Hard refresh: Ctrl+Shift+R
2. Clear cache: DevTools → Network → "Disable cache" checkbox
3. Check file paths are correct (case-sensitive!)

### If Components Don't Load:
1. Check browser console for 404 errors
2. Verify file exists in components folder
3. Check spelling of filename in component loader

### If Booking Modal Doesn't Open:
1. Check booking-modal.html loaded (DevTools → Network)
2. Check JavaScript console for errors
3. Verify button has `data-booking-modal-open` attribute
4. Check booking-modal.js loaded

---

## ✅ Success Criteria

You're done when:
- [ ] All 9 pages load without errors
- [ ] All navigation menus work (no href="#")
- [ ] All images display (or have CDN placeholders)
- [ ] Console has zero red errors
- [ ] Booking modal opens on every page
- [ ] Header/footer load on every page

---

**Created:** November 8, 2025  
**For:** IVY Beauty Spa Development Team

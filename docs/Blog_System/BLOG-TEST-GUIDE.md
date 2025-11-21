# Blog System - Quick Test Guide
**How to test blog-detail.html dynamic loading**

## 🧪 Test URLs

Open these URLs in browser to test:

### 1. Blog Listing Page
```
Website/blog.html
```
**Expected:**
- Shows 9 blog cards
- Category filter sidebar works
- Search works
- Pagination shows (if more than 9 posts)
- Click any card → navigates to detail page

### 2. Blog Detail Pages (Test These Slugs)

#### Test URL 1: HydraFacial Post
```
Website/blog-detail.html?slug=hydrafacial-complete-guide
```
**Expected Results:**
- Title: "HydraFacial: Hướng Dẫn Toàn Diện..."
- Category: "Hướng Dẫn Điều Trị" (gold badge)
- Author: Ivy Nguyễn, Founder & CEO
- Date: November 15, 2025
- Read time: 8 phút đọc
- Featured image loads
- Full HTML content renders with:
  - h2: "HydraFacial Là Gì?"
  - h3: "Quy Trình HydraFacial 3 Bước"
  - Lists, paragraphs, formatting
- Tags show at bottom
- Author bio card displays
- Related posts: 3 cards (Laser Pico, Anti-Aging, Winter Skincare)
- TOC generates in sidebar
- Popular posts widget shows 5 posts
- Share widget with social buttons
- CTA widget for booking

#### Test URL 2: Laser Pico Post
```
Website/blog-detail.html?slug=laser-pico-pigmentation
```
**Expected Results:**
- Title: "Laser Pico: Giải Pháp Tối Ưu..."
- Category: "Hướng Dẫn Điều Trị" (gold badge)
- Author: Thanh Phan, Brand Director
- Date: November 10, 2025
- Read time: 10 phút đọc
- Content about Laser Pico technology
- Related posts show
- All widgets functional

#### Test URL 3: Beauty Trends Post
```
Website/blog-detail.html?slug=korean-skincare-2025
```

#### Test URL 4: Invalid Slug (404 Test)
```
Website/blog-detail.html?slug=non-existent-post
```
**Expected Results:**
- Error state shows
- Message: "Post not found"
- Button: "Back to Blog"
- No console errors (graceful handling)

## 🔍 What to Check

### Visual Checks:
- [ ] Page title updates (browser tab)
- [ ] Breadcrumb shows: Home > Blog > Post Title
- [ ] Featured image displays (not broken)
- [ ] Author avatar displays (or fallback SVG)
- [ ] Colors match design system (Tiffany Blue #0ABAB5, Gold #BF9850)
- [ ] Typography: Playfair for titles, Futura for body
- [ ] Spacing looks professional
- [ ] No layout shifts

### Functional Checks:
- [ ] Clicking related posts navigates correctly
- [ ] Clicking tags filters blog listing
- [ ] Clicking category navigates to filtered listing
- [ ] Share buttons work (Facebook, Twitter, LinkedIn, Copy)
- [ ] TOC links scroll to headings smoothly
- [ ] CTA button opens booking modal
- [ ] Popular posts link to correct detail pages

### Responsive Checks (resize browser):
- [ ] 1024px: Sidebar moves below content
- [ ] 768px: Single column, smaller fonts
- [ ] Mobile: Touch-friendly buttons, readable text

### i18n Checks:
- [ ] Switch language to English (top right)
- [ ] Content changes to English version
- [ ] Date formats change
- [ ] UI labels translate

### Dark Mode Checks:
- [ ] Toggle dark mode (theme switcher)
- [ ] Cards have dark background
- [ ] Text readable (light on dark)
- [ ] Borders visible but subtle

### Console Checks (F12):
- [ ] No red errors
- [ ] Only info logs: `[Blog Detail] Initializing...`
- [ ] Data loads successfully
- [ ] No 404 errors for components

## 🐛 Common Issues & Fixes

### Issue 1: Page shows loading spinner forever
**Cause:** blog.json not found or invalid slug  
**Fix:** Check browser console, verify slug in blog.json

### Issue 2: Images show broken
**Cause:** Image paths incorrect  
**Fix:** Images fallback to SVG placeholder (this is expected)

### Issue 3: Content doesn't render
**Cause:** blog-detail-loader.js not loaded  
**Fix:** Check script tag at bottom of blog-detail.html

### Issue 4: Related posts empty
**Cause:** relatedPosts array in blog.json empty  
**Fix:** Check blog.json post has relatedPosts array with valid slugs

### Issue 5: Popular posts show "undefined"
**Cause:** blog-popular-loader.js timing issue  
**Fix:** Refresh page, script should load after 500ms delay

## 📊 Performance Check

Open DevTools (F12) → Lighthouse:

**Target Scores:**
- Performance: 85+
- Accessibility: 95+
- Best Practices: 90+
- SEO: 95+

## 🎯 Success Criteria

**✅ Blog detail page is working if:**
1. URL `?slug=hydrafacial-complete-guide` loads content
2. Article header shows title, author, date, image
3. Article content renders full HTML from blog.json
4. Related posts show 3 clickable cards
5. Sidebar widgets all functional
6. No console errors
7. Mobile responsive
8. Dark mode works
9. i18n switches content
10. Navigation flow works: listing → detail → related → listing

## 🔗 Navigation Flow Test

1. Start: `blog.html`
2. Click: HydraFacial card
3. Should go to: `blog-detail.html?slug=hydrafacial-complete-guide`
4. Click: Related post "Laser Pico"
5. Should go to: `blog-detail.html?slug=laser-pico-pigmentation`
6. Click: Category "Hướng Dẫn Điều Trị"
7. Should go to: `blog.html?category=treatment-guides`
8. Click: Tag "laser-pico"
9. Should go to: `blog.html?tag=laser-pico`

If all steps work → **System is functional!** ✅

## 📝 Notes

- Use Live Server extension in VS Code for testing (or any local server)
- Don't open HTML files directly (file://) - use http://localhost
- Clear browser cache if updates don't show
- Check both Vietnamese and English versions
- Test on multiple browsers (Chrome, Firefox, Safari)
- Test on mobile device or Chrome DevTools mobile emulator

---

**Quick Command (if you have Python):**
```bash
cd Website
python -m http.server 8080
# Open: http://localhost:8080/blog-detail.html?slug=hydrafacial-complete-guide
```

**Or use VS Code Live Server:**
1. Right-click `blog-detail.html`
2. Select "Open with Live Server"
3. Add `?slug=hydrafacial-complete-guide` to URL

# IVY Beauty & Spa Website - Maintenance Guide

**Last Updated:** November 20, 2025  
**Version:** Website 1.6.0 | WebApp 0.1.0 (Planning)

## 📝 Regular Maintenance Tasks

### Daily Tasks (5 minutes)

#### 1. Monitor Form Submissions
- Check email for contact form submissions
- Respond within 24 hours
- Log inquiries in CRM/spreadsheet

#### 2. Review Website Uptime
- Check UptimeRobot dashboard
- Investigate any downtime alerts
- Test homepage loading speed

---

### Weekly Tasks (30 minutes)

#### 1. Content Updates

**Update Promotions:**
```html
<!-- File: Website/components/promotions/promotions-active-grid.html -->
<!-- Update countdown timers, expiry dates, and promotion details -->

<div class="promo-validity">
  <span class="material-symbols-outlined">schedule</span>
  <span>Còn lại: <span id="countdown-1">15 ngày 23 giờ</span></span>
</div>
```

**Add New Blog Posts:**
1. Duplicate `blog-detail.html` template
2. Update article content
3. Add to blog grid in `components/blog/blog-grid.html`
4. Update "Bài Viết Phổ Biến" sidebar

**Update Reviews:**
```html
<!-- File: Website/components/reviews/reviews-grid.html -->
<!-- Add new 5-star reviews, keep 6 most recent visible -->

<div class="review-card" data-rating="5" data-service="permanent-makeup" data-verified="true">
  <!-- New review content -->
</div>
```

#### 2. Check Analytics
- Review Google Analytics dashboard
- Track top pages, traffic sources
- Identify high-bounce pages
- Monitor conversion funnel

#### 3. Social Media Integration
- Update Instagram feed (if embedded)
- Check Facebook Messenger integration
- Test Zalo chat functionality

---

### Monthly Tasks (2-3 hours)

#### 1. SEO Optimization

**Update Meta Tags:**
```html
<!-- Review and optimize for each page -->
<title>Service Name - IVY Beauty & Spa | Phun Xăm Thẩm Mỹ Uy Tín</title>
<meta name="description" content="[150-160 characters with keywords]">
```

**Check Rankings:**
- Google Search Console performance
- Target keywords: "phun xăm", "nối mi", "spa tphcm"
- Fix crawl errors
- Submit new pages to search engines

#### 2. Performance Audit

**Run PageSpeed Insights:**
```bash
# Target scores:
Mobile: 85+
Desktop: 95+

# Common optimizations:
1. Compress images (TinyPNG.com)
2. Minify CSS/JS
3. Enable browser caching
4. Use CDN for fonts
```

**Image Optimization:**
```bash
# Use ImageMagick or online tools
# Convert to WebP format
# Max file size: 200KB

Example command:
magick input.jpg -quality 80 -resize 1920x1080 output.webp
```

#### 3. Security Updates

**Check SSL Certificate:**
- Verify HTTPS is active on all pages
- Check certificate expiry (renew 30 days before)
- Test mixed content warnings

**Backup Website:**
```bash
# FTP backup (if traditional hosting)
1. Download entire Website/ folder
2. Save as: IVY_Backup_YYYY-MM-DD.zip
3. Store on cloud (Google Drive/Dropbox)

# Git backup (if using version control)
git add .
git commit -m "Monthly backup - [date]"
git push origin main
```

#### 4. Content Refresh

**Homepage:**
- Update hero statistics (5,000+ → 6,000+ customers)
- Rotate gallery images (8 photos)
- Refresh testimonial quotes

**Services:**
- Update pricing if changed
- Add new before/after photos
- Highlight seasonal services

**About Page:**
- Update team photos if staff changed
- Add new certifications
- Update "Năm Kinh Nghiệm" badges

---

### Quarterly Tasks (4-6 hours)

#### 1. Comprehensive Content Audit

**Review All Pages:**
- [ ] Homepage - Check all links, update stats
- [ ] About - Verify team info, add achievements
- [ ] Services (35 pages) - Update pricing, photos
- [ ] Reviews - Add 20+ new reviews
- [ ] Blog - Publish 6-8 new articles
- [ ] Videos - Add 5+ new videos
- [ ] FAQ - Add new questions, update answers
- [ ] Contact - Verify phone/address accuracy

**SEO Content Updates:**
- Refresh older blog posts (6+ months old)
- Add internal links between related pages
- Update image alt text with keywords
- Create new service landing pages

#### 2. Design Refresh

**Visual Updates:**
- Replace seasonal hero images
- Update color accents (keep Tiffany Blue base)
- Add new testimonial photos
- Refresh promotion banners

**A/B Testing:**
- Test different CTA button text
- Try alternative hero headlines
- Experiment with layout variations
- Compare conversion rates

#### 3. Technical Maintenance

**Code Cleanup:**
```javascript
// Remove unused CSS
// Audit with Chrome DevTools Coverage

// Minify JavaScript
// Use online minifier or build tool

// Optimize database (if applicable)
// Clean up old form submissions
```

**Browser Testing:**
- [ ] Chrome (Windows/Mac)
- [ ] Firefox (Windows/Mac)
- [ ] Safari (Mac/iOS)
- [ ] Edge (Windows)
- [ ] Chrome Mobile (Android)
- [ ] Safari Mobile (iOS)

**Accessibility Audit:**
```bash
# Use tools:
1. WAVE (wave.webaim.org)
2. Lighthouse (Chrome DevTools)
3. axe DevTools

# Check:
- Color contrast ratios (WCAG AA)
- Keyboard navigation
- Screen reader compatibility
- Focus indicators
```

#### 4. Competitor Analysis

**Research Competitors:**
- Analyze top 5 spa websites in TPHCM
- Compare services, pricing, design
- Identify gaps in IVY's content
- Implement best practices

**Feature Additions:**
- Consider adding online booking calendar
- Implement live chat widget
- Add customer loyalty program page
- Create virtual tour video

---

## 🔧 Common Maintenance Scenarios

### Scenario 1: Adding a New Service

**Steps:**
1. **Create service detail page:**
   ```bash
   # Duplicate template
   Copy: phun-may-ombre.html
   Rename: [new-service-name].html
   ```

2. **Update content:**
   - Hero title & description
   - Benefits section
   - Pricing table
   - Before/after gallery
   - FAQ specific to service

3. **Add to category page:**
   ```html
   <!-- In permanent-makeup.html (or relevant category) -->
   <a href="new-service-name.html" class="service-card">
     <div class="card-image">...</div>
     <h3>Tên Dịch Vụ Mới</h3>
     <p>Mô tả ngắn...</p>
   </a>
   ```

4. **Update navigation:**
   ```html
   <!-- In components/global/header.html -->
   <a href="new-service-name.html">Dịch Vụ Mới</a>
   ```

5. **Add to sitemap & submit to Google**

---

### Scenario 2: Updating Contact Information

**Phone Number Change:**
```bash
# Files to update:
1. components/global/header.html (top bar)
2. components/global/footer.html (footer)
3. components/global/floating-buttons.html (call button)
4. components/contact/contact-hero.html (hero section)
5. components/contact/contact-locations.html (branch cards)
6. All service pages (CTA buttons)

# Find & Replace:
Old: 0908 925 365
New: [new number]
```

**Address Change:**
```bash
# Files to update:
1. components/global/footer.html
2. components/contact/contact-locations.html
3. components/contact/contact-map.html (Google Maps embed)
4. All service pages (if address mentioned)
```

---

### Scenario 3: Adding a New Blog Post

**Steps:**
1. **Prepare content:**
   - Title (60 characters max)
   - Meta description (160 characters)
   - Featured image (1200x800px)
   - 800-1500 words
   - 3-5 internal links

2. **Create blog post page:**
   ```bash
   # Duplicate template
   Copy: blog-detail.html
   Rename: [blog-slug].html
   # Example: cach-cham-soc-may-sau-phun-xam.html
   ```

3. **Update content:**
   ```html
   <!-- Update article header -->
   <h1 class="article-title">Cách Chăm Sóc Mày Sau Phun Xăm</h1>
   
   <!-- Update metadata -->
   <div class="article-meta">
     <time datetime="2025-10-30">30 Tháng 10, 2025</time>
     <span>5 phút đọc</span>
   </div>
   
   <!-- Update article content -->
   <div class="article-body">
     <p>Nội dung bài viết...</p>
   </div>
   ```

4. **Add to blog grid:**
   ```html
   <!-- In components/blog/blog-grid.html -->
   <a href="cach-cham-soc-may-sau-phun-xam.html" class="blog-card">
     <div class="card-image">
       <img src="assets/images/blog/blog-new.jpg" alt="...">
     </div>
     <div class="card-content">
       <span class="card-category">Hướng Dẫn</span>
       <h3 class="card-title">Cách Chăm Sóc Mày Sau Phun Xăm</h3>
       <p class="card-excerpt">Mô tả ngắn...</p>
     </div>
   </a>
   ```

5. **Update "Popular Posts" sidebar:**
   ```html
   <!-- In components/blog/blog-popular.html -->
   <a href="cach-cham-soc-may-sau-phun-xam.html" class="popular-post">
     <!-- Post info -->
   </a>
   ```

---

### Scenario 4: Updating Promotions

**Add Flash Sale:**
```html
<!-- In components/promotions/promotions-active-grid.html -->

<div class="promo-card featured" data-expiry="2025-11-15">
  <div class="promo-badge flash-sale">
    <span class="material-symbols-outlined">bolt</span>
    <span>Flash Sale</span>
  </div>
  
  <div class="promo-content">
    <h3 class="promo-title">Giảm 40% Phun Mày Ombre</h3>
    <p class="promo-description">Chỉ 3 ngày duy nhất!</p>
    
    <div class="promo-validity">
      <span class="material-symbols-outlined">schedule</span>
      <span>Còn lại: <span id="countdown-flash">2 ngày 15 giờ</span></span>
    </div>
    
    <button class="promo-btn" onclick="openBookingModal()">
      Đặt Lịch Ngay
    </button>
  </div>
</div>

<script>
  // Update countdown timer
  setInterval(() => {
    const expiry = new Date('2025-11-15T23:59:59');
    const now = new Date();
    const diff = expiry - now;
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    
    document.getElementById('countdown-flash').textContent = `${days} ngày ${hours} giờ`;
  }, 1000);
</script>
```

**Move Expired Promotion:**
```html
<!-- From: promotions-active-grid.html -->
<!-- To: components/promotions/promotions-expired.html -->

<div class="expired-item">
  <div class="item-header" onclick="toggleExpired(this)">
    <div class="header-left">
      <span class="material-symbols-outlined">history</span>
      <span class="item-title">Giảm 30% Khách Hàng Mới</span>
    </div>
    <div class="header-right">
      <span class="item-date">Hết hạn: 15/10/2025</span>
      <span class="material-symbols-outlined">expand_more</span>
    </div>
  </div>
  <div class="item-content">
    <p>Chi tiết khuyến mãi đã hết hạn...</p>
  </div>
</div>
```

---

## 📊 Performance Monitoring

### Key Metrics to Track

**Traffic:**
- Unique visitors/month: Target 1,000+
- Pageviews: Target 5,000+
- Bounce rate: Target <60%
- Average session: Target >2 minutes

**Conversions:**
- Booking modal opens: Track via GA4 events
- Form submissions: Target 3-5% conversion rate
- Phone clicks: Track via `tel:` link analytics
- WhatsApp/Zalo clicks: Track via UTM parameters

**Technical:**
- Page load time: Target <3 seconds
- Mobile performance: Target 85+ score
- Desktop performance: Target 95+ score
- Core Web Vitals: Pass all 3 metrics

### Analytics Setup

**Google Analytics 4 Events:**
```javascript
// Track booking modal
gtag('event', 'booking_modal_open', {
  'event_category': 'engagement',
  'event_label': 'Booking Modal'
});

// Track form submission
gtag('event', 'contact_form_submit', {
  'event_category': 'conversion',
  'event_label': 'Contact Form'
});

// Track phone click
gtag('event', 'phone_click', {
  'event_category': 'engagement',
  'event_label': 'Phone Button'
});
```

---

## 🐛 Troubleshooting Common Issues

### Issue: Dark Mode Not Persisting

**Cause:** localStorage not working
**Solution:**
```javascript
// Check in assets/js/dark-mode.js
// Ensure this code is present:

function saveDarkModePreference(enabled) {
  try {
    localStorage.setItem('darkMode', enabled ? 'enabled' : 'disabled');
  } catch (e) {
    console.error('localStorage not available:', e);
    // Fallback to cookie
    document.cookie = `darkMode=${enabled ? 'enabled' : 'disabled'}; max-age=31536000; path=/`;
  }
}
```

---

### Issue: Images Not Loading

**Cause:** Incorrect file paths
**Solution:**
```html
<!-- Check image paths are relative -->
<!-- ❌ Wrong -->
<img src="/assets/images/hero.jpg">

<!-- ✅ Correct -->
<img src="assets/images/hero.jpg">

<!-- For pages in subdirectories -->
<img src="../assets/images/hero.jpg">
```

---

### Issue: Forms Not Submitting

**Cause:** Missing backend endpoint
**Solution:**
```html
<!-- Option 1: Use Netlify Forms -->
<form netlify>
  <!-- form fields -->
</form>

<!-- Option 2: Use FormSpree -->
<form action="https://formspree.io/f/YOUR_FORM_ID" method="POST">
  <!-- form fields -->
</form>

<!-- Option 3: Custom PHP (traditional hosting) -->
<form action="process-form.php" method="POST">
  <!-- form fields -->
</form>
```

---

### Issue: Mobile Menu Not Working

**Cause:** JavaScript not loading
**Solution:**
```javascript
// Check assets/js/mobile-menu.js is included
// Verify script tag in HTML:

<script src="assets/js/mobile-menu.js"></script>

// Check browser console for errors
// Ensure no conflicts with other scripts
```

---

## 📞 Support & Resources

**Technical Support:**
- Developer: [your email]
- Hosting: [hosting provider support]

**Content Support:**
- IVY Marketing Team
- Copywriter contact

**Emergency Contacts:**
- Website down: [emergency contact]
- Urgent updates: [urgent contact]

**Useful Tools:**
- **PageSpeed:** https://pagespeed.web.dev
- **GTmetrix:** https://gtmetrix.com
- **Image Optimizer:** https://tinypng.com
- **Broken Link Checker:** https://ahrefs.com/broken-link-checker
- **Uptime Monitor:** https://uptimerobot.com

---

**Last Updated:** 2025-10-30
**Version:** 1.0.0

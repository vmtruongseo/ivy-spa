# IVY Beauty & Spa Website - Testing Checklist

## ✅ Pre-Launch Testing Checklist

### 🎨 Visual & Design Testing

#### Color Contrast (WCAG AA)
- [ ] All text has 4.5:1 contrast minimum
- [ ] Tiffany Blue (#0ABAB5) used only for text/icons on white
- [ ] No large areas with #0ABAB5 background + white text
- [ ] Dark mode maintains contrast ratios
- [ ] Link colors distinguishable from body text

#### Typography
- [ ] Playfair loads correctly (headings)
- [ ] Montserrat loads correctly (UI elements)
- [ ] Futura loads correctly (body text)
- [ ] No Futura text with font-weight 600+
- [ ] All text readable at 16px minimum
- [ ] Line height 1.5+ for body text
- [ ] Heading hierarchy logical (H1 → H2 → H3)

#### Layout & Spacing
- [ ] 40%+ white space maintained
- [ ] Section gaps ≥ 48px
- [ ] Card padding ≥ 24px
- [ ] Consistent spacing throughout
- [ ] No content touching edges (mobile)
- [ ] Grid alignment perfect

#### Images
- [ ] All images load properly
- [ ] No broken image links
- [ ] Appropriate alt text for SEO
- [ ] Images optimized (<200KB each)
- [ ] Responsive scaling works
- [ ] Lazy loading implemented

---

### 📱 Responsive Design Testing

#### Desktop (1920px)
- [ ] Homepage renders perfectly
- [ ] All 12 pages load correctly
- [ ] Navigation menu accessible
- [ ] Footer displays properly
- [ ] Modals open correctly
- [ ] No horizontal scroll

#### Laptop (1366px)
- [ ] Layout adapts appropriately
- [ ] Images scale correctly
- [ ] Text remains readable
- [ ] Buttons accessible
- [ ] Grid layouts adjust

#### Tablet (768px)
- [ ] Mobile menu appears
- [ ] Two-column grids stack
- [ ] Touch targets ≥ 44px
- [ ] Hero sections readable
- [ ] Forms usable

#### Mobile (375px - iPhone SE)
- [ ] All content accessible
- [ ] Single column layout
- [ ] Font sizes appropriate
- [ ] Buttons easy to tap
- [ ] No text cutoff
- [ ] Horizontal scroll absent

---

### 🔗 Functionality Testing

#### Navigation
- [ ] Header navigation works all pages
- [ ] Footer links functional
- [ ] Breadcrumbs accurate (if applicable)
- [ ] Back button works correctly
- [ ] Internal links functional
- [ ] External links open new tab
- [ ] Anchor links scroll smoothly

#### Forms
- [ ] Contact form validates inputs
- [ ] Required fields enforced
- [ ] Email validation works
- [ ] Phone format checked
- [ ] Success message displays
- [ ] Form submissions received
- [ ] Error messages clear

#### Interactive Elements
- [ ] Booking modal opens/closes
- [ ] Dark mode toggle works
- [ ] Mobile menu hamburger functions
- [ ] Floating buttons appear on scroll
- [ ] Accordion items expand/collapse
- [ ] Tabs switch content
- [ ] Carousel/slider works
- [ ] Video modal plays correctly

#### Filters & Sorting (Reviews Page)
- [ ] Rating filter works
- [ ] Service filter works
- [ ] Content filter works
- [ ] Sort dropdown functions
- [ ] Pagination works
- [ ] URL parameters update

#### Search (Blog/FAQ)
- [ ] Search bar accepts input
- [ ] Results display correctly
- [ ] No results message shows
- [ ] Search highlights keywords

---

### 🌐 Browser Compatibility

#### Chrome (Latest)
- [ ] Windows 10/11
- [ ] macOS
- [ ] Android
- [ ] No console errors
- [ ] All features work

#### Firefox (Latest)
- [ ] Windows 10/11
- [ ] macOS
- [ ] No console errors
- [ ] All features work

#### Safari (Latest)
- [ ] macOS
- [ ] iOS (iPhone)
- [ ] iOS (iPad)
- [ ] Webkit-specific issues fixed

#### Edge (Latest)
- [ ] Windows 10/11
- [ ] No console errors
- [ ] All features work

#### Testing Tools
- [ ] BrowserStack.com used
- [ ] Real device testing done
- [ ] Emulator testing completed

---

### ♿ Accessibility Testing (WCAG AA)

#### Keyboard Navigation
- [ ] All interactive elements focusable
- [ ] Tab order logical
- [ ] Focus indicators visible
- [ ] Escape closes modals
- [ ] Enter submits forms
- [ ] No keyboard traps

#### Screen Reader Compatibility
- [ ] ARIA labels present
- [ ] Alt text descriptive
- [ ] Form labels associated
- [ ] Heading hierarchy correct
- [ ] Landmarks defined
- [ ] Skip to content link works

#### Color & Contrast
- [ ] WAVE tool passes (wave.webaim.org)
- [ ] Contrast ratio >4.5:1
- [ ] Color not only indicator
- [ ] Error messages not red-only

#### Testing Tools
- [ ] WAVE (webaim.org/wave)
- [ ] axe DevTools (Chrome extension)
- [ ] Lighthouse Accessibility (90+)
- [ ] NVDA screen reader tested
- [ ] VoiceOver tested (Mac)

---

### ⚡ Performance Testing

#### Page Speed
- [ ] Mobile score >85 (PageSpeed Insights)
- [ ] Desktop score >95
- [ ] First Contentful Paint <2s
- [ ] Largest Contentful Paint <2.5s
- [ ] Time to Interactive <3.5s
- [ ] Total Blocking Time <300ms

#### Core Web Vitals
- [ ] LCP (Largest Contentful Paint) <2.5s
- [ ] FID (First Input Delay) <100ms
- [ ] CLS (Cumulative Layout Shift) <0.1

#### Optimization
- [ ] CSS minified
- [ ] JavaScript minified
- [ ] Images compressed
- [ ] Gzip enabled
- [ ] Browser caching configured
- [ ] CDN used for fonts

#### Testing Tools
- [ ] PageSpeed Insights (pagespeed.web.dev)
- [ ] GTmetrix (gtmetrix.com)
- [ ] Lighthouse (Chrome DevTools)
- [ ] WebPageTest (webpagetest.org)

---

### 🔍 SEO Testing

#### On-Page SEO
- [ ] Title tags present (50-60 chars)
- [ ] Meta descriptions present (150-160 chars)
- [ ] H1 tag on every page
- [ ] Heading hierarchy logical
- [ ] Image alt text present
- [ ] Internal linking structure
- [ ] URL structure clean
- [ ] Canonical tags set

#### Technical SEO
- [ ] Sitemap.xml created
- [ ] Robots.txt configured
- [ ] SSL certificate active (HTTPS)
- [ ] Mobile-friendly test passed
- [ ] Structured data implemented
- [ ] Open Graph tags present
- [ ] Twitter Card tags present
- [ ] Schema.org markup added

#### Content SEO
- [ ] Keywords in titles
- [ ] Keywords in headings
- [ ] Keywords in content (natural)
- [ ] Content >300 words/page
- [ ] Unique content per page
- [ ] No duplicate content

#### Testing Tools
- [ ] Google Search Console
- [ ] Bing Webmaster Tools
- [ ] Screaming Frog SEO Spider
- [ ] Ahrefs Site Audit
- [ ] Moz Pro (optional)

---

### 🔒 Security Testing

#### SSL/HTTPS
- [ ] SSL certificate valid
- [ ] All pages load via HTTPS
- [ ] Mixed content warnings fixed
- [ ] HTTP redirects to HTTPS
- [ ] Certificate auto-renews

#### Form Security
- [ ] CSRF protection enabled
- [ ] XSS prevention in place
- [ ] SQL injection prevented
- [ ] Input validation server-side
- [ ] CAPTCHA on forms (optional)
- [ ] Rate limiting implemented

#### Headers
- [ ] Content-Security-Policy set
- [ ] X-Frame-Options set
- [ ] X-Content-Type-Options set
- [ ] Referrer-Policy configured
- [ ] Permissions-Policy set

#### Testing Tools
- [ ] SSL Labs (ssllabs.com/ssltest)
- [ ] Security Headers (securityheaders.com)
- [ ] Observatory Mozilla (observatory.mozilla.org)

---

### 📧 Email & Integrations Testing

#### Contact Forms
- [ ] Form submissions received
- [ ] Auto-reply emails sent
- [ ] Admin notification emails sent
- [ ] Email formatting correct
- [ ] Spam filtering works

#### Third-Party Integrations
- [ ] Google Analytics tracking
- [ ] Facebook Pixel firing
- [ ] Google Maps embed working
- [ ] YouTube embeds playing
- [ ] Zalo/Messenger links work
- [ ] Social share buttons work

#### Phone & Email Links
- [ ] `tel:` links dial correctly
- [ ] `mailto:` links open email client
- [ ] WhatsApp links work
- [ ] Zalo links open app
- [ ] All numbers correct

---

### 🗂️ Content Testing

#### Text Content
- [ ] No "lorem ipsum" placeholders
- [ ] Grammar/spelling checked
- [ ] Consistent tone/voice
- [ ] Accurate information
- [ ] No typos
- [ ] Links text descriptive

#### Images
- [ ] No placeholder images
- [ ] Professional quality
- [ ] Appropriate dimensions
- [ ] Compressed for web
- [ ] Alt text descriptive

#### Data Accuracy
- [ ] Phone numbers correct (all 3 branches)
- [ ] Addresses accurate
- [ ] Email addresses correct
- [ ] Social media links valid
- [ ] Business hours accurate
- [ ] Pricing current

---

### 🎯 Conversion Testing

#### Call-to-Actions (CTAs)
- [ ] CTAs visible on every page
- [ ] Button text clear/actionable
- [ ] Contrasting colors used
- [ ] Hover states work
- [ ] Mobile tap targets ≥44px

#### Booking Flow
- [ ] Booking modal accessible
- [ ] Form fields logical order
- [ ] Validation clear
- [ ] Success message clear
- [ ] Mobile-friendly

#### User Journey
- [ ] Homepage → Service (3 clicks max)
- [ ] Service → Contact (1 click)
- [ ] Any page → Booking (1 click)
- [ ] Clear path to conversion

---

## 🧪 Test Scenarios

### Scenario 1: New User Journey
1. Land on homepage
2. Read about IVY (About page)
3. Browse services (Services page)
4. View specific service (Phun Mày Ombre)
5. Read reviews (Reviews page)
6. Check promotions (Promotions page)
7. Contact IVY (Contact form or call)

**Test:** All steps smooth, no broken links, clear CTAs

---

### Scenario 2: Mobile User
1. Open homepage on iPhone
2. Open mobile menu
3. Navigate to Services
4. View service details
5. Open booking modal
6. Fill contact form
7. Submit successfully

**Test:** All touch targets accessible, no horizontal scroll, forms usable

---

### Scenario 3: Dark Mode User
1. Enable dark mode
2. Navigate through all pages
3. Check text readability
4. Test modal in dark mode
5. Refresh page (dark mode persists)

**Test:** All text readable, contrast maintained, preference saved

---

### Scenario 4: Screen Reader User
1. Navigate with Tab key
2. Listen to page structure
3. Access form fields
4. Submit form
5. Navigate modal

**Test:** Logical tab order, ARIA labels present, instructions clear

---

## 📊 Performance Benchmarks

### Target Scores
```
Google PageSpeed Insights:
- Mobile: 85+
- Desktop: 95+

GTmetrix:
- Performance: A
- Structure: A

Lighthouse:
- Performance: 90+
- Accessibility: 95+
- Best Practices: 95+
- SEO: 95+
```

### Load Time Targets
```
Homepage: <2 seconds
Service pages: <2.5 seconds
Blog posts: <3 seconds
Contact page: <2 seconds

Mobile (3G): <5 seconds
```

---

## ✅ Final Pre-Launch Checklist

### Content
- [ ] All placeholder text replaced
- [ ] Real images uploaded
- [ ] Contact info verified
- [ ] Pricing accurate
- [ ] Legal pages present (Privacy Policy, Terms)

### Technical
- [ ] SSL certificate active
- [ ] Analytics installed
- [ ] Forms working
- [ ] Backups configured
- [ ] 404 page styled

### Marketing
- [ ] Social media accounts linked
- [ ] Meta tags optimized
- [ ] Structured data added
- [ ] Google My Business updated
- [ ] Email signatures updated

### Launch
- [ ] Domain pointed correctly
- [ ] DNS propagated
- [ ] Search engines notified
- [ ] Team trained
- [ ] Support channels active

---

## 🐛 Known Issues Log

Track any issues discovered during testing:

| Issue | Page | Priority | Status | Notes |
|-------|------|----------|--------|-------|
| Example: Dark mode flicker | All | Low | Fixed | Added transition delay |
|  |  |  |  |  |

---

## 📝 Testing Sign-Off

**Tested by:** ___________________  
**Date:** ___________________  
**Browser:** ___________________  
**Device:** ___________________  
**Result:** Pass ☐ Fail ☐  
**Notes:** ___________________  

---

**Last Updated:** 2025-10-30  
**Version:** 1.0.0

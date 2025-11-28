# IVY Beauty & Spa Website - Deployment Guide

## 🚀 Deployment Options

### Option 1: Static Hosting (Recommended for MVP)

#### Netlify (Free Tier)
1. **Create Netlify Account:** https://netlify.com
2. **Deploy via Drag & Drop:**
   - Zip the `Website` folder
   - Drag zip file to Netlify deploy area
   - Site live in 30 seconds
3. **Custom Domain:**
   - Go to Domain Settings
   - Add custom domain: `ivybeautyspa.com`
   - Follow DNS configuration instructions

**Pros:** Free, instant SSL, CDN included, auto-deploy from Git
**Cons:** No backend processing, forms need third-party service

---

#### Vercel (Free Tier)
1. **Install Vercel CLI:**
   ```bash
   npm install -g vercel
   ```

2. **Deploy:**
   ```bash
   cd "C:\Khach hang\IVY spa\Website"
   vercel --token 9izAbSiSmGSP1NRh0ULMPqff
   ```
   *(Token provided for project access: `9izAbSiSmGSP1NRh0ULMPqff`)*

3. **Follow prompts:**
   - Link to Vercel account
   - Choose project name
   - Deploy!

**Pros:** Same as Netlify, faster builds
**Cons:** Same as Netlify

---

#### GitHub Pages (Free)
1. **Create GitHub Repository:**
   - Name: `ivybeautyspa-website`
   - Public repository

2. **Push code:**
   ```bash
   cd "C:\Khach hang\IVY spa\Website"
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/[username]/ivybeautyspa-website.git
   git push -u origin main
   ```

3. **Enable GitHub Pages:**
   - Settings → Pages
   - Source: main branch
   - Root directory: `/`

4. **Access:** `https://[username].github.io/ivybeautyspa-website`

**Pros:** Free, version control included
**Cons:** Slower than Netlify/Vercel, no form processing

---

### Option 2: Traditional Web Hosting

#### Requirements
- PHP 7.4+ (for form processing)
- MySQL 5.7+ (if adding CMS later)
- SSL certificate
- 5GB storage minimum

#### Recommended Providers (Vietnam)
1. **VNIS (vnis.vn)** - 200K/month
2. **Hostinger VN** - 50K/month
3. **Pa Viet Nam** - 300K/month

#### Deployment Steps

1. **Purchase hosting & domain**

2. **Upload via FTP:**
   ```
   FTP Client: FileZilla
   Host: ftp.ivybeautyspa.com
   Username: [from hosting provider]
   Password: [from hosting provider]
   Port: 21
   
   Upload entire Website/ folder contents
   ```

3. **Configure domain:**
   - Point A record to hosting IP
   - Add www CNAME record
   - Wait 24-48h for DNS propagation

4. **Install SSL:**
   - Most providers offer free Let's Encrypt SSL
   - Enable in hosting control panel

---

### Option 3: WordPress Integration (Future)

If client wants CMS later:

1. **Install WordPress**
2. **Use current HTML as custom theme:**
   - Convert to WordPress theme structure
   - Add theme files (functions.php, style.css header)
   - Integrate components as template parts

3. **Recommended plugins:**
   - **WPBakery/Elementor:** Page builder
   - **ACF Pro:** Custom fields for services
   - **Yoast SEO:** SEO optimization
   - **WPForms:** Contact form management
   - **W3 Total Cache:** Performance

---

## ⚙️ Pre-Deployment Checklist

### 1. Content Updates
- [ ] Replace all placeholder text with real content
- [ ] Update phone numbers (currently 0908 925 365)
- [ ] Update addresses for 3 branches
- [ ] Update email (contact@ivybeautyspa.com)
- [ ] Add real social media links
- [ ] Replace lorem ipsum in blog posts

### 2. Images
- [ ] Replace placeholder images with professional photos
- [ ] Optimize all images (WebP format, max 200KB)
- [ ] Add proper alt text for SEO
- [ ] Create favicon.ico (32x32px)
- [ ] Create og-image.jpg (1200x630px for social sharing)

### 3. SEO Optimization
- [ ] Add Google Analytics tracking code
- [ ] Add Facebook Pixel (if doing ads)
- [ ] Create sitemap.xml
- [ ] Create robots.txt
- [ ] Add structured data (LocalBusiness schema)
- [ ] Optimize meta titles & descriptions

### 4. Forms Configuration
- [ ] Set up form backend (FormSpree, Netlify Forms, or custom PHP)
- [ ] Configure email notifications
- [ ] Add CAPTCHA/spam protection
- [ ] Test form submissions

### 5. Third-Party Integrations
- [ ] Update Google Maps embed with real locations
- [ ] Connect Zalo OA link
- [ ] Link Messenger to Facebook Page
- [ ] Add TikTok/Instagram embed codes
- [ ] Set up YouTube channel for video embeds

### 6. Performance
- [ ] Minify CSS (assets/css/theme.css)
- [ ] Minify JavaScript files
- [ ] Enable Gzip compression
- [ ] Add lazy loading for images
- [ ] Test on PageSpeed Insights (aim for 90+ score)

### 7. Browser Testing
- [ ] Chrome (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Edge (latest)
- [ ] Mobile Safari (iOS)
- [ ] Chrome Mobile (Android)

### 8. Security
- [ ] Add SSL certificate (HTTPS)
- [ ] Update Content Security Policy headers
- [ ] Add CSRF protection to forms
- [ ] Hide sensitive config files (.htaccess)
- [ ] Regular security updates

---

## 🔧 Post-Deployment Configuration

### 1. Domain Setup

**DNS Records:**
```
A Record
Host: @
Value: [Hosting IP Address]
TTL: 3600

CNAME Record
Host: www
Value: ivybeautyspa.com
TTL: 3600

MX Record (if using email)
Host: @
Value: mail.ivybeautyspa.com
Priority: 10
```

### 2. Email Configuration

**Google Workspace (Recommended):**
- Cost: 150K VND/user/month
- Professional email: hello@ivybeautyspa.com
- 30GB storage
- Setup guide: https://workspace.google.com

**Free Alternative (Zoho Mail):**
- Free for 5 users
- Setup: https://zoho.com/mail

### 3. Analytics Setup

**Google Analytics 4:**
```html
<!-- Add to <head> of all pages -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-XXXXXXXXXX');
</script>
```

**Track Events:**
- Booking modal opens
- Form submissions
- Phone number clicks
- Service page views

### 4. Facebook Pixel

```html
<!-- Add to <head> -->
<script>
  !function(f,b,e,v,n,t,s)
  {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
  n.callMethod.apply(n,arguments):n.queue.push(arguments)};
  if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
  n.queue=[];t=b.createElement(e);t.async=!0;
  t.src=v;s=b.getElementsByTagName(e)[0];
  s.parentNode.insertBefore(t,s)}(window, document,'script',
  'https://connect.facebook.net/en_US/fbevents.js');
  fbq('init', 'YOUR_PIXEL_ID');
  fbq('track', 'PageView');
</script>
```

---

## 📊 Monitoring & Maintenance

### Weekly Tasks
- [ ] Check form submissions (ensure receiving)
- [ ] Monitor uptime (use UptimeRobot.com - free)
- [ ] Review analytics (traffic, bounce rate)
- [ ] Check broken links (use Broken Link Checker)

### Monthly Tasks
- [ ] Backup website files
- [ ] Update blog posts (2-4 new articles)
- [ ] Review and respond to reviews
- [ ] Update promotions
- [ ] Check mobile performance

### Quarterly Tasks
- [ ] Update service pricing
- [ ] Refresh homepage hero images
- [ ] Review and update SEO keywords
- [ ] A/B test CTAs
- [ ] Security audit

---

## 🆘 Troubleshooting

### Issue: Components not loading
**Solution:** Check browser console for fetch errors. Ensure all paths are relative.

### Issue: Dark mode not working
**Solution:** Check localStorage permissions. Clear browser cache.

### Issue: Forms not submitting
**Solution:** 
1. Check network tab for errors
2. Verify form action endpoint
3. Test with simple alert first

### Issue: Slow page load
**Solution:**
1. Optimize images (use TinyPNG.com)
2. Enable Gzip compression
3. Use CDN for fonts
4. Defer JavaScript loading

### Issue: Mobile layout broken
**Solution:**
1. Check viewport meta tag
2. Test responsive breakpoints (768px, 1024px)
3. Use Chrome DevTools device emulator

---

## 📞 Support Contacts

**Hosting Issues:**
- Provider support: [contact from hosting provider]

**Domain Issues:**
- Registrar support: [contact from domain registrar]

**Technical Issues:**
- Developer: [your contact info]

**Content Updates:**
- IVY Marketing Team: [client contact]

---

## 💰 Estimated Costs (Annual)

| Item | Cost | Provider |
|------|------|----------|
| Domain (.com) | 300K VND | GoDaddy/NameCheap |
| Hosting | 600K VND | VNIS/Hostinger |
| SSL Certificate | Free | Let's Encrypt |
| Google Workspace | 1,800K VND | Google (5 users) |
| **Total** | **2,700K VND/year** | ~225K VND/month |

**Free Alternative (Static Only):**
- Netlify: 0 VND
- Domain: 300K VND/year
- **Total: 300K VND/year**

---

## 🎯 Success Metrics

Track these KPIs:
- **Traffic:** 1000+ visitors/month (target)
- **Bounce Rate:** < 60%
- **Conversion Rate:** 3-5% (booking/contact)
- **Page Load Time:** < 3 seconds
- **Mobile Traffic:** 60%+ of total

---

## 📚 Additional Resources

- **PageSpeed Insights:** https://pagespeed.web.dev
- **GTmetrix:** https://gtmetrix.com
- **Google Search Console:** https://search.google.com/search-console
- **Font Awesome (icons):** https://fontawesome.com
- **Can I Use (browser support):** https://caniuse.com

---

**Last Updated:** 2025-10-30
**Version:** 1.0.0

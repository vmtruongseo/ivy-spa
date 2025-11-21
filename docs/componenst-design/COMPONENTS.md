# IVY BEAUTY & SPA - Component Library

**Version:** 1.0.0  
**Last Updated:** October 30, 2025  
**Design System:** Based on Tiffany & Co. luxury principles

---

## 📦 Component Architecture

### Global Components (Always Present)
```
/components/
├── global-header.html       ✅ COMPLETED
├── global-search-panel.html ✅ COMPLETED
├── quick-contact-dock.html  ✅ COMPLETED  
├── booking-modal.html       ✅ COMPLETED
├── footer.html              ✅ COMPLETED
└── prefooter-cta.html       ✅ COMPLETED

/assets/js/
├── global-header.js         ✅ COMPLETED
├── global-search.js         ✅ COMPLETED
└── booking-modal.js         ✅ COMPLETED
```

### Homepage Modules
```
/components/homepage/
├── hero-banner.html          ✅ COMPLETED
├── core-value-cards.html     ✅ COMPLETED
├── certificates-carousel.html ✅ COMPLETED
├── service-matrix.html       ✅ COMPLETED
├── faq-accordion.html        ✅ COMPLETED
├── social-proof.html         ✅ COMPLETED
└── media-gallery.html        ✅ COMPLETED

/assets/js/
├── hero-banner.js            ✅ COMPLETED
├── faq-accordion.js          ✅ COMPLETED
├── certificates-carousel.js  ✅ COMPLETED
├── social-proof.js           ✅ COMPLETED
└── media-gallery.js          ✅ COMPLETED
```

### Reusable UI Components
```
/components/ui/
├── service-card.html         🚧 TODO
├── review-card.html          🚧 TODO
├── promo-card.html           🚧 TODO
├── video-player.html         🚧 TODO
├── before-after-slider.html  🚧 TODO
└── breadcrumb.html           🚧 TODO
```

---

## 🎨 Design System Reference

### Colors (CRITICAL RULES)
```css
/* PRIMARY COLORS */
--ivy-primary: #0ABAB5;      /* Tiffany Blue - ONLY for accents, NOT backgrounds */
--ivy-ink: #2B2C28;          /* Text color */
--ivy-body-bg: #FFFAFB;      /* Main background */
--ivy-gold: #BF9850;         /* Premium accents - USE SPARINGLY (1%) */

/* DARK MODE */
--ivy-primary-dark: #10c8c2;
--ivy-ink-dark: #e8e6e3;
--ivy-body-dark: #1a1d1d;
--ivy-gold-dark: #d4af6a;
```

**⚠️ NEVER USE:**
- White text on #0ABAB5 background (Contrast 2.1:1 - FAIL)
- White text on #BF9850 background (Contrast 2.8:1 - FAIL)

### Typography
```css
/* HEADINGS ONLY */
font-family: 'Playfair', serif;
font-weight: 600-700;

/* UI/BUTTONS/LABELS - FOR BOLD TEXT */
font-family: 'Montserrat', sans-serif;
font-weight: 500-700;

/* BODY TEXT ONLY */
font-family: 'Futura', sans-serif;
font-weight: 300-500; /* ⚠️ NEVER above 500 - becomes illegible */
```

### Spacing
```css
--ivy-space-xs: 0.25rem;   /* 4px */
--ivy-space-sm: 0.5rem;    /* 8px */
--ivy-space-md: 1rem;      /* 16px */
--ivy-space-lg: 1.5rem;    /* 24px */
--ivy-space-xl: 2rem;      /* 32px */
--ivy-space-2xl: 3rem;     /* 48px */
--ivy-space-3xl: 4rem;     /* 64px */
```

---

## 📖 Component Usage Guide

### 1. Global Header (`global-header.html`)

**Purpose:** Sticky navigation with mega menu, language switcher, search, and booking CTA

**Usage:**
```html
<!-- Include in all pages before <main> -->
<div id="global-header-container"></div>
<script>
    fetch('/components/global-header.html')
        .then(response => response.text())
        .then(html => {
            document.getElementById('global-header-container').innerHTML = html;
        });
</script>
```

**Dependencies:**
- `../assets/js/global-header.js`
- `../assets/css/ivy-theme-variables.css`
- Material Icons font

**Features:**
- ✅ Sticky on scroll with blur backdrop
- ✅ Mega menu with 4-column grid
- ✅ Language switcher (VI/EN)
- ✅ Dark mode toggle
- ✅ Search trigger
- ✅ Booking CTA
- ✅ Mobile responsive

**Customization:**
```javascript
// Active nav item
document.querySelector('.nav-link[href="/about.html"]').classList.add('active');

// Hide search on specific pages
document.getElementById('search-toggle').style.display = 'none';
```

---

### 2. Booking Modal (`booking-modal.html`)

**Purpose:** Multi-step booking form (4 steps)

**Usage:**
```html
<!-- Already inline in pages, trigger with data attribute -->
<button data-booking-modal-open class="btn btn-primary">
    Đặt Lịch Ngay
</button>
```

**Dependencies:**
- `../assets/js/booking-modal.js`

**Steps:**
1. Location & Service selection
2. Staff & Date/Time selection  
3. Personal information
4. Confirmation

**API Integration Points:**
```javascript
// Step 1: GET /api/locations
// Step 1: GET /api/services?location_id={id}
// Step 2: GET /api/staff?service_id={id}
// Step 2: GET /api/availability?date={date}&staff_id={id}
// Step 4: POST /api/bookings
```

---

## 🚀 Pages Structure

### Homepage (`home.html`) - 7 Modules
```
1. Hero Banner (3 slides auto-rotate)
2. Core Value Cards (3 cards)
3. Certificates Carousel (5 certs)
4. Service Matrix (6 categories × 28 services)
5. FAQ Accordion (6 questions)
6. Social Proof (Reviews from Google/Facebook)
7. Media Gallery (Before/After, Videos, Images)
```

### About (`about.html`) - 7 Sections
```
1. Latest Offers & Technology
2. Brand Story
3. Founder & Experts
4. Facilities
5. Awards & Certifications
6. Contact Form
7. Hotline Section
```

### Services
```
/services/
├── index.html (All categories)
├── facial-care/ (4 services)
├── skin-treatment/ (3 services)
├── body-care/ (4 services)
├── permanent-makeup/ (6 services)
├── lash-extensions/ (8 services)
└── relaxation/ (3 services)
```

### Reviews (`reviews.html`)
```
- Filter by category (5 categories)
- Filter by platform (Google/Facebook)
- Filter by rating (5-4-3 stars)
- Grid layout with review cards
```

### Promotions (`promotions.html`)
```
- Grid of promo cards
- Countdown timer for limited offers
- Terms & Conditions modal
- Booking CTA per promo
```

### Content Pages
```
/blog/          - Blog listing + detail
/videos/        - Video gallery + player
/faq/           - FAQ with accordion
```

### Contact (`contact.html`)
```
- Contact form (Name, Phone, Message)
- Google Maps embed (3 branches)
- Contact info cards
- Social media links
- Working hours
```

---

## 🔧 Development Guidelines

### File Structure
```
Website/
├── version2/
│   ├── index.html (home)
│   ├── about.html
│   ├── services.html
│   ├── reviews.html
│   ├── promotions.html
│   ├── blog.html
│   ├── videos.html
│   ├── faq.html
│   └── contact.html
├── components/
│   ├── global-header.html
│   ├── booking-modal.html
│   ├── footer.html
│   └── ... (other components)
├── assets/
│   ├── css/
│   │   ├── ivy-theme-variables.css
│   │   └── ivy-components.css
│   ├── js/
│   │   ├── global-header.js
│   │   ├── booking-modal.js
│   │   └── ... (other scripts)
│   ├── images/
│   └── fonts/
```

### Component Integration Pattern
```html
<!DOCTYPE html>
<html lang="vi">
<head>
    <!-- Fonts -->
    <link rel="stylesheet" href="../assets/fonts/FUTURA-VH/futura.css">
    <link href="https://fonts.googleapis.com/css2?family=Playfair:wght@400;500;600;700&family=Montserrat:wght@400;500;600;700&display=swap" rel="stylesheet">
    <link href="https://fonts.googleapis.com/icon?family=Material+Icons" rel="stylesheet">
    
    <!-- IVY Theme System -->
    <link rel="stylesheet" href="../assets/css/ivy-theme-variables.css">
    <link rel="stylesheet" href="../assets/css/ivy-components.css">
    
    <!-- Tailwind CSS -->
    <script src="https://cdn.tailwindcss.com"></script>
</head>
<body>
    <!-- Global Header -->
    <div id="header-container"></div>
    
    <!-- Main Content -->
    <main>
        <!-- Page content here -->
    </main>
    
    <!-- Prefooter CTA -->
    <div id="prefooter-container"></div>
    
    <!-- Footer -->
    <div id="footer-container"></div>
    
    <!-- Booking Modal (inline) -->
    <div id="booking-modal">...</div>
    
    <!-- Scripts -->
    <script src="../assets/js/booking-modal.js"></script>
    <script>
        // Load components
        fetch('../components/global-header.html')
            .then(r => r.text())
            .then(html => document.getElementById('header-container').innerHTML = html);
    </script>
</body>
</html>
```

---

## 📊 Component Status Tracker

| Component | Status | Priority | Dependencies |
|-----------|--------|----------|--------------|
| global-header.html | ✅ Done | Critical | global-header.js |
| booking-modal.html | ✅ Done | Critical | booking-modal.js |
| global-search-panel.html | ✅ Done | High | global-search.js |
| quick-contact-dock.html | ✅ Done | High | - |
| footer.html | ✅ Done | High | - |
| prefooter-cta.html | ✅ Done | Medium | - |
| hero-banner.html | 🚧 TODO | High | Swiper.js |
| service-matrix.html | 🚧 TODO | High | - |
| social-proof.html | 🚧 TODO | Medium | - |
| media-gallery.html | 🚧 TODO | Medium | - |

---

## 🎯 Next Steps

1. ✅ **Completed:** Global Components (6/6) - Header, Search, Contact Dock, Booking, Footer, Prefooter
2. **Next:** Homepage Components (Hero, Service Matrix, Social Proof)
3. **Then:** Page Templates (About, Services, Reviews)
4. **Finally:** Content Pages (Blog, Videos, FAQ, Contact)

---

## 💡 Tips for Developers

1. **Always check contrast ratios** before using Tiffany Blue (#0ABAB5) as background
2. **Use Montserrat for bold text**, not Futura (Futura becomes illegible above 500 weight)
3. **White space is your friend** - 40%+ of design should be empty space
4. **Dark mode:** Test all components with `data-theme="dark"` on `<html>` element
5. **Mobile first:** Components should work on 375px width minimum

---

**Questions or Issues?**  
See `.cursorrules` and `.github/copilot-instructions.md` for complete design guidelines.

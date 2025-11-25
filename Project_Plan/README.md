# IVY Beauty & Spa - Complete Project Documentation

**Project:** IVY Beauty & Spa - Medical Aesthetics Website + WebApp PWA  
**Version:** Website 2.1.0 (Next.js Migration) | WebApp 0.1.0 (Integrated)  
**Status:** Website 99% Complete | WebApp Integrated in Next.js  
**Last Updated:** November 24, 2025

---

## 📚 QUICK NAVIGATION

**Start here for complete project understanding:**

### 📊 Project Status & Planning
- **[INDEX.md](INDEX.md)** - 📋 Complete documentation index and table of contents
- **[PROJECT-STATUS-CURRENT.md](../PROJECT-STATUS-CURRENT.md)** - 🌟 **(Active)** The Single Source of Truth for project status
- **[PROJECT-STATUS-2025-11.md](PROJECT-STATUS-2025-11.md)** - 🗄️ **(Archived)** Historical status snapshot (Nov 2025)
- **[ROADMAP.md](ROADMAP.md)** - 🗓️ Development timeline & milestones (Website + WebApp)
- **[CHANGELOG.md](CHANGELOG.md)** - 📝 Version history & updates

### 🏗️ Architecture & Features
- **[COMPONENTS.md](COMPONENTS.md)** - 🧩 Component library (9 global + 124 total)
- **[sitemap.md](sitemap.md)** - 🗺️ Site information architecture
- **[features/](features/)** - 📦 Feature specifications & gap analysis
- **[architecture/](architecture/)** - 🏛️ Technical architecture docs

### 📖 Guides & Standards
- **[PROJECT-MANAGEMENT.md](PROJECT-MANAGEMENT.md)** - 👥 Workflows, conventions, team processes
- **[DEV-QUICK-START.md](DEV-QUICK-START.md)** - 🚀 Developer onboarding guide
- **[.github/copilot-instructions.md](../.github/copilot-instructions.md)** - 🤖 AI agent rules (CRITICAL)
- **[.cursorrules](../.cursorrules)** - 🎨 Complete design system

### 📦 Archive
- **[archive/](archive/)** - 🗄️ Outdated documentation & historical records

---

## 🎯 Overview

IVY Beauty & Spa is a **dual-track project** consisting of:

1. **Public-Facing Website** (99% Complete) - Luxury medical aesthetics brand showcasing services, facilities, team, and enabling online booking + e-commerce
2. **WebApp PWA** (Integrated) - Staff management system for operations, CRM, compliance, and analytics. Now integrated into the Next.js platform.

**Design Philosophy:** Timeless Elegance inspired by Tiffany & Co. - Clean, minimal, sophisticated.

---

## 📂 Project Structure

```
IVY spa/
├── website-next/               # 🟢 MAIN Next.js + Payload CMS Codebase (Source of Truth)
│   ├── src/
│   │   ├── app/                # Next.js App Router
│   │   ├── components/         # React Components
│   │   ├── modules/            # Modular Monolith (Core, Sales, ServiceOps)
│   │   └── ...
│   └── ...
│
├── Website/                    # 🟡 LEGACY TypeScript Codebase (Reference)
│   ├── assets/                 # Static assets (images, css, js)
│   ├── components/             # Reusable UI components
│   ├── pages/                  # Page templates
│   └── ...
│
├── Website_old/                # 🔴 LEGACY HTML/JS Codebase (Reference Only)
│   └── ...                     # DO NOT EDIT
│
├── Project_Plan/               # 📚 ALL PROJECT DOCUMENTATION
│   ├── docs/                   # Core documentation
│   │   ├── PROJECT-STATUS-CURRENT.md      # 🌟 Active Status
│   │   ├── PROJECT-STATUS-2025-11.md      # 🗄️ Archived Status
│   │   ├── ROADMAP.md                     # Development timeline
│   │   ├── PROJECT-MANAGEMENT.md          # Workflows & conventions
│   │   └── CHANGELOG.md                   # Version history
│   ├── features/               # Feature planning
│   │   ├── Website-feature-list.csv       # 41 website features
│   │   ├── Webapp-feature-list.csv        # 19 webapp features
│   │   └── FEATURE-GAP-ANALYSIS.md        # Gap analysis
│   ├── architecture/           # Tech specs (TBD)
│   └── references/             # Competitor analysis
│
├── .github/
│   └── copilot-instructions.md # AI agent rules
├── .cursorrules                # Complete design system
└── ref/                        # Reference materials
    └── lavenderbychang/        # Competitor website screenshots
```

---

## 🚀 Quick Start

### For Developers

1. **Clone & Open**
   ```bash
   git clone https://github.com/vmtruong/ivy-spa-platform.git
   cd "IVY spa"
   code .
   ```

2. **Run Next.js Platform (Website + WebApp)**
   ```bash
   cd website-next
   npm install
   npm run dev
   ```
   - Website: `http://localhost:3000`
   - Admin Panel: `http://localhost:3000/admin`

3. **Run Legacy Website (Static)**
   - Right-click `Website/home.html`
   - "Open with Live Server"
   - Opens at `http://localhost:5500`

### For AI Agents (Cursor, Copilot, Claude)

**🚨 CRITICAL: Read these files FIRST before making ANY changes:**

1. **`Project_Plan/docs/PROJECT-MANAGEMENT.md`** - Project structure, naming conventions, workflows
2. **`.github/copilot-instructions.md`** - Design system rules (WCAG, colors, fonts)
3. **`.cursorrules`** - Complete design guidelines
4. **`Project_Plan/docs/PROJECT-STATUS-2025-11.md`** - Current state (Website + WebApp)

**Key Rules:**
- ✅ Load components BEFORE scripts (or modal breaks)
- ✅ Pass service/category ID to booking modal: `openBookingModalWithService('service-id')`
- ✅ NO white text on Tiffany Blue `#0ABAB5` (fails WCAG)
- ✅ NO Futura font weight >500 (illegible)
- ✅ Use Montserrat for bold text, Playfair for headings
- ✅ Update docs when changing code

---

## 📊 Project Status (November 2025)

### Website (Public)
- **Pages:** 46 (home, services, about, contact, locations, etc.)
- **Components:** 124 reusable components
- **JavaScript:** 35+ files (carousel, modal, i18n, etc.)
- **Completion:** 85%
- **Stack:** HTML5, CSS3, Tailwind CSS, Vanilla JS, i18n (Vietnamese/English)

**Completed:**
- ✅ Global components (header, footer, modals)
- ✅ Homepage modules (hero, services, team, reviews)
- ✅ Main pages (services, about, contact, locations)
- ✅ Booking system frontend
- ✅ Responsive design (mobile, tablet, desktop)
- ✅ Multi-language support

**Pending (15%):**
- ⏳ Team data structure (P1)
- ⏳ Dark mode completion (P1)
- ⏳ SEO optimization (P1)
- ⏳ Advanced features (consent forms, email marketing)
- ⏳ Backend integrations

### WebApp PWA (Management System)
- **Features:** 19 planned across 4 categories
- **Timeline:** 12-14 months (Dec 2025 - Dec 2026)
- **Completion:** 5% (planning only)
- **Stack:** Node.js/Laravel + React.js/Vue.js + PostgreSQL

**Planned Features:**
1. **Operations** (7 features) - Multi-branch, POS, booking, check-in, inventory, scheduling, accounting
2. **CRM** (5 features) - Customer DB, loyalty, campaigns, templates, shortlinks
3. **Compliance** (4 features) - Consent forms, GDPR, consultation forms, chatbot
4. **Marketing** (3 features) - Google Business, social media, review API

**Roadmap:**
- v0.1.0 (Dec 2025) - Planning & Requirements ✅ IN PROGRESS
- v0.2.0 (Q1 2026) - Foundation (Auth, POS, Booking API)
- v0.3.0 (Q2 2026) - CRM & Operations
- v0.4.0 (Q3 2026) - Compliance (GDPR, Consent)
- v0.5.0 (Q3 2026) - Marketing & Analytics
- v0.6.0 (Q4 2026) - Integrations
- v0.7.0 (Q4 2026) - Advanced Features

---

## 📚 Key Documentation

| File | Purpose | Read When |
|------|---------|-----------|
| **`Project_Plan/docs/PROJECT-STATUS-2025-11.md`** | Current state (pages, components, features) | Starting work, checking status |
| **`Project_Plan/docs/ROADMAP.md`** | Development timeline (Website + WebApp) | Planning new features |
| **`Project_Plan/docs/PROJECT-MANAGEMENT.md`** | Workflows, naming conventions, file structure | Before creating files |
| **`Project_Plan/features/FEATURE-GAP-ANALYSIS.md`** | What's done vs. planned (80% website coverage) | Prioritizing work |
| **`.github/copilot-instructions.md`** | Design system rules (colors, fonts, WCAG) | Before styling |
| **`.cursorrules`** | Complete design guidelines | Deep design work |
| **`DESIGN-SYSTEM-README.md`** | Color palette, typography, components | UI reference |

---

## 🎨 Design System Quick Reference

### Colors
```css
/* Primary Palette */
--tiffany-blue: #0ABAB5;    /* Accents only - NO backgrounds with white text */
--tiffany-ink: #2B2C28;     /* Text color */
--off-white: #FFFAFB;       /* Main background */
--gold: #BF9850;            /* Premium badges */

/* Usage Rules */
✅ background: #0ABAB5; color: #2B2C28;  /* Contrast >7:1 */
❌ background: #0ABAB5; color: white;     /* Contrast 2.1:1 - FAILS WCAG */
```

### Typography
```css
/* Headings */
font-family: 'Playfair', serif;
font-weight: 700; /* Bold */

/* UI/Buttons/Labels/Bold Text */
font-family: 'Montserrat', sans-serif;
font-weight: 500-700; /* Medium to Bold */

/* Body Text */
font-family: 'Futura', sans-serif;
font-weight: 300-500; /* Light to Regular ONLY - NO 600+ */
```

### White Space
- 40%+ of design must be empty space
- Section gaps ≥ 48px
- Card padding ≥ 24px

---

## 🔧 Tech Stack

### Website (Current)
- **Frontend:** HTML5, CSS3, Tailwind CSS v3.4, Vanilla JavaScript
- **Internationalization:** Custom i18n system (Vietnamese/English)
- **Components:** Custom web components (no framework)
- **Icons:** Material Icons
- **Fonts:** Playfair, Montserrat, Futura

### WebApp (Planned)
- **Backend:** Node.js + Express.js OR Laravel PHP
- **Frontend:** React.js or Vue.js (PWA)
- **Database:** PostgreSQL (multi-tenant)
- **Authentication:** JWT + RBAC
- **APIs:** RESTful API, Google Business API, Social Media APIs

---

## 🛠️ Common Tasks

### Add New Service
1. Add service data to `Website/js/service-data-loader.js`
2. Generate page: `node create-missing-service-pages.js`
3. Add images to `Website/assets/images/services/`
4. Test booking modal: `openBookingModalWithService('service-id')`

### Add New Component
1. Create `Website/components/component-name.html`
2. Add styles to component file or `theme.css`
3. Load in page: `<div data-component="component-name"></div>`
4. Initialize in `script-manager.js`

### Update Documentation
1. Code changes → Update `CHANGELOG.md`
2. New features → Update `PROJECT-STATUS-2025-11.md`
3. Future plans → Update `ROADMAP.md`
4. Breaking changes → Update `PROJECT-MANAGEMENT.md`

---

## 🐛 Common Issues & Solutions

### Issue: Booking modal opens empty
**Cause:** Script loaded before component HTML  
**Solution:** 
```javascript
// ✅ CORRECT ORDER
await loadComponents();       // 1. Components first
await loadScripts();          // 2. Scripts second
initBookingModal();           // 3. Re-initialize
```

### Issue: Service not pre-selected in modal
**Cause:** Forgot to pass service ID  
**Solution:**
```html
<!-- ❌ WRONG -->
<button onclick="openBookingModal()">Book</button>

<!-- ✅ CORRECT -->
<button onclick="if (window.openBookingModalWithService) {
    window.openBookingModalWithService('${service.id}');
}">Book</button>
```

### Issue: Text unreadable
**Cause:** Wrong color contrast or Futura font too heavy  
**Solution:**
- Check contrast ratio at https://webaim.org/resources/contrastchecker/
- Use Montserrat for bold text (NOT Futura weight >500)

---

## 📞 Support & Resources

**Project Manager:** [Your Name]  
**Design Reference:** Tiffany & Co. website  
**Competitor Analysis:** `ref/lavenderbychang/` (50+ screenshots)  
**WebApp References:** TR Spa Group PDFs (35+ documents)

**External Links:**
- [WCAG Contrast Checker](https://webaim.org/resources/contrastchecker/)
- [Tailwind CSS Docs](https://tailwindcss.com/docs)
- [Material Icons](https://fonts.google.com/icons)

---

## 📝 License & Credits

**Copyright:** IVY Beauty & Spa  
**Design Inspiration:** Tiffany & Co.  
**Icons:** Material Symbols (Google Fonts)  
**Fonts:** Playfair, Montserrat, Futura

---

**Last Updated:** November 17, 2025  
**For detailed status, see:** `Project_Plan/docs/PROJECT-STATUS-2025-11.md`  
**For development timeline, see:** `Project_Plan/docs/ROADMAP.md`

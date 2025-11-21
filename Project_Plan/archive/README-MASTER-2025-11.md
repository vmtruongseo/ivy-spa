# IVY Beauty & Spa - README

**Project:** IVY Beauty & Spa Medical Aesthetics Website  
**Version:** 1.5.0  
**Status:** Production-Ready Core (85% Complete)  
**Last Updated:** November 17, 2025

---

## 🎯 Project Overview

IVY Beauty & Spa is a luxury medical aesthetics brand specializing in melasma and acne treatment. This website showcases our services, facilities, team, and enables online booking.

**Design Philosophy:** Timeless Elegance inspired by Tiffany & Co. - Clean, minimal, sophisticated.

---

## 🚀 Quick Start

### For Developers

1. **Clone Repository**
   ```bash
   git clone [repository-url]
   cd "IVY spa"
   ```

2. **Open in VS Code**
   ```bash
   code .
   ```

3. **Install Live Server Extension**
   - Open VS Code Extensions (Ctrl+Shift+X)
   - Search for "Live Server"
   - Install by Ritwick Dey

4. **Run Development Server**
   - Right-click on `Website/home.html`
   - Select "Open with Live Server"
   - Website opens at `http://localhost:5500`

### For AI Agents (Cursor, Copilot, Claude)

**CRITICAL: Read these files FIRST before making ANY changes:**

1. **`PROJECT-MANAGEMENT.md`** - Project structure, naming conventions, workflows
2. **`.github/copilot-instructions.md`** - Design system rules (WCAG, colors, fonts)
3. **`.cursorrules`** - Complete design guidelines
4. **`PROJECT-STATUS-2025-11.md`** - Current state (46 pages, 124 components)

**Key Rules:**
- ✅ Load components BEFORE scripts (or modal breaks)
- ✅ Pass service/category ID to booking modal
- ✅ NO white text on Tiffany Blue (#0ABAB5)
- ✅ NO Futura font weight >500
- ✅ Update docs when changing code

---

## 📂 Project Structure

```
IVY spa/
├── .github/
│   └── copilot-instructions.md          # Design rules for AI agents
├── docs/
│   ├── PROJECT-STATUS-2025-11.md       # Current project state
│   ├── CHANGELOG.md                    # Version history
│   └── ROADMAP.md                      # Future plans
├── Website/
│   ├── *.html                          # 46 HTML pages
│   ├── components/                     # 124 reusable components
│   ├── assets/
│   │   ├── css/                        # Stylesheets
│   │   ├── js/                         # JavaScript (35+ files)
│   │   ├── data/                       # JSON data
│   │   │   ├── menu-structure.json     # Navigation
│   │   │   └── services.json           # Service catalog
│   │   ├── i18n/                       # Translations
│   │   │   ├── vi.json                 # Vietnamese
│   │   │   └── en.json                 # English
│   │   ├── images/                     # Photos
│   │   ├── icons/                      # SVG icons
│   │   └── fonts/                      # Web fonts
│   └── docs/                           # Website-specific docs
├── .cursorrules                         # Cursor AI rules
├── PROJECT-MANAGEMENT.md                # Management guidelines
├── DESIGN-SYSTEM-README.md              # Design quick reference
└── README.md                            # This file
```

---

## 🎨 Design System

### Colors

```css
--ivy-primary: #0ABAB5;      /* Tiffany Blue - ACCENT ONLY */
--ivy-body-bg: #FFFAFB;       /* White - 85% of design */
--ivy-ink: #2B2C28;           /* Text color */
--ivy-gold: #BF9850;          /* Premium badges */
```

**CRITICAL COLOR RULES:**
- ❌ NEVER use white text on #0ABAB5 (fails WCAG AA - contrast 2.1:1)
- ✅ ALWAYS use #2B2C28 text on #0ABAB5 (contrast 7.2:1)

### Typography

```css
--ivy-font-display: 'Playfair';  /* Headings */
--ivy-font-ui: 'Montserrat';             /* UI, buttons, bold text */
--ivy-font-body: 'Futura';               /* Body text (max weight 500) */
```

**CRITICAL FONT RULE:**
- ❌ NEVER use Futura with font-weight >500 (becomes unreadable)
- ✅ ALWAYS use Montserrat for bold/semibold text

### Accessibility

- ✅ WCAG 2.1 AA compliant
- ✅ All text contrast ≥ 4.5:1
- ✅ Keyboard navigation
- ✅ Screen reader support
- ✅ Focus indicators

---

## 🧩 Key Features

### Current Features (v1.5.0)

1. **Mobile Accordion Megamenu** ⭐ NEW
   - Full navigation structure on mobile/tablet
   - Expandable categories with smooth animations
   - Auto-collapse for cleaner UX

2. **Pricing Page Sorting** ⭐ NEW
   - Sort by: Name A-Z, Price Low→High, High→Low, Popular
   - localStorage preference persistence

3. **Booking System**
   - Multi-step booking flow
   - Service pre-selection
   - Staff selection
   - Date/time picker
   - Location selector

4. **Internationalization (i18n)**
   - Vietnamese (default)
   - English
   - Dynamic language switching
   - localStorage persistence

5. **Service Discovery**
   - Advanced search with accent removal
   - Category filtering
   - Price range filtering
   - Multiple view modes (Grid/List/Card)

6. **Dark Mode**
   - System preference detection
   - Manual toggle
   - Persistent theme selection

### Upcoming Features (v1.6.0)

- [ ] Complete dark mode for all pages
- [ ] Actual booking backend API
- [ ] Google Analytics tracking
- [ ] SEO optimization
- [ ] Customer dashboard

---

## 📊 Project Status

### Production Pages (18)

✅ Complete:
- Homepage, About, Services, Service Detail, Category
- Pricing, Contact, Locations, Reviews
- Beauty Journeys, Beauty Journey Detail, Videos
- Blog, Blog Detail, FAQ, Promotions, Relaxation
- Services Search

### Components (124)

**Global:**
- Headers (2 variants)
- Footer
- Breadcrumb
- Booking Modal
- Quick Contact Dock
- Go to Top
- Welcome Popup
- Global Search Panel

**Feature-Specific:**
- Services (15 components)
- Reviews (8 components)
- Videos (6 components)
- Blog (5 components)
- Homepage (10 components)
- ... and more

### JavaScript Files (35+)

**Core:**
- i18n.js (internationalization)
- global-header.js (navigation)
- menu-renderer.js (megamenu)
- breadcrumb-renderer.js (breadcrumb)
- booking-modal.js (booking flow)

**Features:**
- service-filter.js (search/filter)
- service-matrix.js (category grid)
- pricing-list.js (pricing page)
- ... and more

---

## 🛠️ Tech Stack

### Front-End
- **HTML5** - Semantic markup
- **CSS3** - Custom properties, Grid, Flexbox
- **Tailwind CSS** - Utility-first framework
- **Vanilla JavaScript** - No framework dependencies

### Libraries
- **Swiper.js** - Carousels
- **Google Fonts** - Playfair, Montserrat
- **Material Icons** - Icon set (local hosting)

### Tools
- **VS Code** - Code editor
- **Live Server** - Development server
- **Git** - Version control
- **GitHub Copilot** - AI assistance

### Build
- No build process (pure HTML/CSS/JS)
- Future: Webpack/Vite for production optimization

---

## 📖 Documentation

### For Developers
- **`PROJECT-MANAGEMENT.md`** - File structure, naming, workflows
- **`PROJECT-STATUS-2025-11.md`** - Current state report
- **`CHANGELOG.md`** - Version history
- **`Website/docs/ARCHITECTURE.md`** - System architecture

### For Designers
- **`DESIGN-SYSTEM-README.md`** - Quick design reference
- **`.cursorrules`** - Complete design guidelines
- **`Website/assets/css/ivy-theme-variables.css`** - Design tokens

### For AI Agents
- **`.github/copilot-instructions.md`** - GitHub Copilot rules
- **`.cursorrules`** - Cursor AI rules
- **`PROJECT-MANAGEMENT.md`** - Management rules

---

## 🧪 Testing

### Manual Testing
- ✅ Cross-browser (Chrome, Firefox, Safari, Edge)
- ✅ Mobile devices (iOS, Android)
- ✅ Accessibility (NVDA screen reader)
- ✅ i18n (language switching)

### Performance
- ✅ Lighthouse score: 85+ (mobile/desktop)
- ✅ PageSpeed Insights: Good
- ⏳ Load testing (pending)

### Browser Support
- Chrome: Last 2 versions ✅
- Firefox: Last 2 versions ✅
- Safari: Last 2 versions ✅
- Edge: Last 2 versions ✅
- IE11: Not supported ❌

---

## 🤝 Contributing

### Code Contribution Workflow

1. **Create Feature Branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Make Changes**
   - Follow naming conventions (see PROJECT-MANAGEMENT.md)
   - Add inline documentation
   - Verify WCAG AA compliance
   - Test on Chrome, Firefox, Safari, mobile

3. **Update Documentation**
   - Add entry to CHANGELOG.md
   - Update PROJECT-STATUS-2025-11.md if needed
   - Update inline code comments

4. **Commit**
   ```bash
   git commit -m "feat: Add feature description

   - Detailed change 1
   - Detailed change 2
   - Refs: #issue-number"
   ```

5. **Push & Create PR**
   ```bash
   git push origin feature/your-feature-name
   ```

### Code Review Checklist

- [ ] Follows naming conventions
- [ ] WCAG AA contrast verified
- [ ] No Futura font weight >500
- [ ] Component loading order correct
- [ ] Booking modal parameters passed
- [ ] i18n support added
- [ ] Documentation updated
- [ ] Cross-browser tested

---

## 🐛 Known Issues

1. **Service Images Missing**
   - Some services have 404 images
   - Fallback to category icons working
   - Need to upload actual photos

2. **Dark Mode Incomplete**
   - Footer needs dark mode styles
   - Videos page missing dark mode

3. **Breadcrumb URL Consistency**
   - Some pages use `/` prefix, others don't
   - Need standardization

---

## 📞 Support

### Team Contacts
- **Project Manager:** [Name]
- **Lead Developer:** [Name]
- **Designer:** [Name]

### Documentation Issues
- File an issue on GitHub
- Email: [contact@ivyspa.com]

### AI Agent Questions
- Read PROJECT-MANAGEMENT.md first
- Check CHANGELOG.md for recent changes
- See PROJECT-STATUS-2025-11.md for current state

---

## 📜 License

[License Type] - [Year] IVY Beauty & Spa

---

## 🎉 Acknowledgments

- Design inspiration: Tiffany & Co.
- UI/UX principles: Timeless Elegance
- Accessibility: WCAG 2.1 AA
- AI assistance: GitHub Copilot, Cursor

---

**For detailed management rules and AI agent instructions, see `PROJECT-MANAGEMENT.md`**

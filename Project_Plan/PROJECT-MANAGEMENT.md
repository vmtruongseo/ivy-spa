# IVY BEAUTY SPA - Project Management Rules
## AI Agent Instructions for Cursor, Claude, GitHub Copilot, VS Code

**Last Updated:** November 20, 2025  
**Project:** IVY Beauty & Spa Medical Aesthetics Website  
**Status:** Production-Ready Core (99% Complete)

---

## 📋 TABLE OF CONTENTS

1. [Project Structure Rules](#project-structure-rules)
2. [Documentation Standards](#documentation-standards)
3. [Code Quality Guidelines](#code-quality-guidelines)
4. [File Organization](#file-organization)
5. [Naming Conventions](#naming-conventions)
6. [Version Control](#version-control)
7. [AI Agent Workflows](#ai-agent-workflows)

---

## 📁 PROJECT STRUCTURE RULES

### 1. Mandatory Folder Structure

```
IVY spa/
├── .github/
│   └── copilot-instructions.md          # Design system rules
├── .vscode/
│   └── settings.json                    # Editor config
├── docs/                                # Project documentation
│   ├── PROJECT-STATUS-2025-11.md       # Current status report
│   ├── ARCHITECTURE.md                 # System architecture
│   ├── CHANGELOG.md                    # Version history
│   └── ROADMAP.md                      # Future plans
├── Website/
│   ├── *.html                          # 46 page files
│   ├── components/                     # 124 reusable components
│   │   ├── about/
│   │   ├── blog/
│   │   ├── booking-modal.html          ⭐ CRITICAL
│   │   ├── breadcrumb.html             ⭐ CRITICAL
│   │   ├── contact/
│   │   ├── faq/
│   │   ├── footer.html
│   │   ├── global-header-center.html   ⭐ CRITICAL
│   │   ├── global-header-transparent-center.html
│   │   ├── global-search-panel.html
│   │   ├── go-to-top.html
│   │   ├── homepage/
│   │   ├── locations/
│   │   ├── prefooter-cta.html
│   │   ├── pricing/
│   │   ├── promotions/
│   │   ├── quick-contact-dock.html
│   │   ├── reviews/
│   │   ├── services/
│   │   ├── videos/
│   │   └── welcome-popup.html
│   ├── assets/
│   │   ├── css/
│   │   │   ├── ivy-theme-variables.css  ⭐ Design tokens
│   │   │   ├── ivy-components.css       ⭐ Reusable classes
│   │   │   ├── theme.css
│   │   │   ├── layout-fix.css
│   │   │   └── mobile-optimization.css
│   │   ├── js/
│   │   │   ├── i18n.js                  ⭐ CRITICAL
│   │   │   ├── global-header.js         ⭐ CRITICAL
│   │   │   ├── menu-renderer.js         ⭐ CRITICAL
│   │   │   ├── breadcrumb-renderer.js   ⭐ CRITICAL
│   │   │   ├── booking-modal.js         ⭐ CRITICAL
│   │   │   ├── service-filter.js
│   │   │   ├── service-matrix.js
│   │   │   ├── pricing-list.js
│   │   │   └── ... (35+ files)
│   │   ├── data/
│   │   │   ├── menu-structure.json      ⭐ Navigation data
│   │   │   └── services.json            ⭐ Service catalog
│   │   ├── i18n/
│   │   │   ├── vi.json                  ⭐ Vietnamese translations
│   │   │   └── en.json                  ⭐ English translations
│   │   ├── images/
│   │   ├── icons/
│   │   └── fonts/
│   ├── docs/                            # Website-specific docs
│   │   ├── PAGES-CHECKLIST.md
│   │   ├── COMPONENTS-INVENTORY.md
│   │   └── FEATURES.md
│   └── scripts/                         # Build/deployment scripts
├── .cursorrules                         # Cursor AI rules
├── PROJECT-MANAGEMENT.md                # This file
├── DESIGN-SYSTEM-README.md              # Quick design reference
└── README.md                            # Project overview
```

### 2. Structure Rules - MUST FOLLOW

#### ✅ DO:
- **Keep components modular** - One component per file
- **Group by feature** - Services, reviews, blog, etc.
- **Separate concerns** - HTML, CSS, JS in respective folders
- **Use semantic names** - `service-card.html`, not `component1.html`
- **Document new folders** - Update this file when adding directories

#### ❌ DON'T:
- **Create flat structures** - No dumping all files in root
- **Mix file types** - No CSS in `/images/` folder
- **Use generic names** - No `temp.html`, `test123.js`
- **Nest too deep** - Max 3 levels in `/components/`
- **Duplicate files** - No `header.html` AND `header-v2.html` (version control instead)

---

## 📝 DOCUMENTATION STANDARDS

### 1. Required Documentation Files

#### **Project Root Documentation**
1. **`README.md`** (Project Overview)
   - Purpose and goals
   - Quick start guide
   - Tech stack overview
   - Team contacts

2. **`PROJECT-STATUS-2025-11.md`** (Current State) ⭐ UPDATE MONTHLY
   - Executive summary
   - Page inventory (currently 46 pages)
   - Component inventory (currently 124 components)
   - Recent updates (last 7-30 days)
   - Known issues
   - Roadmap

3. **`DESIGN-SYSTEM-README.md`** (Quick Reference)
   - Color palette with hex codes
   - Typography rules
   - Component classes
   - Contrast requirements

4. **`CHANGELOG.md`** (Version History) ⭐ UPDATE ON EVERY FEATURE
   - Date, version number
   - Added features
   - Changed behavior
   - Fixed bugs
   - Breaking changes

5. **`ROADMAP.md`** (Future Plans)
   - Planned features by quarter
   - Priority levels (P0, P1, P2)
   - Dependencies
   - Resource requirements

#### **Website Documentation (`/Website/docs/`)**
6. **`PAGES-CHECKLIST.md`**
   - List of all HTML pages
   - Completion status
   - Features per page
   - Testing status

7. **`COMPONENTS-INVENTORY.md`**
   - All 124 components listed
   - Purpose of each component
   - Dependencies
   - i18n support status

8. **`ARCHITECTURE.md`**
   - Component loading order
   - Data flow diagrams
   - Script dependencies
   - Module patterns (IIFE, singletons)

9. **`FEATURES.md`**
   - Booking system
   - Search functionality
   - Mobile accordion menu
   - Pricing sorting
   - i18n system

### 2. Documentation Update Rules

#### **When to Update Documentation:**

| Event | Files to Update | Priority |
|-------|----------------|----------|
| Add new page | `PAGES-CHECKLIST.md`, `PROJECT-STATUS-2025-11.md` | 🔴 CRITICAL |
| Add new component | `COMPONENTS-INVENTORY.md`, `PROJECT-STATUS-2025-11.md` | 🔴 CRITICAL |
| Change architecture | `ARCHITECTURE.md`, `CHANGELOG.md` | 🔴 CRITICAL |
| Fix bug | `CHANGELOG.md` | 🟡 IMPORTANT |
| Add feature | `CHANGELOG.md`, `PROJECT-STATUS-2025-11.md`, `FEATURES.md` | 🔴 CRITICAL |
| Monthly review | `PROJECT-STATUS-2025-11.md` | 🟢 REGULAR |

#### **Documentation Template Format:**

```markdown
# [Component/Feature Name]
**Created:** YYYY-MM-DD  
**Last Updated:** YYYY-MM-DD  
**Status:** ✅ Complete | 🔄 In Progress | ⏳ Planned

## Purpose
[What does this do?]

## Dependencies
- File A
- File B
- Data source C

## Usage
```html
<!-- Example code -->
```

## i18n Support
- ✅ Supported / ❌ Not supported
- Translation keys: `nav.home`, `service.book`

## Testing
- ✅ Cross-browser
- ✅ Mobile responsive
- ⏳ Screen reader

## Known Issues
- Issue #1: Description
```

### 3. Inline Code Documentation

#### **JavaScript Documentation Standard:**

```javascript
/**
 * @file pricing-list.js
 * @description Renders pricing page with sorting, filtering, search
 * @requires services.json
 * @requires i18n.js
 * @exports window.sortPricingServices
 */

/**
 * Sort pricing services by selected criteria
 * @param {Array} services - Array of service objects
 * @param {string} sortBy - Sort method: 'name'|'price-low'|'price-high'|'popular'
 * @returns {Array} Sorted services array
 * @example
 *   const sorted = sortPricingServicesLogic(services, 'price-low');
 */
function sortPricingServicesLogic(services, sortBy) {
    // Implementation...
}
```

#### **HTML Component Documentation:**

```html
<!-- 
  Component: Service Card
  File: components/services/service-card.html
  Purpose: Display service with image, name, price, booking CTA
  
  Dependencies:
  - booking-modal.js (for openBookingModalWithService)
  - i18n.js (for translation)
  
  Props (injected via JavaScript):
  - service.id
  - service.name (vi/en)
  - service.price
  - service.image
  
  i18n Keys:
  - service.book = "Đặt Lịch" / "Book Now"
  - service.viewDetails = "Xem Chi Tiết" / "View Details"
-->

<div class="service-card">
    <!-- Component markup -->
</div>
```

#### **CSS Documentation:**

```css
/**
 * IVY Theme Variables
 * 
 * Color Palette:
 * - Primary: #0ABAB5 (Tiffany Blue) - ACCENT ONLY, never background with white text
 * - Body: #FFFAFB (White) - Main background (85% of design)
 * - Ink: #2B2C28 (Dark text) - High contrast
 * - Gold: #BF9850 (Premium accent) - 1% usage only
 * 
 * WCAG AA Compliance:
 * - All text contrast ≥ 4.5:1
 * - Link color #0ABAB5 on white = 7:1 ratio ✅
 * - White on #0ABAB5 = 2.1:1 ratio ❌ FORBIDDEN
 */

:root {
    --ivy-primary: #0ABAB5;
    --ivy-body-bg: #FFFAFB;
    /* ... */
}
```

---

## 💻 CODE QUALITY GUIDELINES

### 1. JavaScript Standards

#### **Module Pattern - ALWAYS USE IIFE for Scripts**

```javascript
// ✅ CORRECT - IIFE with singleton pattern
(function() {
    'use strict';
    
    // Prevent duplicate execution
    if (window.serviceMatrixLoaded) {
        console.log('Service matrix already loaded');
        return;
    }
    window.serviceMatrixLoaded = true;
    
    // Module-scoped variables (no global pollution)
    let servicesData = null;
    let currentCategory = 'all';
    
    // Implementation...
    
    // Export only what's needed
    window.renderServiceMatrix = renderServiceMatrix;
    
})();
```

#### **Naming Conventions:**

```javascript
// ✅ DO
const userBookingData = { ... };           // camelCase for variables
const MAX_SERVICES_PER_PAGE = 12;          // UPPER_SNAKE_CASE for constants
function calculateTotalPrice() { }         // camelCase for functions
class BookingModal { }                     // PascalCase for classes

// ❌ DON'T
const user_booking_data = { ... };         // No snake_case
const Maxservicesperpage = 12;             // No random casing
function CalculateTotalPrice() { }         // No PascalCase functions
class bookingmodal { }                     // No lowercase classes
```

#### **Function Documentation:**

```javascript
/**
 * Open booking modal with pre-selected service
 * 
 * @param {string|Array<string>} serviceIds - Single service ID or array of IDs
 * @param {string} [locationId] - Optional location ID to pre-select
 * 
 * @example
 *   // Single service
 *   openBookingModalWithService('facial-treatment-001');
 * 
 *   // Multiple services (package)
 *   openBookingModalWithService(['facial-001', 'massage-002'], 'hanoi-branch');
 * 
 * @throws {Error} If booking modal HTML not loaded yet
 * @returns {void}
 */
function openBookingModalWithService(serviceIds, locationId) {
    // Implementation...
}
```

#### **Error Handling:**

```javascript
// ✅ DO - Graceful degradation
async function loadMenuData() {
    try {
        const response = await fetch('/assets/data/menu-structure.json');
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();
        return data.mainNav || [];
    } catch (error) {
        console.error('Failed to load menu data:', error);
        // Fallback to default menu structure
        return getDefaultMenuStructure();
    }
}

// ❌ DON'T - Let errors crash silently
async function loadMenuData() {
    const response = await fetch('/assets/data/menu-structure.json');
    const data = await response.json();
    return data.mainNav; // ❌ No error handling, could return undefined
}
```

### 2. HTML Standards

#### **Component Loading Order - CRITICAL ⚠️**

```javascript
// ✅ CORRECT - Components → Scripts → Re-init
async function initPage() {
    // 1. Load component HTML FIRST
    await Promise.all([
        loadComponent('booking-modal.html'),
        loadComponent('global-header.html'),
        loadComponent('footer.html')
    ]);
    
    // 2. Load scripts SECOND and WAIT for completion
    await Promise.all([
        loadScript('booking-modal.js'),
        loadScript('global-header.js'),
        loadScript('i18n.js')
    ]);
    
    // 3. Small delay for DOM readiness
    await new Promise(resolve => setTimeout(resolve, 100));
    
    // 4. RE-INITIALIZE components that need DOM
    if (typeof initBookingModal === 'function') {
        initBookingModal(); // ✅ Modal HTML exists now
    }
}

// Helper to wait for script load
function loadScript(src) {
    return new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = src;
        script.async = false; // ✅ Wait for load
        script.onload = () => resolve();
        script.onerror = () => reject(new Error(`Failed to load ${src}`));
        document.body.appendChild(script);
    });
}
```

#### **Semantic HTML:**

```html
<!-- ✅ DO - Semantic, accessible -->
<nav aria-label="Main navigation">
    <ul role="list">
        <li><a href="/">Home</a></li>
    </ul>
</nav>

<article>
    <h2>Service Name</h2>
    <p>Description...</p>
    <footer>
        <button type="button" aria-label="Book this service">Book Now</button>
    </footer>
</article>

<!-- ❌ DON'T - Div soup, no semantics -->
<div class="nav">
    <div class="list">
        <div class="item">
            <div class="link" onclick="goHome()">Home</div>
        </div>
    </div>
</div>
```

#### **Accessibility:**

```html
<!-- ✅ DO -->
<button 
    type="button"
    aria-label="Close booking modal"
    aria-expanded="true"
    onclick="closeBookingModal()">
    <span class="material-icons" aria-hidden="true">close</span>
</button>

<img 
    src="service.jpg" 
    alt="Facial treatment at IVY Spa showing customer receiving skincare"
    loading="lazy">

<!-- ❌ DON'T -->
<div onclick="closeModal()">X</div>  <!-- Not keyboard accessible -->
<img src="service.jpg">  <!-- No alt text -->
```

### 3. CSS Standards

#### **Design Token Usage:**

```css
/* ✅ DO - Use CSS custom properties */
.service-card {
    background-color: var(--ivy-body-bg);
    color: var(--ivy-ink);
    border: 1px solid var(--ivy-primary);
    font-family: var(--ivy-font-body);
}

/* ❌ DON'T - Hardcoded values */
.service-card {
    background-color: #FFFAFB;  /* Use var(--ivy-body-bg) instead */
    color: #2B2C28;             /* Use var(--ivy-ink) instead */
}
```

#### **WCAG AA Compliance Check:**

```css
/* ✅ PASS - Good contrast */
.btn-primary {
    background: var(--ivy-primary);  /* #0ABAB5 */
    color: var(--ivy-ink);           /* #2B2C28 - Contrast 7.2:1 ✅ */
}

.link-text {
    color: var(--ivy-primary);       /* #0ABAB5 on white bg - Contrast 7:1 ✅ */
}

/* ❌ FAIL - Poor contrast */
.btn-wrong {
    background: var(--ivy-primary);  /* #0ABAB5 */
    color: white;                    /* Contrast 2.1:1 ❌ FORBIDDEN */
}
```

#### **Responsive Design:**

```css
/* ✅ DO - Mobile-first approach */
.service-grid {
    display: grid;
    grid-template-columns: 1fr;  /* Mobile: 1 column */
    gap: 1rem;
}

@media (min-width: 768px) {
    .service-grid {
        grid-template-columns: repeat(2, 1fr);  /* Tablet: 2 columns */
    }
}

@media (min-width: 1024px) {
    .service-grid {
        grid-template-columns: repeat(3, 1fr);  /* Desktop: 3 columns */
    }
}

/* ❌ DON'T - Desktop-first */
.service-grid {
    grid-template-columns: repeat(3, 1fr);  /* Assumes desktop */
}

@media (max-width: 768px) {
    .service-grid {
        grid-template-columns: 1fr;  /* Harder to maintain */
    }
}
```

### 4. Data Standards

#### **JSON Structure:**

```json
// ✅ DO - Consistent structure with i18n support
{
    "services": [
        {
            "id": "facial-treatment-001",
            "name": {
                "vi": "Điều Trị Nám Da",
                "en": "Melasma Treatment"
            },
            "category": "facial",
            "price": 1500000,
            "duration": 60,
            "image": "/assets/images/services/facial-001.jpg",
            "description": {
                "vi": "Liệu trình điều trị nám...",
                "en": "Melasma treatment course..."
            }
        }
    ]
}

// ❌ DON'T - Inconsistent, no i18n
{
    "services": [
        {
            "ServiceID": "001",              // Inconsistent casing
            "name": "Điều Trị Nám",          // No English translation
            "Price": "1.500.000đ",           // String instead of number
            "img": "facial.jpg"              // Relative path, no assets folder
        }
    ]
}
```

---

## 🗂️ FILE ORGANIZATION

### 1. File Naming Conventions

#### **HTML Files:**
```
✅ DO:
- service-detail.html        (kebab-case, descriptive)
- beauty-journey-detail.html (clear purpose)
- services-search.html       (feature-name)

❌ DON'T:
- ServiceDetail.html         (PascalCase)
- service_detail.html        (snake_case)
- sd.html                    (cryptic abbreviation)
- service-detail-v2.html     (use version control, not filename)
```

#### **JavaScript Files:**
```
✅ DO:
- booking-modal.js           (feature-name.js)
- service-filter.js          (action-object.js)
- breadcrumb-renderer.js     (component-function.js)

❌ DON'T:
- BookingModal.js            (PascalCase reserved for classes)
- booking_modal.js           (snake_case)
- bm.js                      (unclear abbreviation)
- utils.js                   (too generic, be specific)
```

#### **CSS Files:**
```
✅ DO:
- ivy-theme-variables.css    (prefix-purpose.css)
- ivy-components.css         (reusable styles)
- mobile-optimization.css    (specific target)

❌ DON'T:
- styles.css                 (too generic)
- new-styles.css             (unclear purpose)
- temp.css                   (temporary files should not be committed)
```

#### **Component Files:**
```
✅ DO:
components/
  ├── booking-modal.html
  ├── breadcrumb.html
  ├── services/
  │   ├── service-card.html
  │   ├── service-matrix.html
  │   └── service-search-filter.html

❌ DON'T:
components/
  ├── modal1.html
  ├── nav.html
  ├── stuff/
  │   ├── thing1.html
  │   └── thing2.html
```

### 2. Component Organization Rules

#### **Grouping Strategy:**

1. **Global Components** (Root level)
   - Used on ALL pages
   - Examples: `global-header.html`, `footer.html`, `breadcrumb.html`

2. **Feature Components** (Subfolder)
   - Used on specific feature pages
   - Examples: `services/`, `reviews/`, `blog/`

3. **Shared Components** (Root or `/shared/`)
   - Reusable across multiple features
   - Examples: `go-to-top.html`, `quick-contact-dock.html`

#### **Decision Tree:**

```
Is this component used on ALL pages?
├─ YES → Place in /components/ root
└─ NO → Is it specific to one feature?
    ├─ YES → Place in /components/[feature-name]/
    └─ NO → Place in /components/shared/ or root
```

### 3. Asset Organization

#### **Images:**
```
assets/images/
  ├── services/           # Service photos
  │   ├── facial-001.jpg
  │   └── massage-002.jpg
  ├── categories/         # Category icons/covers
  ├── team/               # Staff photos
  ├── locations/          # Branch photos
  ├── blog/               # Blog post images
  └── ui/                 # UI elements (logos, patterns)
      ├── logo.svg
      └── pattern-bg.png
```

#### **Icons:**
```
assets/icons/
  ├── categories/         # Category-specific icons
  │   ├── facial.svg
  │   └── massage.svg
  ├── ui/                 # UI icons
  │   ├── arrow.svg
  │   └── check.svg
  └── social/             # Social media icons
      ├── facebook.svg
      └── instagram.svg
```

---

## 🔄 VERSION CONTROL

### 1. Git Workflow

#### **Branch Naming:**
```bash
# Feature branches
git checkout -b feature/mobile-accordion-menu
git checkout -b feature/pricing-sorting

# Bug fix branches
git checkout -b fix/service-matrix-duplicate-declaration
git checkout -b fix/breadcrumb-i18n-sync

# Hotfix branches (production)
git checkout -b hotfix/booking-modal-404

# ❌ DON'T
git checkout -b new-feature      # Too vague
git checkout -b test             # Unclear purpose
git checkout -b john-changes     # Use feature name, not person
```

#### **Commit Messages:**

```bash
# ✅ DO - Clear, descriptive commits
git commit -m "feat: Add sorting dropdown to pricing page

- Added sort by name, price (low/high), popular
- Integrated with existing renderPricingServices()
- Persists user preference to localStorage
- Refs: #42"

git commit -m "fix: Resolve service-matrix.js duplicate variable declaration

- Wrapped entire file in IIFE module pattern
- Added window.serviceMatrixLoaded singleton flag
- Prevents global scope pollution
- Fixes: #38"

git commit -m "docs: Update PROJECT-STATUS-2025-11.md with mobile accordion menu

- Added mobile navigation enhancement section
- Documented menu-structure.json migration
- Updated component inventory to 124 items"

# ❌ DON'T - Vague, unhelpful commits
git commit -m "updates"
git commit -m "fix stuff"
git commit -m "changes"
git commit -m "asdfasdf"
```

#### **Commit Prefix Convention:**

```
feat:     New feature
fix:      Bug fix
docs:     Documentation only
style:    Code style (formatting, no logic change)
refactor: Code restructuring (no functionality change)
perf:     Performance improvement
test:     Add/update tests
chore:    Maintenance (dependencies, build scripts)
```

### 2. Pull Request Template

```markdown
## Description
[What does this PR do? Why?]

## Type of Change
- [ ] Bug fix (non-breaking change)
- [ ] New feature (non-breaking change)
- [ ] Breaking change (fix/feature that changes existing behavior)
- [ ] Documentation update

## Changes Made
- Added sorting dropdown to pricing page
- Integrated localStorage for preference persistence
- Updated CHANGELOG.md

## Testing Performed
- [x] Chrome Desktop
- [x] Firefox Desktop
- [x] Safari Desktop
- [x] Chrome Mobile
- [x] Safari iOS

## Documentation Updated
- [x] CHANGELOG.md
- [x] PROJECT-STATUS-2025-11.md
- [x] Inline code comments

## Related Issues
Closes #42

## Screenshots (if applicable)
[Before/After screenshots]

## Checklist
- [x] Code follows project naming conventions
- [x] WCAG AA contrast ratios verified
- [x] No Futura font weight >500
- [x] i18n support added for new text
- [x] Component loading order verified
- [x] Booking modal parameters passed correctly
```

---

## 🤖 AI AGENT WORKFLOWS

### 1. When Adding New Features

**AI Agent Checklist:**

```markdown
1. [ ] Understand requirements
   - What is the feature?
   - Which pages are affected?
   - What components are needed?

2. [ ] Check existing code
   - Similar features already implemented?
   - Reusable components available?
   - Data structure in services.json?

3. [ ] Plan implementation
   - File locations
   - Component dependencies
   - Data flow

4. [ ] Write code
   - Follow naming conventions
   - Add inline documentation
   - Include error handling
   - Verify WCAG AA compliance
   - Check Futura font weights
   - Pass booking modal parameters

5. [ ] Test functionality
   - Cross-browser testing
   - Mobile responsive
   - i18n language switching
   - Dark mode compatibility

6. [ ] Update documentation
   - CHANGELOG.md (what changed)
   - PROJECT-STATUS-2025-11.md (update inventory)
   - COMPONENTS-INVENTORY.md (if new component)
   - Inline code comments

7. [ ] Verify best practices
   - Component loading order correct?
   - IIFE module pattern for scripts?
   - localStorage keys prefixed with 'ivy_'?
   - Image fallbacks implemented?

8. [ ] Commit changes
   - Clear commit message with prefix
   - Reference related issues
```

### 2. When Fixing Bugs

**AI Agent Checklist:**

```markdown
1. [ ] Reproduce issue
   - What's the expected behavior?
   - What's the actual behavior?
   - Which files are involved?

2. [ ] Identify root cause
   - Console errors?
   - Network failures?
   - Logic errors?
   - Race conditions?

3. [ ] Plan fix
   - Minimal change approach
   - Won't break other features?
   - Need to update tests?

4. [ ] Implement fix
   - Add error handling
   - Add defensive checks
   - Comment why fix is needed

5. [ ] Test thoroughly
   - Original issue resolved?
   - No new issues introduced?
   - Edge cases handled?

6. [ ] Update documentation
   - CHANGELOG.md (bug fix entry)
   - Remove from "Known Issues" in PROJECT-STATUS
   - Update inline comments if needed

7. [ ] Commit
   - Use "fix:" prefix
   - Reference issue number
```

### 3. When Refactoring Code

**AI Agent Checklist:**

```markdown
1. [ ] Justify refactoring
   - Why is this needed?
   - What problem does it solve?
   - Is it worth the risk?

2. [ ] Ensure no functionality changes
   - Output MUST be identical
   - Performance can improve
   - Code structure can change
   - User experience MUST stay same

3. [ ] Plan incremental changes
   - Small, testable steps
   - Don't refactor everything at once
   - Maintain backward compatibility

4. [ ] Document changes
   - CHANGELOG.md with "refactor:" prefix
   - Update ARCHITECTURE.md if structure changed
   - Add comments explaining new pattern

5. [ ] Test extensively
   - All affected features
   - Edge cases
   - Browser compatibility

6. [ ] Update related code
   - Other files using this module?
   - Documentation accurate?
```

### 4. When Reviewing Code

**AI Agent Review Checklist:**

```markdown
## Code Quality
- [ ] Follows naming conventions (camelCase, kebab-case, etc.)
- [ ] Proper IIFE module pattern for scripts
- [ ] No global scope pollution
- [ ] Error handling present
- [ ] Defensive null checks

## Design System Compliance
- [ ] No white text on Tiffany Blue (#0ABAB5)
- [ ] No Futura font weight >500
- [ ] Contrast ratios ≥ 4.5:1 (WCAG AA)
- [ ] Uses CSS custom properties (--ivy-*)
- [ ] Follows 85% white space rule

## Functionality
- [ ] Component loading order correct (HTML → JS → re-init)
- [ ] Booking modal parameters passed (service/category/location ID)
- [ ] i18n support for all user-facing text
- [ ] Dark mode support
- [ ] Mobile responsive

## Accessibility
- [ ] Semantic HTML (nav, article, button, not div soup)
- [ ] ARIA labels on interactive elements
- [ ] Alt text on images
- [ ] Keyboard navigation works
- [ ] Focus states visible

## Documentation
- [ ] Inline code comments
- [ ] CHANGELOG.md updated
- [ ] PROJECT-STATUS updated if needed
- [ ] Clear commit message

## Testing
- [ ] Chrome, Firefox, Safari tested
- [ ] Mobile (iOS Safari, Chrome Android) tested
- [ ] Language switching works
- [ ] No console errors
```

---

## 🎯 CRITICAL REMINDERS FOR AI AGENTS

### 1. Design System Non-Negotiables

```
🚨 NEVER BREAK THESE RULES:

1. NO white text on #0ABAB5 (Tiffany Blue) background
2. NO Futura font weight >500 (use Montserrat for bold)
3. ALL text contrast MUST be ≥ 4.5:1 (WCAG AA)
4. Components load BEFORE scripts (or modal won't work)
5. ALWAYS pass service/category ID to booking modal
6. ALWAYS use IIFE module pattern for new scripts
7. ALWAYS add i18n support for user-facing text
8. ALWAYS update documentation when adding features
```

### 2. Common Pitfalls to Avoid

```
❌ COMMON MISTAKES:

1. Loading scripts before components
   → Symptoms: Modal doesn't open, console quiet
   → Fix: Load components first, then scripts, then re-init

2. Forgetting booking modal parameters
   → Symptoms: Modal opens empty, user must select everything
   → Fix: Pass serviceId/categoryId/locationId

3. Hardcoding text instead of i18n
   → Symptoms: Text doesn't change when language switches
   → Fix: Use i18n.t('key') or data-i18n attribute

4. Global variable conflicts
   → Symptoms: "Identifier already declared" error
   → Fix: Wrap in IIFE, use singleton pattern

5. Poor contrast ratios
   → Symptoms: Text hard to read, fails WCAG AA
   → Fix: Use contrast checker, follow approved combinations

6. Documentation out of sync
   → Symptoms: Team confused, outdated info
   → Fix: Update docs EVERY time you change code
```

### 3. Quick Decision Matrix

| Question | Answer | Action |
|----------|--------|--------|
| Adding new page? | Yes | Update PAGES-CHECKLIST.md, PROJECT-STATUS |
| Adding new component? | Yes | Update COMPONENTS-INVENTORY.md |
| Changing architecture? | Yes | Update ARCHITECTURE.md, CHANGELOG.md |
| Using Futura font? | Yes | Max weight 500, or switch to Montserrat |
| Adding booking button? | Yes | Pass service/category ID parameter |
| Creating new script? | Yes | Wrap in IIFE, add singleton check |
| User-facing text? | Yes | Add to vi.json & en.json i18n files |
| Tiffany Blue background? | Yes | Use dark text (#2B2C28), NOT white |

---

## 📚 REFERENCE FILES

### Quick Links

1. **Design Rules:** `.github/copilot-instructions.md`
2. **Cursor AI Rules:** `.cursorrules`
3. **Project Status:** `PROJECT-STATUS-2025-11.md`
4. **Design Tokens:** `Website/assets/css/ivy-theme-variables.css`
5. **Component Loading:** `Website/home.html` (lines 930-965)
6. **IIFE Pattern:** `Website/assets/js/service-matrix.js`
7. **i18n System:** `Website/assets/js/i18n.js`
8. **Navigation Data:** `Website/assets/data/menu-structure.json`

---

**Last Updated:** November 17, 2025  
**Next Review:** December 1, 2025  
**Maintained By:** Development Team + AI Agents

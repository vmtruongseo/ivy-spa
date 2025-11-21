# IVY BEAUTY SPA - GitHub Copilot Instructions

## Project Context

You are working on the IVY Beauty & Spa website - a luxury medical aesthetics brand. Follow Tiffany & Co. design principles: **Timeless Elegance over Trendy Flashiness**. **UI/UX design Pixel - by - pixel**

> 📚 **For comprehensive project management rules, see:** `PROJECT-MANAGEMENT.md`
> 📦 **For current project status, see:** `PROJECT-STATUS-2025-11.md`
> 🏗️ **For complete design system, see:** `.cursorrules`

## 🤖 AI AGENT REQUIRED READING - READ FIRST

**Before ANY work, read these files in order:**

1. **AI-AGENT-DOCUMENTATION-GUIDE.md** (5 min) - Documentation organization rules
2. **IMPLEMENTATION-TODOS-2025-11.md** (10 min) - Current tasks and priorities
3. **PROJECT-UPDATE-2025-11-17.md** (5 min) - Latest project status
4. **Project_Plan/features/FEATURE-GAP-ANALYSIS.md** (5 min) - Feature completion tracking

**Documentation Workflow:**

- ✅ Strategic planning → `/Project_Plan`
- ✅ Technical implementation → `/docs`
- ✅ After feature completion → Update both
- ❌ NEVER create docs without checking AI-AGENT-DOCUMENTATION-GUIDE.md first

**Quick Reference:**

- 📋 Current todos: `/IMPLEMENTATION-TODOS-2025-11.md`
- 📊 Project status: `/Project_Plan/PROJECT-STATUS-2025-11.md`
- ✅ Daily checklist: `/docs/WEBSITE-COMPLETION-CHECKLIST.md`
- 🎯 Feature tracking: `/Project_Plan/features/FEATURE-GAP-ANALYSIS.md`

## 🚨 CRITICAL RULES - NEVER BREAK

### 1. COLOR CONTRAST VIOLATIONS

**NEVER use these combinations - they fail WCAG AA:**

```css
/* ❌ FORBIDDEN */
background: #0ABAB5; color: white;  /* Contrast 2.1:1 - FAIL */
background: #BF9850; color: white;  /* Contrast 2.8:1 - FAIL */

/* ✅ CORRECT */
background: #0ABAB5; color: #2B2C28; /* Contrast >7:1 - PASS */
background: white; color: #0ABAB5;    /* Tiffany Blue text on white */
```

### 2. FUTURA FONT WEIGHT RESTRICTION

**Futura becomes UNREADABLE at high weights (see project evidence)**

```css
/* ✅ ALLOWED */
font-family: 'Futura'; font-weight: 300-500; /* Light to Regular ONLY */

/* ❌ FORBIDDEN */
font-family: 'Futura'; font-weight: 600-800; /* Semibold/Bold - ILLEGIBLE */

/* ✅ USE MONTSERRAT FOR BOLD TEXT */
font-family: 'Montserrat'; font-weight: 600-700; /* Bold text */
```

### 3. TYPOGRAPHY HIERARCHY

```
Headings → Playfair Bold
UI/Labels/Buttons → Montserrat Medium/Semibold
Body Text → Futura Book (weight ≤500)
```

### 4. COLOR DISTRIBUTION

- 85% White background (#FFFAFB)
- 10% Text (#2B2C28)
- 4% Tiffany Blue (#0ABAB5) - accents ONLY
- 1% Gold (#BF9850) - premium badges ONLY

### 5. WHITE SPACE

- 40%+ of design MUST be white space
- Section gaps ≥ 48px
- Card padding ≥ 24px
- Don't be afraid of empty space

### 6. COMPONENT LOADING ORDER - CRITICAL ⚠️

**ALWAYS load components BEFORE scripts to avoid initialization errors:**

```javascript
/* ❌ WRONG - Scripts load before HTML components */
// Load scripts first (defer/async)
scripts.forEach(src => {
    const script = document.createElement('script');
    script.src = src;
    script.defer = true; // ❌ May execute before components load
    document.body.appendChild(script);
});
await loadComponents(); // Too late!

/* ✅ CORRECT - Components → Scripts → Re-init */
// 1. Load component HTML FIRST
await Promise.all(components.map(loadComponent));

// 2. Load scripts SECOND and WAIT
await Promise.all(scripts.map(src => {
    return new Promise((resolve) => {
        const script = document.createElement('script');
        script.src = src;
        script.async = false; // ✅ Wait for load
        script.onload = () => resolve();
        document.body.appendChild(script);
    });
}));

// 3. Small delay for DOM readiness
await new Promise(resolve => setTimeout(resolve, 100));

// 4. RE-INITIALIZE components that need DOM
if (typeof initBookingModal === 'function') {
    initBookingModal(); // ✅ Modal HTML exists now
}
```

**Why this matters:**

- `booking-modal.js` auto-initializes on load
- If modal HTML not in DOM yet → initialization fails silently
- Symptoms: Console shows function calls but no UI appears
- Common in: `services.html`, `category.html`, `about.html`

**Pattern to follow (see `home.html` lines 930-965):**

1. Components load → HTML renders into `<div id="bookingModal">`
2. Scripts load → `booking-modal.js` parsed
3. Re-init → `initBookingModal()` finds DOM → attaches listeners
4. User clicks → Modal opens ✅

### 7. BOOKING MODAL PARAMETERS - CRITICAL ⚠️

**ALWAYS pass service/category/location ID when opening booking modal:**

```javascript
/* ❌ WRONG - Opens empty modal, user must select everything */
onclick="openBookingModal()"  // No context!

/* ✅ CORRECT - Pre-select service for better UX */
onclick="if (window.openBookingModalWithService) {
    window.openBookingModalWithService('${service.id}');
}"

/* ✅ CORRECT - Pre-select category filter */
onclick="if (window.openBookingModalWithCategory) {
    window.openBookingModalWithCategory('${category.id}');
}"

/* ✅ CORRECT - Pre-select location */
onclick="if (window.openBookingModal) {
    window.openBookingModal('${location.id}');
}"
```

**Available booking modal functions (from `booking-modal.js`):**

1. **`openBookingModal(locationId)`** - Basic open, optional location pre-select
2. **`openBookingModalWithService(serviceIds, locationId)`** - Pre-select service(s)
   - `serviceIds`: Single ID string or array of IDs
   - `locationId`: Optional location ID
3. **`openBookingModalWithCategory(categoryId, locationId)`** - Filter by category
   - `categoryId`: Category ID to filter services
   - `locationId`: Optional location ID

**Common patterns:**

```javascript
// Service card button
<button onclick="if (window.openBookingModalWithService) { 
    window.openBookingModalWithService('${service.id}'); 
}">Đặt Lịch</button>

// Category page CTA
<button onclick="if (window.openBookingModalWithCategory) { 
    window.openBookingModalWithCategory('${categoryId}'); 
}">Book Services</button>

// Service detail page (get ID from URL)
const urlParams = new URLSearchParams(window.location.search);
const serviceId = urlParams.get('id');
if (serviceId && window.openBookingModalWithService) {
    window.openBookingModalWithService(serviceId);
}

// URL-based auto-open (services.html pattern)
// After components loaded:
if (serviceId && window.openBookingModalWithService) {
    setTimeout(() => {
        window.openBookingModalWithService(serviceId);
    }, 1000); // Wait for modal to initialize
}
```

**Why this matters:**

- Better UX: User skips unnecessary selection steps
- Higher conversion: Pre-filled = faster booking
- Context awareness: Modal knows what user wants
- Common bug: Forgot to pass service ID → modal opens empty

**Files to check when adding booking buttons:**

- `best-seller-carousel.js` - Service cards
- `category-services-grid.js` - Category service listings
- `detail-hero.html` - Service detail page
- Any new service card components

### 8. UNICODE ENCODING - CRITICAL ⚠️

**ALWAYS use UTF-8 encoding when running PowerShell or Python scripts that modify HTML files.**

**Why this matters:**
- Vietnamese characters (ă, â, ê, ô, ơ, ư, đ) WILL BE CORRUPTED without UTF-8 encoding
- PowerShell defaults to ASCII encoding, causing `Chuyển đến` → garbled text
- Python scripts can corrupt files if encoding not specified

**PowerShell Scripts - MANDATORY UTF-8:**

```powershell
/* ❌ WRONG - Will corrupt Vietnamese text */
$content = Get-Content "file.html"
Set-Content "file.html" -Value $content

/* ❌ WRONG - ASCII encoding */
(Get-Content "file.html") -replace "old", "new" | Set-Content "file.html"

/* ✅ CORRECT - ALWAYS use -Encoding UTF8 */
$content = Get-Content "file.html" -Raw -Encoding UTF8
$content = $content -replace "old", "new"
Set-Content "file.html" -Value $content -Encoding UTF8 -NoNewline

/* ✅ CORRECT - One-liner with UTF8 */
(Get-Content "file.html" -Raw -Encoding UTF8) -replace "old", "new" | 
    Set-Content "file.html" -Encoding UTF8 -NoNewline
```

**Python Scripts - MANDATORY UTF-8:**

```python
# ❌ WRONG - Default encoding may not be UTF-8
with open('file.html', 'r') as f:
    content = f.read()

# ✅ CORRECT - ALWAYS specify encoding='utf-8'
with open('file.html', 'r', encoding='utf-8') as f:
    content = f.read()

with open('file.html', 'w', encoding='utf-8') as f:
    f.write(content)
```

**Common Unicode Corruption Patterns to Check:**

```
❌ "Chuyển đến" → "Chuyá»n Äáº¿n" (corrupted)
❌ "Đặt lịch" → "Äáº·t lịch" (corrupted)
❌ "Liên hệ" → "Liên há»" (corrupted)
❌ � (replacement character) → indicates encoding error

✅ "Chuyển đến nội dung chính" (correct)
✅ "Đặt Lịch Ngay" (correct)
✅ "Liên Hệ Tư Vấn" (correct)
```

**Verification Steps After Batch Operations:**

1. **grep_search** for corruption patterns: `�|Ä|á»|Ã|Äáº`
2. **Read random sample** of modified files to verify Vietnamese text intact
3. **Test in browser** to ensure text displays correctly
4. **Never blindly trust** batch script output - always verify!

**Emergency Recovery:**

If Unicode corruption detected:
1. ❌ DO NOT try to fix with another PowerShell script (will make worse)
2. ✅ Restore from Git: `git checkout -- <corrupted-files>`
3. ✅ Re-run script with `-Encoding UTF8` parameters
4. ✅ Or manually fix using VS Code (UTF-8 editor)

## Quick Reference

**Primary Colors:**

- `#0ABAB5` (Tiffany Blue) - USE FOR: text, icons, borders | NEVER FOR: large backgrounds
- `#FFFAFB` (Body) - Main background
- `#2B2C28` (Ink) - Text color
- `#BF9850` (Gold) - Premium accents

**Fonts:**

- `font-playfair` - Headings only
- `font-montserrat` - UI, buttons, labels, BOLD TEXT
- `font-futura` - Body text (weight ≤500 only)

**When suggesting code:**

1. Check contrast ratios first
2. Use Montserrat for bold/semibold, NOT Futura
3. Prioritize white space
4. Keep it minimal and clean

See `.cursorrules` for complete guidelines.

---

## ##🤖 AI AGENT DOCUMENTATION GUIDE

### **Purpose:** Guide AI agents (GitHub Copilot, Cursor, etc.) to use correct documentation folders

**Last Updated:** November 17, 2025
**Authority:** This file defines the ONLY correct way to organize project documentation

### 🎯 QUICK DECISION TREE

```
Is it about WHAT we're building and WHY?
├─ YES → Use `/Project_Plan`
└─ NO → Is it about HOW we built it or bugs we fixed?
   ├─ YES → Use `/docs`
   └─ NO → Ask user for clarification
```


### Read reference this file when creating or updating project documentation: .github\AI-AGENT-DOCUMENTATION-GUIDE.md

---

## 🔷 TYPESCRIPT CONVERSION GUIDELINES

### ⚠️ CRITICAL: Workspace Isolation

**When converting JavaScript to TypeScript, ALWAYS work in the separate TypeScript workspace:**

```
❌ NEVER MODIFY: c:\Khach hang\IVY spa\Website\
✅ ALWAYS USE:    c:\Khach hang\IVY spa\Website-TypeScript\
```

**Why:**

- Production website (`Website/`) must remain 100% functional during conversion
- TypeScript workspace is isolated sandbox for gradual migration
- Only copy compiled files to `Website/` after thorough testing

**Workflow:**

1. ✅ Read source: `Website/assets/js/[filename].js`
2. ✅ Convert to TypeScript: `Website-TypeScript/assets/js/src/[folder]/[filename].ts`
3. ✅ Compile: `npm run build` in `Website-TypeScript/`
4. ✅ Test: Verify compiled output in `Website-TypeScript/assets/js/dist/`
5. ✅ Copy to production: `dist/[filename].js` → `Website/assets/js/` (when ready)

---

### 📋 Conversion Checklist (Reference)

**Before converting any file, check:**

- [ ] Read `docs/Root_Docs/TYPESCRIPT-CONVERSION-PLAN.md` (detailed file-by-file guide)
- [ ] Verify file is in conversion list (NOT `/services/*.html` - those are static)
- [ ] Check type definitions exist in `Website-TypeScript/assets/js/types/`
- [ ] Create new file in correct folder (`utils/`, `components/`, or `pages/`)

**During conversion:**

- [ ] Import types from `@/types/global`, `@/types/i18n`, `@/types/components`
- [ ] Add type annotations to ALL function parameters and return values
- [ ] Add null checks for ALL DOM queries (`document.getElementById`, `querySelector`)
- [ ] Use type guards instead of `as any` (e.g., `instanceof HTMLElement`)
- [ ] Type Window global extensions (add to `types/global.d.ts` if needed)
- [ ] Preserve ALL existing functionality (1:1 feature parity)
- [ ] Follow existing code style (naming conventions, indentation)

**After conversion:**

- [ ] Run `npm run type-check` → Fix all errors
- [ ] Run `npm run lint` → Fix all warnings
- [ ] Test in browser (Chrome DevTools console → verify no errors)
- [ ] Update conversion progress in `TYPESCRIPT-CONVERSION-PLAN.md`

---

### 🎯 Best Practices for TypeScript Conversion

#### 1. Type Safety Over Type Assertions

```typescript
/* ❌ AVOID - Loses type safety */
const modal = document.getElementById('bookingModal') as any;
modal.show(); // No IntelliSense, no error checking

/* ✅ CORRECT - Type guard with null check */
const modal = document.getElementById('bookingModal');
if (modal instanceof HTMLElement) {
    modal.classList.add('active'); // Type-safe!
}

/* ✅ ALTERNATIVE - Custom type guard */
function isHTMLElement(el: Element | null): el is HTMLElement {
    return el !== null && el instanceof HTMLElement;
}

const modal = document.getElementById('bookingModal');
if (isHTMLElement(modal)) {
    modal.classList.add('active'); // Type-safe!
}
```

#### 2. Strict Null Checks

```typescript
/* ❌ WRONG - Assumes element exists */
function updatePrice(serviceId: string) {
    const priceEl = document.getElementById(`price-${serviceId}`);
    priceEl.textContent = '890,000 VNĐ'; // ❌ Potential null error
}

/* ✅ CORRECT - Null check */
function updatePrice(serviceId: string): void {
    const priceEl = document.getElementById(`price-${serviceId}`);
    if (!priceEl) {
        console.warn(`Price element not found for service: ${serviceId}`);
        return;
    }
    priceEl.textContent = '890,000 VNĐ'; // ✅ Safe
}

/* ✅ ALTERNATIVE - Optional chaining (ES2020+) */
function updatePrice(serviceId: string): void {
    const priceEl = document.getElementById(`price-${serviceId}`);
    if (priceEl) {
        priceEl.textContent = '890,000 VNĐ';
    }
}
```

#### 3. Type Window Global Extensions Properly

```typescript
/* ❌ WRONG - Direct assignment without types */
window.openBookingModal = function(locationId) {
    // ...
};

/* ✅ CORRECT - Declare in types/global.d.ts first */
// In types/global.d.ts:
interface Window {
    openBookingModal: (locationId?: string) => void;
    openBookingModalWithService: (serviceIds: string | string[], locationId?: string) => void;
    openBookingModalWithCategory: (categoryId: string, locationId?: string) => void;
}

// In booking-modal.ts:
window.openBookingModal = (locationId?: string): void => {
    // Implementation with type safety
};
```

#### 4. Use Existing Type Definitions

**ALWAYS import types from `@/types/*` instead of redefining:**

```typescript
/* ❌ WRONG - Redefining types */
interface Service {
    id: string;
    name: { vi: string; en: string };
    // ... duplicate 50+ lines from global.d.ts
}

/* ✅ CORRECT - Import from global types */
import type { Service, ServiceCategory, BookingFormData } from '@/types/global';

async function loadServices(): Promise<Service[]> {
    const response = await fetch('/assets/data/services.json');
    const data: { services: Service[] } = await response.json();
    return data.services;
}
```

**Available type files:**

- `@/types/global` - Service, Category, Location, Blog, Review, Booking types
- `@/types/i18n` - Language, TranslationObject, I18nSystem types
- `@/types/components` - Modal, Carousel, Gallery, Accordion types

#### 5. Preserve Original Functionality (1:1 Clone)

**Goal:** TypeScript version MUST behave identically to JavaScript version

```typescript
/* BEFORE (JavaScript) */
function filterServices(category) {
    const services = window.allServices || [];
    return category 
        ? services.filter(s => s.category === category)
        : services;
}

/* AFTER (TypeScript) - Same logic, added types */
import type { Service } from '@/types/global';

function filterServices(category?: string): Service[] {
    const services: Service[] = window.allServices || [];
    return category 
        ? services.filter(s => s.category === category)
        : services;
}
```

**Testing checklist:**

- [ ] Same input → Same output
- [ ] Same DOM changes
- [ ] Same event listeners attached
- [ ] Same console logs/warnings
- [ ] Same error handling behavior

#### 6. Performance Considerations

**TypeScript compilation should NOT degrade performance:**

```typescript
/* ❌ AVOID - Excessive type checks at runtime */
function processService(service: Service): void {
    if (typeof service.id !== 'string') throw new Error('Invalid ID');
    if (typeof service.name !== 'object') throw new Error('Invalid name');
    // ... 20 more runtime checks (slow!)
}

/* ✅ CORRECT - Type checks at compile time only */
import type { Service } from '@/types/global';

function processService(service: Service): void {
    // TypeScript ensures service is correct shape at compile time
    // No runtime overhead
    console.log(service.name.vi);
}

/* ✅ CORRECT - Runtime validation only for external data */
async function loadServicesFromAPI(): Promise<Service[]> {
    const response = await fetch('/api/services');
    const data = await response.json();
  
    // ✅ Validate external data at runtime
    if (!Array.isArray(data.services)) {
        throw new Error('Invalid API response');
    }
  
    return data.services as Service[]; // Type assertion after validation
}
```

#### 7. Code Quality Standards

**Follow existing patterns in converted files:**

```typescript
/* ✅ Naming conventions */
// Functions: camelCase
function loadServiceData(): Promise<Service[]> { }

// Classes: PascalCase
class BookingModal { }

// Constants: UPPER_SNAKE_CASE
const MAX_SERVICES_PER_PAGE = 20;

// Types/Interfaces: PascalCase
interface BookingFormData { }
type Language = 'vi' | 'en';

/* ✅ File organization */
// 1. Imports
import type { Service } from '@/types/global';
import { loadTranslations } from '@/utils/i18n';

// 2. Constants
const API_URL = '/assets/data/services.json';

// 3. Types (if not in global)
interface LocalState {
    currentPage: number;
    filters: FilterOptions;
}

// 4. Functions
function init(): void { }
function filterServices(): void { }

// 5. Exports
export { init, filterServices };

// 6. Auto-init (if needed)
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
```

#### 8. Security Best Practices

**Prevent XSS and injection attacks:**

```typescript
/* ❌ DANGEROUS - Direct HTML injection */
function renderServiceCard(service: Service): void {
    const container = document.getElementById('services-grid');
    container.innerHTML += `
        <div class="service-card">
            <h3>${service.name.vi}</h3>
        </div>
    `; // ❌ XSS vulnerability if service.name contains <script>
}

/* ✅ SAFE - Use DOM methods or sanitize */
function renderServiceCard(service: Service): void {
    const container = document.getElementById('services-grid');
    if (!container) return;
  
    const card = document.createElement('div');
    card.className = 'service-card';
  
    const title = document.createElement('h3');
    title.textContent = service.name.vi; // ✅ Auto-escaped
  
    card.appendChild(title);
    container.appendChild(card);
}

/* ✅ ALTERNATIVE - Sanitize before injection */
import DOMPurify from 'dompurify'; // If using rich HTML

function renderServiceDescription(service: Service): void {
    const container = document.getElementById('description');
    if (!container) return;
  
    // Sanitize rich HTML content
    const cleanHTML = DOMPurify.sanitize(service.description.vi);
    container.innerHTML = cleanHTML; // ✅ Safe
}
```

#### 9. Error Handling

**Add comprehensive error handling with types:**

```typescript
/* ❌ WRONG - Silent failures */
async function loadServices() {
    const response = await fetch('/assets/data/services.json');
    const data = await response.json();
    return data.services;
} // ❌ Network error → uncaught exception

/* ✅ CORRECT - Explicit error handling */
import type { Service } from '@/types/global';

async function loadServices(): Promise<Service[]> {
    try {
        const response = await fetch('/assets/data/services.json');
      
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
      
        const data = await response.json();
      
        if (!data.services || !Array.isArray(data.services)) {
            throw new Error('Invalid services data format');
        }
      
        return data.services as Service[];
      
    } catch (error) {
        console.error('Failed to load services:', error);
      
        // Return empty array as fallback
        return [];
    }
}
```

#### 10. Documentation Standards

**Add JSDoc comments for complex functions:**

```typescript
/**
 * Filters services by category and search query
 * 
 * @param services - Array of all services
 * @param category - Category ID to filter by (optional)
 * @param searchQuery - Search query string (optional)
 * @returns Filtered array of services
 * 
 * @example
 * ```typescript
 * const filtered = filterServices(allServices, 'skincare', 'facial');
 * // Returns only skincare services containing "facial" in name/description
 * ```
 */
function filterServices(
    services: Service[], 
    category?: string, 
    searchQuery?: string
): Service[] {
    let filtered = services;
  
    if (category) {
        filtered = filtered.filter(s => s.category === category);
    }
  
    if (searchQuery) {
        const query = searchQuery.toLowerCase();
        filtered = filtered.filter(s => 
            s.name.vi.toLowerCase().includes(query) ||
            s.name.en.toLowerCase().includes(query)
        );
    }
  
    return filtered;
}
```

---

### 📁 Files to SKIP (Not Converting)

**DO NOT convert these files:**

1. **Individual service pages:** `Website/services/*.html` (50+ static HTML files)

   - **Reason:** Using dynamic `service-detail.html?id=service-id` instead
   - **No JS conversion needed:** These are HTML templates only
2. **Backup files:** `Website/assets/js/*.backup.js`, `Website/assets/js/old/*`

   - **Reason:** Legacy code, not in use
3. **Third-party libraries:** `Website/assets/js/lib/*`

   - **Reason:** External dependencies, already typed via `@types` packages

---

### 🚀 Quick Start Template (Copy-Paste for New Conversions)

**When starting a new file conversion, use this template:**

```typescript
/**
 * [FILE PURPOSE]
 * 
 * Original file: Website/assets/js/[filename].js
 * Converted to TypeScript: [DATE]
 * 
 * @module [module-name]
 */

// Type imports
import type { 
    // List types from @/types/global, @/types/i18n, @/types/components
} from '@/types/global';

// Utility imports (if needed)
// import { t } from '@/utils/i18n';

// Constants
const CONFIG = {
    // Configuration options
};

// Types (local to this file)
interface LocalState {
    // Local state types
}

// Main functions
function init(): void {
    // Initialization logic
}

// Exports
export { 
    init,
    // Other exported functions
};

// Auto-initialize (if needed)
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
```

---

### 📞 Getting Help

**If stuck during conversion:**

1. ✅ Check `docs/Root_Docs/TYPESCRIPT-CONVERSION-PLAN.md` (detailed examples)
2. ✅ Review existing converted files in `Website-TypeScript/assets/js/src/`
3. ✅ Search type definitions in `Website-TypeScript/assets/js/types/*.d.ts`
4. ✅ Run `npm run type-check` to see specific error messages
5. ✅ Ask AI agent with context: "Converting [filename].js to TypeScript, getting error: [error message]"

**Common TypeScript errors & solutions:**

- `Cannot find module '@/types/global'` → Check `tsconfig.json` paths
- `Type 'null' is not assignable to type 'HTMLElement'` → Add null check
- `Property 'X' does not exist on type 'Window'` → Add to `types/global.d.ts`
- `Argument of type 'string' is not assignable to parameter of type 'Language'` → Use type assertion or type guard

---

**Remember:** TypeScript conversion is about **adding type safety WITHOUT changing functionality**. The compiled JavaScript should be functionally identical to the original.

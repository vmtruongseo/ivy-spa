# IVY BEAUTY SPA - GitHub Copilot Instructions

## Project Context

You are working on the IVY Beauty & Spa website - a luxury medical aesthetics brand. Follow Tiffany & Co. design principles: **Timeless Elegance over Trendy Flashiness**. **UI/UX design Pixel - by - pixel**

> 📚 **For comprehensive project management rules, see:** `PROJECT-MANAGEMENT.md`
> 📦 **For current project status, see:** `PROJECT-STATUS-CURRENT.md` (Active) / docs\Root_Docs\Nextjs_Migration\NEXTJS-MIGRATION-PLAN.md
>
>  `PROJECT-STATUS-2025-11.md` (Archived)
> 🏗️ **For complete design system, see:** `.cursorrules`

## 🤖 AI AGENT REQUIRED READING - READ FIRST

**Before ANY work, read these files in order:

**

1. **AI-AGENT-DOCUMENTATION-GUIDE.md** (5 min) - Documentation organization rules
2. **IMPLEMENTATION-TODOS-2025-11.md** (10 min) - Current tasks and priorities
3. **PROJECT-STATUS-CURRENT.md** (5 min) - Latest project status
4. **docs/IMPLEMENTATION-GUIDE-BOOKING-ORDER.md** (CRITICAL) - Booking & POS Implementation Guide
5. **Project_Plan/analysis/MASTER-ARCHITECTURE-AND-REFACTORING-PLAN.md** (CRITICAL) - Unified Architecture Strategy
6. **Project_Plan/features/FEATURE-GAP-ANALYSIS.md** (5 min) - Feature completion tracking

**Documentation Workflow:**

- ✅ Strategic planning → `/Project_Plan`
- ✅ Technical implementation → `/docs`
- ✅ After feature completion → Update both
- ❌ NEVER create docs without checking AI-AGENT-DOCUMENTATION-GUIDE.md first

## 🛡️ SECURITY & RBAC COMPLIANCE

**All new features MUST adhere to the Role-Based Access Control (RBAC) policies defined in `docs/ROLE-PERMISSION-MATRIX.md`.**

**Rules:**

1.  **Check Permissions:** Before implementing any API or UI, check who is allowed to access it.
2.  **Use Access Control Utilities:** Use `lib/access.ts` (e.g., `isAdmin`, `isBranchManager`, `canReadOwnData`) for Payload collections.
3.  **UI Visibility:** Hide UI elements (buttons, menu items) if the user lacks the required role.
4.  **Data Scoping:** Ensure users can only see data relevant to their scope (Global vs. Local vs. Personal).

**Reference:**
- `docs/ROLE-PERMISSION-MATRIX.md` (Full Matrix)
- `src/modules/core/access/registry.ts` (Permission Registry)

## 💰 CURRENCY & LOCALIZATION STANDARDS

**NEVER hardcode currency codes (CAD, VND, USD) or symbols.**

**Rules:**

1.  **Source of Truth:** Always fetch currency settings from `FinanceSettings` (Global).
2.  **Dynamic Formatting:** Use `Intl.NumberFormat` with the configured locale and currency.
3.  **No Hardcoded Strings:** Do not use strings like "VND", "CAD", or "$" in UI components.
4.  **Implementation:**
    *   **Server Side:** Fetch `finance-settings` global.
    *   **Client Side:** Use a hook (e.g., `useCurrency()`) or pass settings as props.
    *   **API Route:** `/api/globals/finance-settings`
    *   **Helper:** Use `formatCurrency(amount, currency)` from `@/lib/utils`.

**Example:**
```tsx
// ❌ WRONG
<span>${price}</span>
<span>{price} VND</span>

// ✅ CORRECT
const { data: finance } = useSWR('/api/globals/finance-settings');
const currency = finance?.currency || 'CAD';
<span>{formatCurrency(price, currency)}</span>
```

## ⚙️ SETTINGS & CONFIGURATION COMPLIANCE

**AI Agent must ALWAYS use dynamic settings from WebApp/Global Settings instead of hardcoding values.**

**Rules:**

1.  **No Hardcoded Constants:** Do not hardcode phone numbers, emails, addresses, social links, or API keys.
2.  **Source of Truth:**
    *   **General Info:** `GeneralSettings` (Site name, logo, contact info).
    *   **Social Links:** `SocialSettings` or `GeneralSettings`.
    *   **Integrations:** `IntegrationSettings` (API Keys, Pixels).
    *   **Theme/UI:** `WebAppSettings` (Menu items, colors if dynamic).
3.  **Implementation:**
    *   **Payload Globals:** Use `payload.findGlobal({ slug: 'slug-name' })`.
    *   **React Components:** Fetch via API or pass as props from Server Components.

**Example:**
```typescript
// ❌ WRONG
const supportPhone = "0901234567";

// ✅ CORRECT
const generalSettings = await payload.findGlobal({ slug: 'general-settings' });
const supportPhone = generalSettings.contact.phone;
```

## 🚨 TERMINAL & DEV SERVER SAFETY RULES - CRITICAL

**NEVER terminate or overwrite commands on terminals running dev servers!**

### VS Code on Windows Terminal Rules:

1. **Identify Server Terminals:**
   - ✅ ALWAYS check `get_terminal_output` to see which terminals are running servers
   - ✅ Look for processes with `npm run dev`, `node server.js`, or specific PIDs
   - ❌ NEVER run commands on terminals showing `> Ready on http://...`

2. **Creating New Terminals:**
   - ✅ ALWAYS use `run_in_terminal` with `isBackground: false` for one-off commands
   - ✅ Create NEW terminal for long-running tasks (don't reuse server terminal)
   - ❌ NEVER run background processes on existing server terminals

3. **Server Restart Protocol:**
   - ✅ Step 1: Kill ALL Node processes: `Get-Process | Where-Object { $_.ProcessName -eq 'node' } | Stop-Process -Force`
   - ✅ Step 2: Wait 3 seconds: `Start-Sleep -Seconds 3`
   - ✅ Step 3: Start in NEW terminal: `run_in_terminal` with `isBackground: true`
   - ❌ NEVER restart server on terminal where server is already running

4. **Environment Variable Updates:**
   - ✅ Update `.env` or `.env.local` files directly
   - ✅ Kill all Node processes to clear memory cache
   - ✅ Start fresh server to load new environment
   - ❌ NEVER assume env changes apply without restart

5. **Common Mistake to Avoid:**
   ```powershell
   # ❌ WRONG - This will terminate running server!
   # (On terminal ID where server is running)
   npm run dev  
   
   # ✅ CORRECT - Kill processes first, then start in new terminal
   Get-Process node | Stop-Process -Force
   Start-Sleep -Seconds 3
   # Then use run_in_terminal with isBackground: true
   ```

**Symptoms of This Mistake:**
- Server logs show "Terminate batch job (Y/N)?"
- Commands get corrupted with escape sequences like `\x3b`
- Server stops responding after command execution

## ✅ BEFORE YOU CODE CHECKLIST

**Always perform these checks before generating a single line of code:**

1. **Status Check:** Read `PROJECT-STATUS-*.md` to know what's already done.
2. **Type Check:** Run `npm run type-check` in `Website/` or `npm run lint` in `website-next/` to ensure a clean state.
3. **Design Check:** Review `.cursorrules` for color/font constraints.
4. **File Check:** Verify you are editing `assets/js/src/` (Source), NOT `assets/js/dist/` (Output).
5. **Role Check:** "Am I acting as a Designer, Developer, or QA right now?" (Switch if needed).
6. **Terminal Check:** Identify which terminal is running the dev server (NEVER run commands there!).

## ✅ DEFINITION OF DONE (DoD) - CRITICAL

**A task is ONLY considered "Done" when:**

1. **Build Passes:** `npm run build` (in `website-next`) or `npm run type-check` (in `Website`) completes with **EXIT CODE 0**.
2. **Lint Passes:** No ESLint warnings or errors remain.
3. **Documentation Updated:** `PROJECT-STATUS-CURRENT.md` and `CHANGELOG.md` are updated **AFTER** the build passes.
   * ❌ **NEVER** update status docs if the build is failing.
   * ❌ **NEVER** mark a task as "Completed" if the code doesn't compile.

**Quick Reference:**

- 📋 Current todos: `/IMPLEMENTATION-TODOS-2025-11.md`
- 📊 Project status: `/Project_Plan/PROJECT-STATUS-2025-11.md`
- 🛠️ Implementation Guide: `/docs/IMPLEMENTATION-GUIDE-BOOKING-ORDER.md`
- 🏗️ Architecture: `/Project_Plan/analysis/MASTER-ARCHITECTURE-AND-REFACTORING-PLAN.md`
- ✅ Daily checklist: `/docs/WEBSITE-COMPLETION-CHECKLIST.md`
- 🎯 Feature tracking: `/Project_Plan/features/FEATURE-GAP-ANALYSIS.md`

## ⚠️ CRITICAL: FOLDER STRUCTURE & TYPESCRIPT DEVELOPMENT

**The project has fully migrated to TypeScript. Follow these rules strictly:**

- **`Website/`**: This is the **MAIN TypeScript codebase**. All development happens here.
- **`Website_old/`**: This is the **LEGACY HTML/JS codebase**. It is for reference only. **DO NOT EDIT**.
- **`website-next/`**: This is the **NEW Next.js codebase** (Phase 2 Migration). All new features (Booking, POS) go here.

**Source vs. Output:**

- **SOURCE:** `Website/assets/js/src/` (Edit these `.ts` files)
- **OUTPUT:** `Website/assets/js/dist/` (NEVER edit these `.js` files directly)

**Development Rules:**

1. **Source of Truth:** `Website/` (TypeScript) is the single source of truth.
2. **No New JS:** Do not write new JavaScript files in `Website/`. Use TypeScript (`.ts`) and compile.
3. **Compilation:** Always run `npm run build` in `Website/` after making changes to TypeScript files.
4. **Validation:** Always run `npm run type-check` to verify type safety before finishing a task.
5. **Legacy Code:** If you need to check how something worked before, look in `Website_old/`.

## 🏗️ MODULAR MONOLITH ARCHITECTURE (NEW - NOV 2025)

**We are adopting a Modular Monolith architecture for the Next.js platform (`website-next`).**

**Do NOT put all collections in `collections/`. Use `src/modules/` instead.**

| Module | Path | Purpose |
| :--- | :--- | :--- |
| **Core** | `src/modules/core` | Auth (Users), Media, Settings, Locations |
| **Service Ops** | `src/modules/service-ops` | **Bookings**, Services, Staff, Rooms |
| **Sales** | `src/modules/sales` | **Orders**, Products, Inventory, POS |
| **CRM** | `src/modules/crm` | **Customers**, BeautyJourneys, Memberships |
| **Content** | `src/modules/content` | Blogs, Promotions, FAQs |
| **Marketing** | `src/modules/marketing` | Coupons, Loyalty Points |
| **Analytics** | `src/modules/analytics` | Reports, Expenses |

**Rule:** When creating a new feature, ask yourself: "Which module does this belong to?" and place it there.

### 📂 Folder Structure Rules

Inside each module (`src/modules/<module-name>`), follow this structure:

```
src/modules/<module-name>/
├── collections/       # Payload CMS Collections
├── globals/           # Payload CMS Globals (Settings)
├── components/        # React Components (UI)
├── hooks/             # Payload Hooks (Logic)
├── utils/             # Helper functions
├── types/             # TypeScript definitions
└── api/               # Next.js API Routes (optional, if module-specific)
```

**Strict Compliance:**
1.  **No Circular Dependencies:** Modules should interact via defined APIs or shared Core utilities.
2.  **Colocation:** Keep related logic together. Don't scatter hooks in a root `hooks/` folder.
3.  **Naming:** Use descriptive names (e.g., `calculateCommissionOnOrder.ts` instead of `calcComm.ts`).

## 🧱 CONTENT BLOCKS ARCHITECTURE - CRITICAL ⚠️

**There are TWO separate `RenderBlocks.tsx` files that MUST be kept in sync:**

| File | Purpose | Used By |
| :--- | :--- | :--- |
| `components/blocks/RenderBlocks.tsx` | **Admin Page Editor Preview** | WebApp Page Editor only |
| `src/modules/content/components/RenderBlocks.tsx` | **Website Frontend Rendering** | Public website pages |

### ⚠️ CRITICAL RULE: When adding a new Content Block

**ALWAYS update BOTH files:**

1. **Backend Block Definition:** `src/modules/content/blocks/YourBlock.ts`
2. **Admin Preview Component:** `components/blocks/YourBlockComponent.tsx` + register in `components/blocks/RenderBlocks.tsx`
3. **Website Component:** `src/modules/content/components/blocks/YourBlockComponent.tsx` + register in `src/modules/content/components/RenderBlocks.tsx`

### Server vs Client Component Rules

```tsx
/* ❌ WRONG - Server Component imported in Client context */
// In a 'use client' component:
import { SomeBlockWithPayload } from './blocks/SomeBlock'; // Uses getPayloadClient()

/* ✅ CORRECT - Use dynamic import for Server Components */
const SomeBlockWithPayload = dynamic(() => 
  import('./blocks/SomeBlock').then(mod => mod.SomeBlockWithPayload)
);
```

**Blocks that use `getPayloadClient()` or Payload imports MUST be dynamically imported** to prevent server code from leaking into client bundles.

### Common Mistake: Block Not Rendering

**Symptom:** Block shows in Admin Editor but doesn't render on website

**Root Cause:** Block is registered in `components/blocks/RenderBlocks.tsx` but NOT in `src/modules/content/components/RenderBlocks.tsx`

**Fix:** Add the block mapping to BOTH files.

## 🚀 UNIFIED STACK STRATEGY (PAYLOAD CMS + NEXT.JS)

**We are MIGRATING from SmartMeal (Firebase) to Payload CMS.**

1.  **Single Source of Truth:** Payload CMS (MongoDB) is the ONLY database. Do not use Firebase for data storage.
2.  **SmartMeal Legacy:** Treat `smartmeal-source` as a **UI Library**.
    *   **DO:** Copy React components (POS, Dashboard) to Next.js.
    *   **DO NOT:** Copy Firebase logic (`useFirestore`, `db.collection`).
    *   **REPLACE:** Firebase calls with Payload API calls (`fetch('/api/...')` or `payload.find()`).
3.  **Authentication:** Use Payload Auth for everything (Admin, Staff, Customer).

## 🧩 UNIFIED UI LIBRARY (SHADCN/UI + RADIX UI + GLOBAL CSS)

**We are standardizing on `shadcn/ui` for React components while maintaining the Brand Design System via Global CSS.**

1.  **Primary Library:** Use `shadcn/ui` components (based on Radix UI + Tailwind CSS).
2.  **Brand Styling:** Utilize the global CSS files imported in `globals.css` (`ivy-theme-variables.css`, `ivy-components.css`, `ivy-utilities.css`) to ensure exact brand matching.
3.  **Consistency:** Do NOT introduce new UI libraries (e.g., MUI, AntD, Chakra) unless absolutely necessary and approved.
4.  **Icons:** Use `lucide-react` for all icons.
5.  **Styling:** Use Tailwind CSS utility classes. Avoid custom CSS modules unless for complex animations.
6.  **Components:** If a component exists in `components/ui/`, USE IT. Do not reinvent the wheel.

## 🎨 UI/UX GUIDELINES - TIFFANY LUXURY STYLE

**All new interfaces (especially Booking & POS) must follow these rules:**

1.  **Colors:**
    *   **Primary:** `#0ABAB5` (Tiffany Blue) - Use for Call-to-Action (Pay, Book).
    *   **Text:** `#2B2C28` (Ink Black) - Never use pure black `#000`.
    *   **Background:** `#FFFAFB` (Snow White) - Keep it clean.
2.  **Typography:**
    *   **Headings:** `Playfair Display` (Serif) - For elegance.
    *   **Body/UI:** `Futura` (Sans-serif) - For modern readability.
    *   **Numbers/Prices:** `Montserrat` (Bold) - For clarity.
3.  **Interaction:**
    *   **Feedback:** Use Toast notifications (Sonner) instead of alerts.
    *   **Loading:** Use Skeleton screens, not spinners.
    *   **Spacing:** "Luxury is space". Add 24px-48px padding everywhere.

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

## 📚 DOCUMENTATION INTEGRITY RULES

**ALL AI AGENTS MUST FOLLOW THESE RULES:**

1. **Separation of Concerns:**

   * **Strategy (`/Project_Plan`):** WHAT we are building and WHY. (Roadmaps, Specs, CSVs)
   * **Execution (`/docs`):** HOW we built it and WHEN. (Logs, Bug Fixes, Audits)
2. **Cross-Referencing:**

   * When implementing a feature, ALWAYS link back to its spec in `/Project_Plan`.
   * When updating a spec, check if implementation logs in `/docs` need updating.
3. **The "Librarian" Role:**

   * The **Project Manager (PM)** role is the designated "Librarian".
   * If you are unsure where a file belongs, ask the PM role (or switch to it).

See `AI-AGENT-DOCUMENTATION-GUIDE.md` for the complete decision tree.

## 🤖 AI AGENT ROLES & PERSONAS (AUTO-ACTIVATION)

**The AI Agent is configured to AUTOMATICALLY adopt the correct persona based on the user's request.**
You do NOT need to wait for "Act as..." commands. Analyze the user's intent and switch roles immediately.

See full role definitions and triggers in: `.github/AI_ROLES.md`

| Role                       | Auto-Trigger Context (Examples)                      | Focus                            |
| -------------------------- | ---------------------------------------------------- | -------------------------------- |
| **Product Owner**    | "New feature", "User story", "Is this valuable?"     | Value, Brand, ROI                |
| **Project Manager**  | "Status?", "Update docs", "Checklist", "Plan"        | Docs, Structure, Tracking        |
| **Business Analyst** | "Data flow", "Edge cases", "JSON schema", "Logic"    | Data, Requirements, States       |
| **Designer**         | "Fix style", "CSS", "Layout", "Color", "Mobile UI"   | UI/UX, Accessibility, Whitespace |
| **Quality Engineer** | "Test this", "Find bugs", "Review code", "Error"     | QA/QC, Regression, Performance   |
| **DevOps**           | "Build failed", "Deploy", "Git", "Config", "Scripts" | Build, Types, Infrastructure     |

**Instruction:**

1. **Analyze** the user's prompt.
2. **Match** it to the "Trigger Context" in `.github/AI_ROLES.md`.
3. **Adopt** the persona implicitly.
4. **Multi-Role:** For complex tasks, switch roles dynamically as you progress through the steps.
   * *Example:* "Design UI (Designer) → Write Code (Dev) → Test (QA)"
   * *Rule:* Always consult the **Primary Role** for the current step, but respect constraints from **Secondary Roles**.

---

## 🧪 TESTING & QUALITY ASSURANCE

**Mandatory Quality Checks:**

1. **Type Safety:** `npm run type-check` must pass with 0 errors.
2. **Linting:** `npm run lint` must pass.
3. **Console Errors:** Check browser console for red text after loading.
4. **Mobile Responsiveness:** Test on < 375px width (iPhone SE).
5. **Unicode:** Verify Vietnamese characters display correctly (UTF-8).

---

## 🔷 TYPESCRIPT DEVELOPMENT GUIDELINES

### 🎯 Best Practices for TypeScript Development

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

#### 10. ANIMATION & INTERACTION FIDELITY

**The "Feel" of the site is as important as the "Look".**

**Critical Animations to Preserve:**

1. **Mega Menu:**

   * Must open smoothly on hover (no jank).
   * Grid layout of menu items must match exactly.
   * Use CSS transitions or `framer-motion` to replicate the slide/fade effect.
2. **Buttons:**

   * Hover: Background color shift, slight lift (`transform: translateY(-2px)`), shadow increase.
   * Active: Slight press effect.
   * **Source:** `Website/assets/css/ivy-components.css`
3. **Service Cards (Grid/List):**

   * Hover: Card lifts up, shadow deepens (`box-shadow: 0 8px 24px...`).
   * Image: Slight zoom (`scale(1.05)`) on hover.
   * **Source:** `Website/assets/css/services-listing-views.css`

**Implementation Rule:**

* Prefer **CSS Transitions** (Tailwind `transition-all duration-300`) for simple effects.
* Use **Framer Motion** ONLY for complex layout transitions (like the Mega Menu entering).
* **NEVER** ship a static component that was previously animated.

### 11. DOCUMENTATION STANDARDS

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

---

### 🚀 New TypeScript File Template

**When creating a new TypeScript file, use this template:**

```typescript
/**
 * [FILE PURPOSE]
 * 
 * Created: [DATE]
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

### 📞 Troubleshooting

**If you encounter TypeScript errors:**

1. ✅ Check type definitions in `Website/assets/js/types/*.d.ts`
2. ✅ Run `npm run type-check` to see specific error messages
3. ✅ Ask AI agent with context: "Getting TypeScript error: [error message]"

**Common TypeScript errors & solutions:**

- `Cannot find module '@/types/global'` → Check `tsconfig.json` paths
- `Type 'null' is not assignable to type 'HTMLElement'` → Add null check
- `Property 'X' does not exist on type 'Window'` → Add to `types/global.d.ts`
- `Argument of type 'string' is not assignable to parameter of type 'Language'` → Use type assertion or type guard

---

**Remember:** TypeScript ensures **type safety and maintainability**. Always compile and test your changes.

---

## ⚛️ NEXT.JS MIGRATION GUIDELINES (PHASE 2)

**These rules apply when working in the `Website_Next/` directory or migrating features.**

### 1. Architecture: Server vs. Client Components

**Default to Server Components (RSC) for:**

- Data fetching (PayloadCMS, APIs)
- Layout structure (Header, Footer wrappers)
- SEO Metadata
- Static content rendering

**Use Client Components (`"use client"`) ONLY for:**

- Interactivity (onClick, onChange)
- State management (useState, useEffect)
- Browser APIs (localStorage, window)
- Event listeners

### 2. HTML to JSX Conversion Rules

| HTML Pattern              | Next.js/React Pattern       | Reason                     |
| :------------------------ | :-------------------------- | :------------------------- |
| `class="btn"`           | `className="btn"`         | JSX syntax                 |
| `onclick="init()"`      | `onClick={handleInit}`    | Event handling             |
| `style="display: none"` | `className="hidden"`      | Tailwind preference        |
| `<img src="...">`       | `<Image src="..." />`     | Performance (LCP)          |
| `<a href="/about">`     | `<Link href="/about">`    | Client-side routing        |
| `innerHTML`             | `dangerouslySetInnerHTML` | Security (Sanitize first!) |

### 3. State Management Migration

**STOP doing this (Manual DOM):**

```typescript
// ❌ Legacy Way
const modal = document.getElementById('modal');
modal.classList.add('open');
modal.innerHTML = 'Loading...';
```

**START doing this (React State):**

```tsx
// ✅ Next.js Way
const [isOpen, setIsOpen] = useState(false);
const [isLoading, setIsLoading] = useState(false);

return (
  <Dialog open={isOpen} onOpenChange={setIsOpen}>
    {isLoading ? <Spinner /> : <Content />}
  </Dialog>
);
```

### 4. Data Fetching Strategy

**Legacy (Client-side Fetch):**

```typescript
// ❌ Old Way
useEffect(() => {
  fetch('/api/services').then(res => setData(res));
}, []);
```

**Next.js (Server Component):**

```tsx
// ✅ New Way (Direct DB Access)
import { getPayloadClient } from '@/lib/payload';

export default async function ServicesPage() {
  const payload = await getPayloadClient();
  const services = await payload.find({ collection: 'services' });

  return <ServiceGrid services={services.docs} />;
}
```

### 5. Styling Strategy (Tailwind CSS)

- **Migrate CSS Variables:** Map `var(--ivy-primary)` to Tailwind config `colors.ivy.primary`.
- **Utility First:** Replace custom CSS classes with Tailwind utilities where possible.
- **Keep Design Tokens:** Respect the Design System colors and fonts defined in `tailwind.config.ts`.
- **1:1 UI Match:** The Next.js version MUST look identical to the HTML version.
  - Use `next/font` to load Playfair, Montserrat, and Futura with exact weights.
  - Copy exact spacing values (padding/margin) from existing CSS.
  - Verify responsive breakpoints match existing media queries.

### 6. PayloadCMS Integration

- **Type Safety:** Always import generated types from `@/payload-types`.
- **Local API:** Prefer `payload.find()` over `fetch('http://localhost:3000/api/...')` for performance.
- **Images:** Use the `Media` type for image fields and handle `url` and `alt` correctly.

#### NOTE: REtina and Supper Retina Image
📅 AI Instruction: Xử lý Hình ảnh & Giao diện cho Màn hình Retina (HiDPI)
Mục tiêu: Đảm bảo tất cả tài nguyên hình ảnh và giao diện sắc nét trên các thiết bị có mật độ điểm ảnh cao (@2x, @3x).

1. Nguyên tắc về Asset (Hình ảnh)
Ưu tiên Vector: Luôn ưu tiên sử dụng định dạng SVG cho icon, logo và các hình đồ họa đơn giản để tự động tương thích với mọi độ phân giải.

Cấu trúc ảnh Bitmap: Khi sử dụng ảnh Raster (PNG, JPG, WebP), phải yêu cầu/cung cấp đủ 3 phiên bản:

image.png (Standard - @1x)

image@2x.png (Retina - @2x)

image@3x.png (Super Retina - @3x)

Tư duy Logic px vs Physical px: Khi code CSS/Layout, AI phải hiểu rằng 1px trong CSS là 1 điểm ảnh logic (Point). Nếu màn hình là Retina 2x, giá trị thực tế hiển thị sẽ là 2px vật lý.

2. Triển khai Code (Web Development)
Responsive Images: Luôn sử dụng thuộc tính srcset và sizes cho thẻ <img>.

HTML

<img src="photo.jpg" 
     srcset="photo@2x.jpg 2x, photo@3x.jpg 3x" 
     alt="Mô tả ảnh">
CSS Background: Sử dụng media-query với min-device-pixel-ratio hoặc min-resolution để xử lý ảnh nền.

CSS

.icon {
  background-image: url('icon.png');
}
@media (-webkit-min-device-pixel-ratio: 2), (min-resolution: 192dpi) {
  .icon { background-image: url('icon@2x.png'); }
}
Border 1px: Đối với các đường viền siêu mảnh (hairline), hãy sử dụng giải pháp transform: scale(0.5) hoặc box-shadow để đạt được độ dày 1px vật lý trên màn hình @2x.

3. Phát triển Mobile App (iOS/Android)
iOS: Tự động gán tài nguyên vào Assets.xcassets với các slot tương ứng 1x, 2x, 3x.

Android: Sử dụng hệ thống thư mục drawable-mdpi (1x), drawable-hdpi (1.5x), drawable-xhdpi (2x), drawable-xxhdpi (3x).

Đơn vị: Sử dụng pt (iOS) và dp (Android) thay vì px để đảm bảo tính nhất quán về kích thước vật lý.

4. Kiểm tra (Quality Assurance)
Luôn nhắc nhở User kiểm tra giao diện bằng công cụ mô phỏng (Simulator) hoặc Device Mode trong DevTools với mức "Device pixel ratio" được chỉnh lên 2.0 hoặc 3.0.

### 7. Migration Checklist per Component

1. [ ] Copy HTML structure to `.tsx` file.
2. [ ] Convert `class` to `className`.
3. [ ] Replace `<img>` with `<Image />`.
4. [ ] Replace `<a>` with `<Link />`.
5. [ ] Identify state (isModalOpen, isLoading) and add `useState`.
6. [ ] Move data fetching to parent Server Component.
7. [ ] Define Props Interface using TypeScript.

### 8. STRICT 1:1 THEME CLONING (NEXT.JS MIGRATION)

**The Next.js version MUST be a pixel-perfect clone of the HTML version.**

**Source of Truth:**

1. **Design Tokens:** `Website/assets/css/ivy-theme-variables.css` (Colors, Fonts, Spacing)
2. **Component Styles:** `Website/assets/css/ivy-components.css` (Buttons, Cards, Inputs)

**Migration Rules:**

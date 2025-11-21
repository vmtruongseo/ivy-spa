# TYPESCRIPT SETUP - QUICK START GUIDE

## ✅ Setup Complete!

The TypeScript workspace has been created at:
```
c:\Khach hang\IVY spa\Website-TypeScript\
```

## 📦 Next Steps

### 1. Install Dependencies

```powershell
cd "c:\Khach hang\IVY spa\Website-TypeScript"
npm install
```

**This will install:**
- TypeScript 5.3.2
- ESBuild (fast bundler)
- ESLint + TypeScript plugins
- Type definitions (@types/node, @types/web)

**Installation time:** ~2-3 minutes

---

### 2. Verify Setup

```powershell
# Check TypeScript version
npx tsc --version
# Should output: Version 5.3.2

# Type check (should pass with 0 errors)
npm run type-check
```

---

### 3. Start Development

```powershell
# Option A: Watch mode (auto-compile on save)
npm run dev

# Option B: Build once
npm run build
```

---

## 🗂️ Directory Structure Created

```
Website-TypeScript/
├── assets/
│   └── js/
│       ├── src/                    ← Write TypeScript here
│       │   ├── utils/              ← i18n, helpers, utilities
│       │   ├── components/         ← booking-modal, carousels, etc.
│       │   └── pages/              ← page-specific logic
│       ├── types/                  ← Type definitions
│       │   ├── global.d.ts         ✅ CREATED (250+ lines)
│       │   ├── i18n.d.ts           ✅ CREATED
│       │   └── components.d.ts     ✅ CREATED
│       └── dist/                   ← Compiled output (auto-generated)
├── package.json                    ✅ CREATED
├── tsconfig.json                   ✅ CREATED
├── .eslintrc.json                  ✅ CREATED
├── .gitignore                      ✅ CREATED
└── README.md                       ✅ CREATED
```

---

## 🎯 What's Configured

### TypeScript (tsconfig.json)
- ✅ **Strict mode** enabled (no implicit any, null checks)
- ✅ **Path aliases** configured:
  - `@/types/*` → `assets/js/types/*`
  - `@/utils/*` → `assets/js/src/utils/*`
  - `@/components/*` → `assets/js/src/components/*`
  - `@/data/*` → `../Website/assets/data/*` (links to original data)
- ✅ **Source maps** enabled for debugging
- ✅ **Declaration files** (.d.ts) auto-generated

### Build Scripts (package.json)
- `npm run dev` - Watch mode (auto-compile)
- `npm run build` - Compile TypeScript
- `npm run build:prod` - Compile + minify (production)
- `npm run type-check` - Check types without compiling
- `npm run lint` - ESLint type checking

### Type Definitions Created
1. **global.d.ts** (250+ lines)
   - Service, Category, Location types
   - Booking, Review, Blog types
   - Window global extensions
   - Utility types

2. **i18n.d.ts**
   - Language types
   - Translation types
   - i18n system interface

3. **components.d.ts**
   - Modal, Carousel, Gallery types
   - Accordion, Tabs, Dropdown types
   - Notification types

---

## 📝 Your First TypeScript File

### Example: Convert i18n.js

**Step 1:** Create file
```powershell
# File: assets/js/src/utils/i18n.ts
```

**Step 2:** Write TypeScript (with type safety!)
```typescript
import type { Language, TranslationObject } from '@/types/i18n';

const currentLanguage: Language = 'vi';

async function loadTranslations(lang: Language): Promise<TranslationObject> {
  const response = await fetch(`/assets/data/translations/${lang}.json`);
  return await response.json();
}

function t(key: string, fallback: string = ''): string {
  // Implementation...
  return '';
}

export { loadTranslations, t };
```

**Step 3:** Compile
```powershell
npm run build
```

**Step 4:** Check output
```powershell
# Compiled file appears at:
# assets/js/dist/utils/i18n.js
# assets/js/dist/utils/i18n.d.ts (type declarations)
# assets/js/dist/utils/i18n.js.map (source map)
```

---

## 🔄 Integration Workflow

### Development Workflow

```
┌─────────────────────────────────────┐
│ 1. Write TypeScript                 │
│    Website-TypeScript/assets/js/src/│
└──────────────┬──────────────────────┘
               │
               │ npm run build
               ▼
┌─────────────────────────────────────┐
│ 2. Compile to JavaScript            │
│    Website-TypeScript/assets/js/dist/│
└──────────────┬──────────────────────┘
               │
               │ Copy files
               ▼
┌─────────────────────────────────────┐
│ 3. Use in Original Website          │
│    Website/assets/js/*.js           │
└─────────────────────────────────────┘
```

### Copy Compiled Files

```powershell
# After successful build
Copy-Item -Recurse "assets\js\dist\*" "..\Website\assets\js\"

# Or use watch + auto-copy (add to package.json)
# "dev:copy": "tsc --watch && npm run copy"
```

---

## 🧪 Testing Your Setup

### Test 1: Type Checking Works

Create test file:
```typescript
// assets/js/src/test.ts
import type { Service } from '@/types/global';

const service: Service = {
  id: '123',
  name: 'Test', // ❌ ERROR: Should be LocalizedString { vi, en }
  // TypeScript will catch this!
};
```

Run:
```powershell
npm run type-check
# Should show error about 'name' type mismatch
```

### Test 2: Compilation Works

```powershell
npm run build
# Should complete without errors
# Check: assets/js/dist/ folder created
```

### Test 3: Path Aliases Work

```typescript
// assets/js/src/components/test.ts
import type { Language } from '@/types/global'; // ✅ Should resolve
import { t } from '@/utils/i18n'; // ✅ Should resolve (after creating i18n.ts)
```

---

## 🚀 Ready to Start Converting!

### Recommended Order

**Week 1:**
1. ✅ Setup complete (you are here!)
2. Convert `i18n.js` → `i18n.ts`
3. Convert `components-loader.js` → `components-loader.ts`
4. Convert `base-url-auto.js` → `base-url.ts`

**Week 2:**
5. Convert `service-filter.js` → `service-filter.ts`
6. Convert `booking-modal.js` → `booking-modal.ts` (CRITICAL)
7. Convert other modals

**Week 3:**
8. Convert remaining page-specific modules
9. Testing + optimization

---

## 📚 Resources

### Documentation
- TypeScript Conversion Plan: `../docs/Root_Docs/TYPESCRIPT-CONVERSION-PLAN.md`
- Type Definitions: `assets/js/types/*.d.ts`
- README: `README.md`

### Common Commands
```powershell
npm run dev          # Watch mode
npm run build        # Build
npm run type-check   # Check types
npm run lint         # Lint code
npm run clean        # Clean dist/
```

---

## ⚠️ Important Notes

1. **Original website is SAFE**
   - TypeScript files are in separate `Website-TypeScript/` folder
   - Original `Website/` folder unchanged
   - Copy compiled files only when ready

2. **Data files shared**
   - `tsconfig.json` has path alias to `../Website/assets/data/*`
   - No need to duplicate JSON data files

3. **Gradual migration**
   - Convert one file at a time
   - Test each conversion
   - Copy to original website when confident

---

## 🎉 Next Action

Run this command to start:

```powershell
cd "c:\Khach hang\IVY spa\Website-TypeScript"
npm install
npm run dev
```

Then open VS Code and start converting your first file!

```powershell
code .
```

Happy TypeScript coding! 🚀

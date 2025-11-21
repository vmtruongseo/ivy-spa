# IVY Spa Website - TypeScript Migration

**Version:** 2.0.0  
**Status:** In Development  
**Original Source:** `../Website/` (Vanilla JS)

## 📁 Project Structure

```
Website-TypeScript/
├── assets/
│   └── js/
│       ├── src/           ← TypeScript source files (.ts)
│       │   ├── utils/     ← Utility functions (i18n, helpers)
│       │   ├── components/← UI components (modals, carousels)
│       │   └── pages/     ← Page-specific logic
│       ├── types/         ← Type definitions (.d.ts)
│       └── dist/          ← Compiled JavaScript (git-ignored)
├── package.json
├── tsconfig.json
├── .eslintrc.json
└── README.md
```

## 🚀 Quick Start

### Installation

```bash
cd "c:\Khach hang\IVY spa\Website-TypeScript"
npm install
```

### Development

```bash
# Watch mode (auto-compile on save)
npm run dev

# Type check only (no emit)
npm run type-check

# Lint TypeScript files
npm run lint
```

### Build

```bash
# Development build
npm run build

# Production build (minified)
npm run build:prod

# Clean dist folder
npm run clean
```

## 📝 Migration Progress

### Phase 1: Setup ✅ COMPLETE
- [x] TypeScript configuration
- [x] Directory structure
- [x] Build pipeline
- [x] Type definitions

### Phase 2: Core Infrastructure (Week 1)
- [ ] i18n.ts
- [ ] components-loader.ts
- [ ] base-url.ts
- [ ] script-manager.ts

### Phase 3: Data Layer (Week 2)
- [ ] service-filter.ts
- [ ] category-helpers.ts
- [ ] data utilities

### Phase 4: UI Components (Week 2-3)
- [ ] booking-modal.ts (CRITICAL)
- [ ] quick-view-modal.ts
- [ ] team-member-modal.ts
- [ ] carousels
- [ ] galleries

### Phase 5: Page Logic (Week 3)
- [ ] pricing-list.ts
- [ ] service-detail.ts
- [ ] blog-grid.ts
- [ ] review-renderer.ts
- [ ] faq-accordion.ts

### Phase 6: Testing & Optimization (Week 3-4)
- [ ] Type checking
- [ ] Browser testing
- [ ] Performance optimization

## 🔗 Integration with Original Website

### Workflow

1. **Develop in TypeScript** (this folder)
   - Write `.ts` files in `assets/js/src/`
   - Run `npm run build` to compile

2. **Copy compiled JS to Website**
   ```bash
   # After successful build
   cp assets/js/dist/**/*.js ../Website/assets/js/
   ```

3. **Update HTML in Website**
   ```html
   <!-- Original -->
   <script src="/assets/js/booking-modal.js"></script>
   
   <!-- Updated (points to compiled TypeScript) -->
   <script src="/assets/js/booking-modal.js"></script>
   ```

### Parallel Development

- ✅ Original website (`Website/`) continues to work
- ✅ TypeScript development isolated (`Website-TypeScript/`)
- ✅ Gradual replacement - copy compiled files when ready
- ✅ No risk to production code

## 📚 Type Definitions

### Global Types

All shared types in `assets/js/types/global.d.ts`:
- `Language` - 'vi' | 'en'
- `LocalizedString` - { vi: string; en: string }
- `Service`, `ServiceCategory`
- `Location`, `Review`, `BlogPost`
- `BookingFormData`, `TimeSlot`

### Import Example

```typescript
import type { Service, LocalizedString } from '@/types/global';

function getServiceName(service: Service): string {
  const lang = window.currentLanguage || 'vi';
  return service.name[lang];
}
```

## 🧪 Testing

```bash
# Type check all files
npm run type-check

# Check for type coverage
npx type-coverage --detail
```

## 📦 Build Output

```bash
# After running npm run build:prod
assets/js/dist/
├── utils/
│   ├── i18n.js           ← Minified + source map
│   ├── i18n.js.map
│   ├── i18n.d.ts         ← Type declarations
│   └── ...
├── components/
│   ├── booking-modal.js
│   └── ...
└── pages/
    └── ...
```

## 🔧 Configuration Files

### tsconfig.json
- **Strict mode** enabled (no implicit any, null checks)
- **Path mapping** for clean imports (`@/types/*`)
- **Source maps** for debugging
- **Declaration files** (.d.ts) generated

### package.json Scripts
- `dev` - Watch mode for development
- `build` - Compile TypeScript
- `build:prod` - Compile + minify
- `type-check` - Check types without emitting files
- `lint` - ESLint type checking

## 🎯 Benefits of TypeScript

### Before (Vanilla JS)
```javascript
function openBookingModal(serviceId) {
  // No type safety - could pass anything
  // No IDE autocomplete
  // Runtime errors only
}
```

### After (TypeScript)
```typescript
function openBookingModal(serviceId: string): void {
  // ✅ Compile-time type checking
  // ✅ IDE autocomplete
  // ✅ Refactoring safety
  // ✅ Documentation via types
}
```

## 📞 Support

For questions or issues:
1. Check [TypeScript Conversion Plan](../docs/Root_Docs/TYPESCRIPT-CONVERSION-PLAN.md)
2. Review type definitions in `assets/js/types/`
3. Check build errors: `npm run type-check`

## 🚧 Important Notes

- ⚠️ **DO NOT** edit files in `Website/` directly during migration
- ✅ All changes should be in `Website-TypeScript/`
- ✅ Test compiled output before copying to `Website/`
- ✅ Keep both folders in sync via git branches

## 📅 Timeline

**Start Date:** November 18, 2025  
**Target Completion:** December 6, 2025 (3 weeks)  
**Current Status:** Phase 1 Setup Complete ✅

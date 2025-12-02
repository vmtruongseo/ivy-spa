# UI Fixes Checklist - Category Page

## Completed
- [x] **ServiceListCard.tsx**: Refactored to handle dynamic data (`any` type), localization (`name[lang]`), and use `ivy-primary`/`ivy-ink` colors.
- [x] **ServiceCardOverlay.tsx**: Replaced legacy `spa-*` colors with `ivy-*` colors for both Grid and List variants.
  - `text-spa-primary` -> `text-ivy-primary`
  - `text-spa-ink` -> `text-ivy-ink`
  - `bg-spa-gold` -> `bg-ivy-gold`
  - `bg-spa-primary` -> `bg-ivy-primary`
  - `shadow-spa-primary` -> `shadow-ivy-primary`
- [x] **ServiceGrid.tsx**: Updated view toggle buttons to use `ivy-primary` and `ivy-ink`.

## Verification
- **Grid View**: Should now show Tiffany Blue (`#0ABAB5`) for prices and hover states, and Ink Black (`#2B2C28`) for text.
- **List View**: Should match the Grid View's color scheme.
- **Badges**: "Best Seller" should be Gold (`#BF9850`).

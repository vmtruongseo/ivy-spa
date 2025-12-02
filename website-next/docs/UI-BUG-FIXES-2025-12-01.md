# UI & Bug Fixes - Category Page & Service Cards

## 1. Bug Fix: Category Page Data Fetching
- **File**: `app/(website)/services/category/[slug]/page.tsx`
- **Issue**: `TypeError: Cannot read properties of undefined (reading 'en')` when accessing `doc.description`.
- **Fix**: Added optional chaining `(doc.description as any)?.en` to safely access localized description fields. This prevents the page from crashing if a category or service has missing description data.

## 2. UI Fix: Service Card Overlay (Best Sellers & Category Grid)
- **File**: `components/services/ServiceCardOverlay.tsx`
- **Issue**: User requested removal of black background overlay and for the expanded content to cover the full card, matching the "Tiffany" light aesthetic.
- **Changes**:
  - **Overlay Style**: Switched from Dark Glass (`bg-black/40`) to **White Glass** (`bg-white/95 backdrop-blur-md`).
  - **Text Colors**: Updated to `text-ivy-ink` (dark) for readability on white background, with `text-ivy-primary` accents.
  - **Animation**: Changed layout to use `h-full` with `translate-y` transform.
    - **Default**: Overlay sits at the bottom (120px visible).
    - **Hover**: Overlay slides up (`translate-y-0`) to cover the **entire card**.
  - **Gradient**: Removed the dark gradient on the image to keep it bright and clean.

## Verification
- **Category Page**: `/services/category/triet-long-cong-nghe-cao-laser` should now load without errors.
- **Service Cards**:
  - Should have a clean, white appearance.
  - On hover, the white overlay should slide up to cover the image, revealing the full description and buttons.
  - Text should be dark and legible.

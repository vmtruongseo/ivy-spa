# Bug Fix: Category Hero Button Colors

## Issue
The buttons in the `CategoryHero` component were using legacy CSS classes (`bg-spa-ink`, `text-spa-primary`, etc.) that are not defined in the current Tailwind configuration. This resulted in buttons appearing transparent or having invisible text.

## Fix
Updated `components/services/CategoryHero.tsx` to use the correct `ivy-` prefixed classes defined in `globals.css`.

### Changes:
-   `bg-spa-body` -> `bg-ivy-body-bg`
-   `text-spa-primary` -> `text-ivy-primary`
-   `bg-spa-primary` -> `bg-ivy-primary`
-   `text-spa-ink` -> `text-ivy-ink`
-   `bg-spa-ink` -> `bg-ivy-ink`
-   `border-spa-primary` -> `border-ivy-primary`
-   `hover:bg-spa-primary` -> `hover:bg-ivy-primary`

## Verification
-   Check any Service Category page (e.g., `/services/category/facial`).
-   The "Xem Dịch Vụ" button should now be dark (`ivy-ink`) with white text.
-   The "Xem Video" button should be an outline button with teal (`ivy-primary`) border and text.

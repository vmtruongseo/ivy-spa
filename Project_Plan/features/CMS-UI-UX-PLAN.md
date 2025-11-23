# CMS UI/UX IMPLEMENTATION PLAN - IVY BEAUTY & SPA

**Status:** Draft
**Date:** November 21, 2025
**Target System:** Payload CMS v2 Admin Panel

## 1. Objective

Transform the standard Payload CMS Admin interface into a branded, luxury experience that reflects the IVY Beauty & Spa identity. The interface must adhere to the "Timeless Elegance" design principle and strict accessibility standards.

## 2. Brand Guidelines Compliance (Reference: `.github/copilot-instructions.md`)

### 2.1 Color Palette

| Role | Color | Light Mode (Hex) | Dark Mode (Hex) | Usage in CMS |
|------|-------|------------------|-----------------|--------------|
| **Primary** | Tiffany Blue | `#0ABAB5` | `#10c8c2` | Active states, Links, Primary Buttons (Text), Borders |
| **Secondary** | Soft Tiffany | `#81d8d0` | `#94e2d9` | Hover states, subtle backgrounds, gradients |
| **Background** | Soft White | `#FFFAFB` | `#1a1d1d` | Main Dashboard Background, Panel Backgrounds |
| **Text** | Ink | `#2B2C28` | `#e8e6e3` | Primary Text, Headings |
| **Accent** | Gold | `#BF9850` | `#d4af6a` | "Admin" Badges, Premium Features, Highlights |
| **Error** | Red | `#D32F2F` | `#ef5350` | Validation Errors |

**⚠️ CRITICAL CONTRAST RULES:**

- NEVER use White text on Tiffany Blue background (Ratio 2.1:1 - FAIL).
- USE Tiffany Blue text on White background (Ratio >7:1 - PASS).
- USE Ink (`#2B2C28`) text on Tiffany Blue background if necessary.

### 2.2 Typography

| Type | Font Family | Weight | Usage |
|------|-------------|--------|-------|
| **Headings** | `Playfair` | Bold (700) | Dashboard Titles, Collection Names |
| **UI Elements** | `Montserrat` | Medium (500) / SemiBold (600) | Navigation, Buttons, Form Labels |
| **Body** | `Futura` | Book/Light (300-500) | Table Data, Help Text, Descriptions |

**⚠️ RESTRICTIONS:**

- Do NOT use Futura for Bold text (becomes illegible). Use Montserrat instead.

## 3. Implementation Strategy

### Phase 1: Assets & Identity (Completed)

- [x] **Logo Replacement:** Replace Payload logo with IVY Spa logo (SVG).
- [x] **Icon Replacement:** Replace collapsed menu icon with IVY Icon.
- [x] **Favicon:** Update browser favicon.
- [x] **Meta Data:** Update page titles to "IVY Beauty Console".

### Phase 2: CSS Theming (Payload Overrides) (Completed)

Payload allows CSS variable overrides. We will create a `src/admin/custom.scss` file.

**Key Variables to Override:**

```css
/* Light Mode (Default) */
:root {
  /* Backgrounds */
  --theme-bg-html: #FFFAFB;
  --theme-bg-app: #FFFAFB;
  --theme-elevation-50: #ffffff;
  --theme-elevation-100: #ffffff;
  
  /* Colors */
  --theme-primary-500: #0ABAB5; /* Tiffany Blue */
  --theme-text-primary: #2B2C28; /* Ink */
  --theme-success-500: #0ABAB5;
  --theme-warning-500: #BF9850; /* Gold */
  
  /* Typography */
  --font-body: 'Futura', sans-serif;
  --font-heading: 'Playfair', serif;
  --font-mono: 'Montserrat', sans-serif; /* Using Montserrat for UI elements */
}

/* Dark Mode */
[data-theme="dark"] {
  /* Backgrounds */
  --theme-bg-html: #1a1d1d;
  --theme-bg-app: #1a1d1d;
  --theme-elevation-50: #252828;
  --theme-elevation-100: #252828;
  
  /* Colors */
  --theme-primary-500: #10c8c2; /* Brighter Tiffany for Dark Mode */
  --theme-text-primary: #e8e6e3; /* Soft White Text */
  --theme-warning-500: #d4af6a; /* Muted Gold */
}
```

### Phase 3: Component Customization (Completed)

- [x] **Dashboard Welcome:** Create a custom `BeforeDashboard` component.
  - Display "Welcome to IVY Beauty & Spa Management".
  - Quick links to "New Booking", "Update Services".
- [x] **Navigation Grouping:**
  - **Content:** Services, Blogs, Media.
  - **Operations:** Locations, Categories.
  - **System:** Users.

## 4. Implementation Checklist

### Setup

- [ ] Create `src/graphics/Logo.tsx`
- [ ] Create `src/graphics/Icon.tsx`
- [ ] Create `src/admin/css/custom.css` (or scss)
- [ ] Download/Link Fonts (Playfair, Montserrat, Futura)

### Configuration (`payload.config.ts`)

- [ ] Import graphics components.
- [ ] Link custom CSS.
- [ ] Configure `admin.meta`.
- [ ] Configure `admin.components.graphics`.

### Styling

- [ ] Apply Background Color (`#FFFAFB`).
- [ ] Apply Typography rules (Headings vs Body).
- [ ] Style Primary Buttons (White bg + Tiffany Blue border/text).
- [ ] Style Navigation Sidebar (Clean white, Tiffany Blue active state).
- [ ] Verify Contrast Ratios.

### Validation

- [ ] Check "Services" list view for readability.
- [ ] Check "Edit Service" form for label clarity.
- [ ] Verify Mobile responsiveness of the Admin panel.

## 5. Next Steps

1. Approve this plan.
2. Provide the SVG assets for Logo and Icon.
3. Execute Phase 1 & 2.

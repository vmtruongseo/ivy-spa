# UI Polishing & Content Seeding Todos (Phase 4 Completion)

This document tracks the final tasks required to ensure the Next.js implementation is a 1:1 visual match with the original HTML design, while leveraging the new CMS architecture.

## 1. Component Adjustments (UI Fidelity)

### 1.1. Service Packages (`/services/packages`)

* [X] **Hero Section**: Ensure the background gradient and "Sparkles" effect matches the original design intent (or the new enhanced design if approved).
* [X] **Package Card**:
  * [X] Verify "Best Value" badge styling (Gold color).
  * [X] Verify "Includes" list styling (Checkmarks, spacing).
  * [X] Ensure "Add to Cart" and "Quick View" buttons match the button system (Tiffany Blue primary, Outline secondary).
* [X] **Grid Layout**: Ensure responsive grid (1 col mobile, 2 col tablet, 3 col desktop) matches `category.html` grid.

### 1.2. Products Page (`/products`)

* [X] **Hero Section**: Match `productsHero` from `products.html`.
* [X] **Layout & Filters**:
  * [X] **CRITICAL**: Switch from Sidebar Layout to **Sticky Top Bar + Category Accordions** layout to match `products-list.html`.
  * [X] Implement "Category Filter Pills" (collapsible) in the sticky bar.
  * [X] Remove Price Range filter (not present in original).
* [X] **Product Card**:
  * [X] Verify hover effects (Image zoom, "Add to Cart" slide-up).
  * [X] Ensure "Sale" and "New" badges match `ivy-components.css`.

### 1.3. Service Category (`/services/category/[slug]`)

* [X] **Service Card**:
  * [X] Verify the "Book Now" vs "View Details" button hierarchy.
  * [X] Ensure the "Duration" and "Price" meta info is aligned correctly.
* [X] **Header/Hero**: Ensure the dynamic category title and description match the typography of `categoryHero`.

### 1.4. Reviews Page (`/reviews`)

* [X] **Review Card**:
  * [X] Verify the "Verified" checkmark color and position (Updated to Tiffany Blue).
  * [X] Ensure the star rating color matches the brand gold/yellow (Updated to `#BF9850`).
* [X] **Summary Stats**: Ensure the progress bars for rating distribution match the design (Updated colors).

## 2. Content Seeding (CMS Data)

To ensure a 1:1 clone, we need to seed the CMS with data that mirrors the `json` files used in the HTML version.

### 2.1. Services & Packages

* [X] **Seed Packages**: Create `Package` entries in Payload for all packages found in `services.json` (or hardcoded in HTML).
  * *Source*: `Website/assets/data/services.json` (if exists) or `category-services-grid.ts`.
* [X] **Seed Services**: Ensure all services from the original site are present in the `services` collection.

### 2.2. Products

* [X] **Seed Products**: Create `Product` entries for all items in `products.html`.
  * *Source*: `Website/assets/data/products.json` (if exists) or `products-list.ts`.
* [X] **Seed Categories**: Ensure Product Categories (Skincare, Cosmetics, etc.) are created.

### 2.3. Reviews

* [X] **Seed Reviews**: Import the static reviews from `reviews.html` or `reviews.json` into the `reviews` collection.

### 2.4. Pages (Layouts)

* [X] **Seed Page Layouts**: Create `Page` entries for `/home`, `/about`, `/contact`, `/services`, `/products` with the correct Block structure to render the UI.

## 3. Missing Features / Logic

* [X] **Cart Logic**: Ensure the "Add to Cart" button on Product/Package cards actually updates the global Cart state (Context).
* [X] **Booking Modal**: Ensure "Book Now" opens the Booking Modal with the correct service pre-selected.

## 4. Final Verification

* [ ] **Visual Regression Test**: Manually compare `localhost:3000/products` vs `Website/products.html` (opened in browser).

## 5. Mobile Responsiveness Audit (iOS Focus)

**Objective:** Ensure flawless experience on touch devices, specifically iPhone and iPad.

### 5.1. Public Website (Frontend)

* **Devices:** iPhone 12/13/14/15 (Safari & Chrome), iPad Air/Pro (Portrait & Landscape).
* **Common iOS Issues to Check:**
  * [x] **Input Zoom:** Ensure inputs don't auto-zoom (font-size >= 16px). (Fixed in `components/ui/input.tsx`)
  * [x] **Scroll Bounce:** Check for unwanted white space or scroll chaining.
  * [x] **Safe Areas:** Ensure content isn't hidden behind the notch or home bar (`env(safe-area-inset-bottom)`). (Verified in `MobileBottomNav`)
  * [x] **Touch Targets:** Buttons/Links must be >= 44x44px. (Verified global buttons)

#### Page Checklist:

* [x] **Home (`/`)**: Hero slider touch gestures, Service Matrix grid wrapping.
* [x] **Services (`/services`)**: Category filter pills scrolling (implemented as wrapping buttons), Card layout (1 col).
* [x] **Service Detail**: Sticky booking button visibility, Accordion touch response.
* [x] **Products (`/products`)**: Sticky filter bar behavior, Product grid (2 col vs 1 col). (Verified `ProductsStickyLayout`)
* [x] **Booking Flow**:
  * [x] Date/Time picker usability on touch.
  * [x] Modal scrolling (prevent body scroll when open).
* [x] **Cart & Checkout**: Sticky summary footer, Form field navigation. (Added sticky footer)

### 5.2. Webapp (Backend/Admin)

* **Focus:** Usability for Staff on iPad (POS/Reception) and Mobile (Quick checks).

#### Page Checklist:

* [x] **POS (`/webapp/pos`)**:
  * [x] **iPad Landscape:** 2-column layout (Service List | Cart) must fit without horizontal scroll.
  * [x] **Mobile:** Stacked layout (Tabs for Service/Cart).
  * [x] **Touch:** "Add to Cart" buttons must be responsive.
* [x] **Dashboard (`/webapp/dashboard`)**:
  * [x] Stats cards stacking.
  * [x] Chart readability on small screens.
* [x] **Calendar (`/webapp/calendar`)**
  * [x] Drag-and-drop functionality (or tap-to-move alternative).
  * [x] Appointment details modal sizing.
* [x] **Settings/Profile**: Form layouts and save buttons.

# IVY Beauty & Spa - Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [Unreleased]

### Planned
- WebApp v0.1.0 - Staff management system
- WebApp v0.2.0 - Unified POS (booking + products)
- Complete track-order.html page
- Upload remaining service images
- Implement actual booking backend API
- Add Google Analytics tracking

---

## [1.9.7] - 2025-11-28

### 🚀 Major Features & Modules
- **Dynamic Location System**:
  - Replaced hardcoded location data with dynamic fetching from CMS (`getLocations` API).
  - Updated `WelcomePopup` to display real-time branch options (Mississauga, Scarborough, North York).
  - Integrated `ClientOverlays` with server-side location data injection.
- **Advanced Seed Data System**:
  - **Bilingual Support**: Implemented full English/Vietnamese data seeding for Staff and Users.
  - **Real Staff Profiles**: Added detailed profiles for Ivy Nguyen, Thanh Phan, and Dr. Johnny Nguyen.
  - **Accurate Locations**: Updated seed scripts with precise coordinates, hours, and addresses for all 3 branches.
  - **Stability**: Fixed API route 500 errors and optimized query logic.

### 📦 Module Consolidations (Formalized)
- **AI Chatbot Module**:
  - RAG-ready `KnowledgeBase` collection.
  - Floating `ChatWidget` UI with LLM integration hooks.
- **Analytics Module**:
  - Real-time Revenue Dashboard using `recharts`.
  - Daily/Monthly sales tracking and staff performance reports.
- **EMR Module (Clinical)**:
  - `TreatmentRecords` with digital signatures and 24h auto-lock compliance.
  - `TreatmentCourses` for tracking long-term treatment plans.
- **HR & Payroll Module**:
  - GPS/Wifi-based Attendance tracking.
  - Automated Payroll generation (Salary + Commission).
- **Inventory Module**:
  - Purchase Order workflow (Draft -> Received).
  - Real-time stock level tracking per branch.
- **Marketing Module**:
  - Coupon and Voucher management systems.
  - Campaign manager for Email/SMS blasts.

### 🛠️ Technical Improvements
- **Server Stability**: Resolved `UntrustedHost` errors in Auth.js configuration.
- **Environment Config**: Optimized `.env` handling for local vs production builds.
- **Data Integrity**: Fixed validation logic in `seed-users-standalone.ts` to ensure correct relationship mapping.

---

## [1.9.6] - 2025-11-26

### Added
- **HR Module**:
  - **Staff Dashboard**: Comprehensive view (`/admin/staff/[id]`) with real-time KPIs (Revenue, Bookings, Rating).
  - **Roster Management**: Ability to assign shifts (Morning/Afternoon/Evening) via `CreateShiftDialog`.
  - **Performance Reviews**: System for tracking qualitative feedback and scores (`PerformanceReviews` collection).
  - **Certifications**: Tracking for medical licenses and expiry dates.
- **UI Components**:
  - **Avatar**: Added `@/components/ui/avatar` (shadcn/ui) to fix build errors.
  - **Dialogs**: Added `CreateShiftDialog` and `CreateReviewDialog` for admin actions.

### Changed
- **Users Schema**: Added `staffGrade`, `certifications`, and `image` fields.
- **Access Control**: Enforced Branch Manager restrictions on Staff Listing pages.
- **Documentation**: Created `docs/HR-MODULE-AND-ADMIN-UPDATES-2025-11-26.md`.

---

## [1.9.5] - 2025-11-26

### Added

- **Testing & QA**:
  - **Automated Scripts**: Added `test-booking-flow.ts` and `test-pos-flow.ts` for backend logic verification.
  - **Content Audit**: Added `audit-content.ts` for identifying missing CMS data.
  - **Data Seeding**: Added `seed-navigation-standalone.ts` for populating global navigation menus.
  - **Documentation**: Added `TESTING-REPORT-2025-11-26.md` and updated `ROLE-PERMISSION-MATRIX.md` with testing strategy.
- **EMR Compliance**:
  - **Record Locking**: Implemented 24-hour auto-lock for `TreatmentRecords` to meet medical compliance standards.
  - **Clinical Settings**: Added Global Config for managing compliance rules (Locking, Signatures).
  - **Treatment Courses**: Added new collection for tracking multi-session treatment plans.
- **Admin Panel Expansion**:
  - **Finance**: Added Finance management pages (`/admin/finance`).
  - **Inventory**: Added Inventory management pages (`/admin/inventory`).
  - **Settings**: Added System Settings pages (`/admin/settings`).
- **Review System**:
  - **Automation**: Implemented `sendBookingEmailTask` for post-service review requests.
  - **UI**: Created `/reviews/new` page for customer feedback.

### Enhanced

- **POS System**:
  - **Visual Overtime**: Added red border and "Overtime" badge to booking cards for immediate staff awareness.
  - **Split Staff**: Updated `CheckInModal` to support assigning different staff to individual services in a multi-service booking.
- **Mobile Experience**:
  - **Viewport Config**: Optimized `layout.tsx` viewport settings for consistent mobile rendering.
- **Navigation**:
  - **Dynamic Menus**: Migrated Header/Footer to use database-driven `Navigation` collection.

### Fixed

- **Backend Logic**:
  - **Booking Schema**: Corrected `customer` field group structure to support Guest bookings.
  - **Inventory Logic**: Fixed `StockLevel` validation and deduction logic in POS flow.
  - **Order Schema**: Resolved enum mismatches for `product` vs `service` items.

## [1.9.4] - 2025-11-26

### Added
- **Mobile Experience**:
  - **Bottom Navigation**: Implemented app-like fixed bottom bar with Home, Search, Booking, Notify, and Menu.
  - **UI Context**: Created global `UIContext` to manage state between Header and Bottom Nav.
- **POS System**:
  - **Quick Actions**: Added "Quick Checkout" and "Walk-in" booking flows.

### Fixed
- **Mobile Layout**:
  - **Horizontal Scroll**: Fixed overflow issue caused by oversized logo on mobile.
  - **Safe Areas**: Added proper bottom padding (`pb-safe`) to prevent content overlap with bottom bar.
  - **Menu Visibility**: Fixed "White text on White background" issue in Mobile Sidebar.
  - **Overlap**: Hidden `QuickContactDock` on mobile devices to avoid clutter.
- **Header**:
  - **Logo**: Optimized logo sizing for mobile (`w-[140px]`) vs desktop (`w-[200px]`).

## [1.9.3] - 2025-11-26

### Fixed
- **Booking System**:
  - **Calendar**: Fixed crash caused by undefined staff/location data and hydration errors.
  - **Modal**: Resolved ID access error (`result.id` vs `result.doc.id`) and fixed success screen visibility.
  - **Check-in Page**: Updated service display to handle multiple services and fallback to ID if name is missing.
- **Consent Forms**:
  - **UX**: Added "Quick Suggestions" chips for intake fields with localized text support.
- **Smart Staff Assignment**: Fixed 404 error by moving API route to correct `app/` directory structure.
- **Booking Calendar**: Added URL parameter support (`?view=`, `?date=`, `?location=`, `?shift=`) for better navigation and state persistence.

## [1.9.2] - 2025-11-25

### Fixed
- **Push Notifications**:
  - **Admin Panel Error**: Resolved `usePushNotification` context error in Payload CMS admin layout.
  - **Public Access**: Enabled broadcast notifications for anonymous users (fixed 401 Unauthorized).
  - **Local Testing**: Added HTTPS support (`npm run dev:https`) and documentation for testing on mobile devices via local network.
  - **Sound**: Added notification sound effect for new alerts.
  - **UI**: Moved Notification Bell outside the Quick Contact Dock for better visibility.
- **Booking Details Modal**:
  - **Cleanup**: Removed duplicate "Cancel", "No Show", and "Go to POS" buttons.
  - **Status Selector**: Integrated unified `BookingStatusSelector` for consistent status management.
- **Cookie Banner & Welcome Popup**:
  - **Conflict Resolution**: Welcome Popup now waits for Cookie Banner interaction (accept/reject) before appearing.
  - **Mobile UX**: Optimized Cookie Banner layout, font sizes, and button spacing for mobile screens.

---

## [1.9.1] - 2025-11-25

### Enhanced
- **Consent Signing UX**:
  - **Dynamic Intake Fields**: Added support for Text, Textarea, Boolean, Select, and Date inputs in consent forms.
  - **Date of Birth Input**: Implemented native date picker for easier date entry.
  - **Validation Logic**: Enforced "Scroll to Read" and mandatory "I Agree" checkbox before signing.
  - **Signature Pad**:
    - **Dynamic Resizing**: Signature area expands automatically when agreement is checked.
    - **Hover-to-Draw**: Signature pad activates immediately on hover (no click required).
    - **Coordinate Fix**: Resolved coordinate offset issues during resizing.

---

## [1.9.0] - 2025-11-25

### Added
- **Customer Profile (360 View)**:
  - **Overview**: Comprehensive dashboard with contact info, total spent, visit stats, and quick actions (Call, Email, Zalo).
  - **Booking History**: Detailed list of past and upcoming bookings with staff assignment.
  - **Order History**: Complete record of product purchases and service payments.
  - **Medical Profile**: Dedicated section for allergies, skin type, and treatment records.
  - **Signed Consents**: Repository of all digital consent forms signed by the customer.
  - **Badges**: Auto-assigned badges for VIP, Loyal, and New customers.
- **Dashboard Enhancements**:
  - **Finishing Soon**: Real-time list of services currently in progress sorted by remaining time.
  - **Recent Transactions**: Unified feed of completed bookings and orders.
  - **Top Stats**: Visual ranking of Top Services and Top Staff with medal icons.
  - **Status Cards**: Added "In Service" and "Completed" metrics.
- **System Settings**:
  - **Localization**: Configure default language (EN/VI) and Timezone.
  - **Currency**: Set default currency (CAD/VND/USD) with dynamic formatting support.

### Fixed
- **API**: Implemented `GET /api/signed-consents` to resolve 405 Method Not Allowed errors in POS.
- **Performance**: Optimized POS polling interval to 30s and disabled focus revalidation to reduce API load.
- **Runtime Errors**: Fixed potential undefined property access in Booking List and POS components.

---

## [1.8.0] - 2025-11-25

### Fixed
- **POS Booking List**: Fixed layout shift in `BookingStatusSelector` where action buttons would expand when siblings were hidden.
- **POS Filters**: Fixed `locationFilter` and `statusFilter` not triggering re-renders in `POSBookingList`.

### Enhanced
- **POS Quick Check-in**: 
  - Implemented real-time search by phone number, name, or booking ID.
  - Displayed search results directly in the Check-in tab instead of redirecting.
  - Added "Check In Now" action directly on search results.
  - Improved UI feedback for loading and empty states.
- **Backend API**: Updated `/api/bookings` to support `search` query parameter for finding bookings by customer details.
- **Service Monitoring & Alerts**:
  - **Real-time Alerts**: Added POS toast notifications for services ending in 5 minutes and overtime services.
  - **Overtime Tracking**: Added `overtimeMinutes` field to Bookings to track service efficiency.
  - **Admin Settings**: Added configurable thresholds for Warning (default 5m) and Overtime (default 10m) in Notification Settings.

---

## [1.7.0] - 2025-11-24

### Enhanced
- **POS System (Point of Sale)**
  - **Navigation:** Tabs now sync with URL parameters for better browser history support.
  - **Booking List:** Added horizontal scrollable tabs for filtering bookings by status.
  - **Order List:** Added collapsible item lists for orders with more than 2 items.
  - **Journey Tracker:** Redesigned timeline to show intermediate compliance steps (Consent, Pre-T) as small dots between main status nodes.
  - **UI/UX:** Fixed transparency issues in Check-in Modal and improved spacing in Booking Details cards.

---

## [1.6.0] - 2025-11-20

### Added
- **Menu Structure v2.0.0** - Enhanced navigation with Tools section
  - Added "Tools" mega menu with 3 columns:
    - Quick Actions (Booking, Products, Track Order, Consent Forms)
    - Resources (Blog, Videos, Beauty Journeys, Certificates)
    - Account Management (Profile, Appointments, Purchase History, Loyalty Points)
  - Updated data structure to support multi-level nesting
  - File: `menu-structure.json`

- **Sitemap v2.2** - Updated information architecture
  - 70 total pages (46 main + 24 support/legal/tools)
  - Added Booking section (booking.html, consent-forms.html)
  - Added E-commerce section (products.html, cart.html, checkout.html, thankyou.html, track-order.html)
  - Added Account section (profile.html, appointments.html, purchase-history.html, loyalty.html)
  - File: `sitemap.md`

- **Thank You Page Enhancements** 🆕
  - Track Order button as primary CTA (Material Icon "local_shipping")
  - Auto-generated QR code for order tracking (200x200px, Tiffany Blue)
  - Native Share API integration (WhatsApp, Email, Facebook, etc.)
  - Download QR Code button (PNG export: `ivyspa-order-{number}-qr.png`)
  - Enhanced print layout:
    - Optimized margins (6mm 8mm)
    - Smaller fonts (9-16px range)
    - Fits 1-5 products on single A4 page
    - Footer with contact info
  - Files: `thankyou.html`, `common.json` (i18n)

- **Consent Forms System** - Medical consent forms with e-signature
  - 9 professional consent forms (PMU, Dermal Filler, Botox, Laser, Photo, Facials, Massage, Eyelash, Waxing)
  - Formal legal content with detailed procedures, risks, agreements
  - HTML5 Canvas e-signature (mouse + touch support)
  - Bilingual support (vi/en)
  - Print-optimized A4 layout (single page)
  - Files: `consent-forms-demo.html`, `consent-forms.json` (520 lines)

- **Welcome Popup Component** - GDPR-compliant first-visit popup
  - Cookie consent banner integration
  - localStorage-based visit tracking
  - Tiffany Blue accents, WCAG AA compliant
  - Files: `welcome-popup.html`, `cookie-consent-banner.html`

- **WebApp POS Documentation** - Unified management system design
  - Section VII in PROJECT-STRUCTURE-ANALYSIS.md (~300 lines)
  - Unified POS screen for booking + products (not separate)
  - Database schema: unified `orders` table with `order_items`
  - API design: Single POST /api/orders endpoint
  - UI mockup: ASCII detailed cart showing mixed services + products
  - Benefits analysis: Staff workflow, business reporting, customer UX
  - Implementation priority: 3 phases (v0.2.0 UI → v0.3.0 history → v0.4.0 analytics)
  - Files: `PROJECT-STRUCTURE-ANALYSIS.md`, `ROADMAP.md`

- **Project Documentation Reorganization**
  - Created `/Project_Plan/archive/` folder structure:
    - `/archive/updates/` - Session updates (Nov 17-18)
    - `/archive/analysis/` - SMARTMEAL adaptation analysis
  - Archived 7 files (README-MASTER, PROJECT-ROADMAP, 3 PROJECT-UPDATE, 2 SMARTMEAL)
  - Created REORGANIZATION-PLAN-2025-11-20.md (5-phase plan)
  - Created REORGANIZATION-SUMMARY-2025-11-20.md (execution summary)
  - Files: `archive/README.md` with 12-month retention policy

- **Component Documentation Enhancement**
  - COMPONENTS.md v1.0.0 → v2.0.0 (complete rewrite)
  - Added 70+ missing components:
    - Global components: 6 → 9 (added welcome-popup, cookie-consent, legal components)
    - Service components: 30+ detailed (main pages, category pages, detail pages)
    - Page-specific components: 60+ documented
  - Added statistics table:
    - 120+ total components tracked
    - TypeScript conversion status (45/120 files)
  - Files: `COMPONENTS.md`

- **Booking Journey Tracker (Advanced)**:
  - **Schema**: Added `serviceDetails` and `statusHistory` to `Bookings` collection for granular tracking.
  - **Logic**: Implemented automatic status history logging via `updateStatusHistory` hook.
  - **UI**: Updated `BookingJourneyTracker` to visualize time duration between status changes (e.g., Wait Time).
  - **Documentation**: Created `docs/BOOKING-JOURNEY-TRACKER-ADVANCED.md` with technical analysis and upgrade plan.

### Changed
- **README.md Navigation** - Enhanced with Quick Navigation section
  - Added 📚 QUICK NAVIGATION with 4 subsections
  - Updated version 1.5.0 → 1.6.0
  - Updated completion 85% → 99%
  - File: `README.md`

- **INDEX.md** - Complete rewrite v1.0 → v2.0.0
  - 8 major sections (Quick Start, Status, Architecture, Guides, Data, Archive, Quick Actions, Folder Structure)
  - Project Metrics summary (70 pages, 124 components, 99% complete, 52 TypeScript files)
  - Related Documentation links
  - File: `INDEX.md`

- **i18n Common Translations** - Added missing footer labels
  - Vietnamese: "Liên Hệ", "Giờ Mở Cửa", "Sơ Đồ Trang"
  - English: "Contact", "Business Hours", "Sitemap"
  - File: `common.json`

### Fixed
- **MenuRenderer Duplicate Declaration** - Guard wrapper to prevent redeclaration errors
  - Added `if (!window.MenuRenderer)` wrapper
  - Prevents console errors when script loaded multiple times
  - File: `menu-renderer.js`

- **Aftercare Tab Visibility** - Fixed `display: none` and ID mismatch issues
  - Corrected tab panel IDs to match button controls
  - Removed inline `display: none` styles
  - File: `service-detail.html`, `detail-aftercare.html`

- **Material Icons Missing** - Added local font icon link to videos.html
  - Added Google Fonts Material Icons CDN
  - Ensures icons display correctly
  - File: `videos.html`

### Documentation
- Created WELCOME-POPUP-COOKIE-CONSENT.md (450+ lines) - Technical specs, GDPR compliance
- Created THANKYOU-ENHANCEMENTS-SUMMARY.md (172 lines) - Print polish, QR code, Share API
- Created CONSENT-FORMS-SUMMARY.md (128 lines) - Consent forms implementation summary
- Updated AI-AGENT-DOCUMENTATION-GUIDE.md - Documentation organization rules
- Updated FEATURE-GAP-ANALYSIS.md - Feature completion tracking

---

## [1.5.0] - 2025-11-17

### Added
- **Mobile Accordion Megamenu** - Full navigation structure on mobile/tablet
  - Dynamic loading from `menu-structure.json`
  - Expandable categories with smooth animations
  - Auto-collapse other accordions for cleaner UX
  - Supports nested `subSections` structure
  - Icon fallback mapping for all menu items
  - File: `global-header.js` (refactored)

- **Pricing Page Sorting** - User can sort services by multiple criteria
  - Sort dropdown with 4 options: Name A-Z, Price Low→High, High→Low, Popular
  - localStorage persistence for user preference
  - Integration with existing category filter
  - Files: `pricing-list.html`, `pricing-list.js`

- **Project Documentation System**
  - Created `PROJECT-MANAGEMENT.md` - Comprehensive management rules
  - Created `PROJECT-STATUS-2025-11.md` - Current status report (46 pages, 124 components)
  - Created `CHANGELOG.md` - This file

### Changed
- **Menu Data Migration** - Centralized navigation structure
  - Migrated from `menu.json` to `menu-structure.json`
  - Added support for megamenu columns with icons
  - Added featured content sections
  - i18n labels (vi/en) for all menu items
  - Files: `menu-structure.json` (new), `global-header.js`, `menu-renderer.js`

- **Breadcrumb i18n Enhancement** - Language switching now updates breadcrumb
  - Added event listener for `languagechange` event
  - Auto re-render when user switches language
  - Updated margin-top: 80px → 140px (correct header height)
  - Files: All 18 main pages (home.html, services.html, etc.)

- **i18n Event System** - Backward compatibility for language change events
  - Dual event dispatch: `languagechange` + `languageChanged`
  - Ensures all components listen to correct event
  - File: `i18n.js`

### Fixed
- **404 Menu Error** - Menu data file not found
  - Changed path from `/assets/data/menu.json` → `menu-structure.json`
  - File: `global-header.js`

- **service-matrix.js Duplicate Declaration** - Script loaded multiple times
  - Wrapped entire file in IIFE module pattern
  - Added `window.serviceMatrixLoaded` singleton flag
  - Prevents global scope pollution
  - File: `service-matrix.js`

- **IIFE Syntax Error** - Missing parenthesis in function expression
  - Changed `function() {` → `(function() {`
  - File: `service-matrix.js`

- **Service Filter Image Fallback** - 404 images show blank space
  - Added `onerror` handler to show category icon as fallback
  - Gradient background + Material Icon
  - File: `service-filter.js`

- **Breadcrumb Dark Mode** - Not respecting theme toggle
  - Changed from `@media (prefers-color-scheme: dark)` to `[data-theme="dark"]`
  - Now syncs with explicit theme toggle, not OS preference
  - File: `breadcrumb.html`

---

## [1.4.0] - 2025-11-10

### Added
- **Breadcrumb Component System** - Centralized breadcrumb rendering
  - Created `breadcrumb-renderer.js` for dynamic generation
  - Created `breadcrumb-auto-loader.js` for initialization
  - Supports i18n key format: `{ label: 'nav.home' }`
  - Supports object format: `{ label: { vi: 'Tên', en: 'Name' } }`
  - Schema.org structured data markup
  - Files: `breadcrumb-renderer.js`, `breadcrumb-auto-loader.js`, `breadcrumb.html`

- **Breadcrumb Migration** - Applied to 17 main pages
  - Migrated from inline breadcrumb to component-based system
  - Standardized URL structure across all pages
  - Files: home.html, about.html, services.html, category.html, etc.

### Changed
- **Header Height** - Consistent spacing for sticky header
  - Updated all pages to use `mt-[140px]` for breadcrumb offset
  - Ensures breadcrumb always visible below sticky header

---

## [1.3.0] - 2025-11-03

### Added
- **i18n System** - Full internationalization support
  - Vietnamese (vi) and English (en) languages
  - Translation files: `assets/i18n/vi.json`, `en.json`
  - Auto-detection from URL parameter: `?lang=en`
  - localStorage persistence: `ivy_language`
  - Event-based language switching
  - Files: `i18n.js`, language JSON files

- **Dark Mode Support** - Theme toggle across all components
  - CSS custom properties for light/dark themes
  - localStorage persistence: `ivy_theme`
  - System preference detection
  - Files: `ivy-theme-variables.css`, theme toggle scripts

### Changed
- **Global Header** - Enhanced navigation system
  - Added language switcher UI
  - Added theme toggle button
  - Improved mobile menu button
  - File: `global-header-center.html`, `global-header.js`

---

## [1.2.0] - 2025-10-25

### Added
- **Service Search & Filter** - Advanced service discovery
  - Category filter with multi-select
  - Price range slider
  - Search with Vietnamese accent removal
  - Sort by: Name, Price, Popular
  - View modes: Grid, List, Card
  - Pagination (12 items/page)
  - File: `services-search.html`, `service-filter.js`

- **Service Matrix** - Category grid with expand/collapse
  - Loads from `services.json`
  - Lazy rendering (8 categories initial, load more on demand)
  - Category card with service count
  - Files: `service-matrix.html`, `service-matrix.js`

- **Best Seller Carousel** - Featured services slider
  - Swiper.js integration
  - Auto-play with pause on hover
  - Responsive breakpoints
  - Files: `best-seller-carousel.html`, `best-seller-carousel.js`

### Changed
- **Services Data Structure** - Centralized service catalog
  - Created `services.json` with all service data
  - Schema: id, name (vi/en), category, price, duration, image, description
  - File: `assets/data/services.json`

---

## [1.1.0] - 2025-10-15

### Added
- **Booking Modal System** - Multi-step booking flow
  - Step 1: Select service(s)
  - Step 2: Choose staff
  - Step 3: Pick date/time
  - Step 4: Confirm details
  - Service pre-selection: `openBookingModalWithService(serviceId)`
  - Category filter: `openBookingModalWithCategory(categoryId)`
  - Location pre-select: `openBookingModal(locationId)`
  - Form validation
  - Files: `booking-modal.html`, `booking-modal.js`

- **Quick View Modal** - Service preview without page reload
  - Lazy-load service details
  - Quick info display
  - CTA to full service-detail.html
  - Files: `service-quick-view-modal.html`, `quick-view-modal.js`

### Fixed
- **Component Loading Order** - Modal initialization failures
  - Changed loading sequence: Components → Scripts → Re-init
  - Added delays for DOM readiness
  - Pattern documented in `home.html` lines 930-965
  - Affected files: All pages with booking modal

---

## [1.0.0] - 2025-10-01

### Added
- **Core Pages** (18 Production Pages)
  - Homepage with hero, services, testimonials
  - About page with founder, facilities, awards
  - Services overview with categories, pricing tabs
  - Service detail pages (dynamic)
  - Category pages (dynamic)
  - Pricing page with price list
  - Contact page with form, maps
  - Locations page with branch info
  - Reviews page with testimonials
  - Beauty Journeys page with case studies
  - Beauty Journey Detail page
  - Videos page with library
  - Blog listing and detail pages
  - FAQ page with accordion
  - Promotions page
  - Relaxation page

- **Global Components**
  - Header (center logo variant + transparent variant)
  - Footer with multi-column layout
  - Quick Contact Dock (floating buttons)
  - Go to Top button
  - Welcome Popup
  - Global Search Panel

- **Design System**
  - IVY Theme with Tiffany Blue (#0ABAB5) primary color
  - Gold (#BF9850) premium accent
  - Typography: Playfair, Montserrat, Futura
  - WCAG AA compliant contrast ratios
  - CSS custom properties for theming
  - Files: `ivy-theme-variables.css`, `ivy-components.css`, `theme.css`

- **Responsive Design**
  - Mobile-first approach
  - Breakpoints: Mobile (<768px), Tablet (768-1023px), Desktop (≥1024px)
  - Touch-optimized interactions
  - Files: `mobile-optimization.css`, `layout-fix.css`

---

## Version History Summary

- **v1.5.0** (2025-11-17) - Mobile accordion menu, pricing sorting, documentation
- **v1.4.0** (2025-11-10) - Breadcrumb component system migration
- **v1.3.0** (2025-11-03) - i18n system, dark mode support
- **v1.2.0** (2025-10-25) - Service search, filter, matrix, carousel
- **v1.1.0** (2025-10-15) - Booking modal, quick view modal
- **v1.0.0** (2025-10-01) - Initial release with 18 core pages, design system

---

**Maintenance Notes:**

- Update this file EVERY TIME you add features, fix bugs, or change architecture
- Use semantic versioning: MAJOR.MINOR.PATCH
  - MAJOR: Breaking changes (e.g., API changes)
  - MINOR: New features (backward compatible)
  - PATCH: Bug fixes (backward compatible)
- Follow commit message convention: `feat:`, `fix:`, `docs:`, `style:`, `refactor:`, `perf:`, `test:`, `chore:`
- Link to related issues/PRs when applicable

---

**Next Version Preview (v1.6.0):**

### Planned for v1.6.0
- Complete dark mode CSS for footer, videos page
- Upload remaining service images (50+ missing)
- Staff selection integration with real data
- Google Analytics implementation
- SEO meta tags for all pages

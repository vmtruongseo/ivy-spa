# Website Management & Content Architecture Report

**Date:** December 9, 2025
**Status:** Active
**Version:** 1.0

## 1. Overview

The IVY Beauty & Spa WebApp provides a comprehensive suite of tools to manage the customer-facing website (`website-next`). This document outlines the architecture of the content management system, mapping Payload CMS collections to their respective WebApp modules.

## 2. Core Website Management (New Module)

*Located in Sidebar: **Website Management***

These modules control the structural and navigational elements of the website.

### 2.1 Home Slider

- **Route:** `/webapp/content/home-slider`
- **CMS Global:** `home-page`
- **Function:** Manage the hero carousel on the homepage.
- **Features:**
  - Image & Video slides.
  - Title, Highlight Text, Description.
  - Primary & Secondary Call-to-Actions (Link/Booking).
  - Drag-and-drop reordering.

### 2.2 Static Pages

- **Route:** `/webapp/content/pages`
- **CMS Collection:** `pages`
- **Function:** Manage standalone pages (e.g., About Us, Terms, Privacy).
- **Features:**
  - Create/Edit pages with Title and Slug.
  - Draft/Published status workflow.
  - *Pending:* Block-based content editor (Hero, Content, Gallery, CTA).

### 2.3 Menus (Navigation)

- **Route:** `/webapp/content/menus`
- **CMS Collection:** `navigation`
- **Function:** Manage site navigation structures.
- **Features:**
  - Header, Footer, and Sidebar menu locations.
  - Nested menu items.
  - Support for Custom Links and Internal Page References.

## 3. Content Modules

*Located in Sidebar: **Catalog & Content***

These modules manage the dynamic content libraries displayed across the website.

### 3.1 Blogs

- **Route:** `/webapp/content/blogs`
- **CMS Collection:** `posts`
- **Function:** Manage blog articles and news.
- **Features:** Rich text content, featured images, categories, authors.

### 3.2 Media Library

- **Route:** `/webapp/content/media`
- **CMS Collection:** `media`
- **Function:** Central repository for all images and documents.
- **Features:** Upload, organize, and retrieve asset URLs.

### 3.3 FAQs

- **Route:** `/webapp/content/faqs`
- **CMS Collection:** `faqs`
- **Function:** Manage Frequently Asked Questions.
- **Features:** Question/Answer pairs, categorization.

### 3.4 Partners

- **Route:** `/webapp/content/partners`
- **CMS Collection:** `partners`
- **Function:** Manage partner logos and external links.
- **Features:** Logo upload, website URL, display order.

### 3.5 Videos & Galleries

- **Route:** `/webapp/content/videos`, `/webapp/content/galleries`
- **CMS Collections:** `videos`, `galleries`
- **Function:** Manage video content and photo collections (Before/After).

## 4. Catalog Modules

*Located in Sidebar: **Catalog & Content***

These modules manage the core business offerings.

- **Services:** (`/webapp/services`) - Treatment menu.
- **Products:** (`/webapp/products`) - Retail products.
- **Packages:** (`/webapp/services/packages`) - Service bundles.
- **Categories:** (`/webapp/catalog/categories`) - Taxonomy for services and products.

## 5. Marketing Modules

*Located in Sidebar: **Marketing***

- **Reviews:** (`/webapp/marketing/reviews`) - Customer testimonials and ratings.
- **Promotions:** (`/webapp/marketing/promotions`) - Special offers and banners.

## 6. Global Settings

*Located in Sidebar: **System > Settings***

- **General Settings:** (`/webapp/settings`) - Site Name, Support Email, Phone Number, Address.
- **Home Page Config:** (`/webapp/content/home-slider`) - *Partially covered by Home Slider, but `home-page` global also contains `aboutSection`, `coreValues`, and `socialProof` which are currently managed via Payload Admin or need WebApp expansion.*

## 7. Gap Analysis & Next Steps

### 7.1 Immediate Priorities

1. **Media Picker Component:**
    - **Gap:** Home Slider and Partner editors require manual Media ID entry.
    - **Plan:** Implement a modal to select images from the Media Library.

2. **Page Block Editor:**
    - **Gap:** Pages currently only support metadata editing.
    - **Plan:** Implement a visual block editor for `hero`, `content`, `gallery`, and `cta` blocks defined in the schema.

3. **Page Reference Selector:**
    - **Gap:** Menu items require manual Page ID entry for internal links.
    - **Plan:** Implement a dropdown/search to select from existing Pages.

### 7.2 Future Enhancements

1. **Social Links Management:**
    - **Gap:** No dedicated UI to manage social media links (Facebook, Instagram, etc.).
    - **Recommendation:** Add `socialLinks` array to `GeneralSetting` or `HomePage` global and expose in Settings.

2. **Home Page Sections:**
    - **Gap:** `home-page` global contains `aboutSection`, `coreValues`, and `socialProof` which are not yet editable in the WebApp.
    - **Recommendation:** Expand `HomeSliderEditor` to be a full `HomePageEditor` with tabs for different sections.

3. **Footer Content:**
    - **Gap:** Footer text/copyright is often hardcoded or split between General Settings and Menus.
    - **Recommendation:** Centralize Footer configuration.


# CMS Block Components Audit

**Date:** 2025-12-20  
**Total Blocks:** 44

## Legend
- ✅ Working - Block fetches data correctly
- ⚠️ Needs Fix - Has issues that need resolution
- 🔄 Auto-fetch - Converted to async Server Component
- 📦 Static - Uses hardcoded/default data or CMS props

---

## Recently Fixed Blocks (This Session)

| Block | Status | Fix Applied |
|-------|--------|-------------|
| `HeroSliderBlock` | ✅ 🔄 | Auto-fetches from Global `home-page`, uses `externalVideoUrl` field |
| `BestSellerBlock` | ✅ 🔄 | Auto-fetches services where `isPopular=true` |
| `CertificatesBlock` | ✅ 🔄 | Reads from CMS `images` field, fallback to Media with certificate alt tags |
| `BlogPreviewBlock` | ✅ 🔄 | Auto-fetches posts where `status='published'` |

---

## All Block Components

### Hero & Landing
| File | Type | Data Source | Status |
|------|------|-------------|--------|
| `HeroBlock.tsx` | 📦 | CMS props (title, subtitle, image, cta) | ✅ |
| `HeroSliderBlock.tsx` | 🔄 | Global `home-page.heroSlides` | ✅ |
| `ContactHeroBlock.tsx` | 📦 | CMS props | ✅ |

### Services
| File | Type | Data Source | Status |
|------|------|-------------|--------|
| `ServiceGridBlock.tsx` | 🔄 | Fetches from `services` collection | ✅ |
| `ServiceMatrixBlock.tsx` | 🔄 | Fetches from `services` + `categories` | ✅ |
| `ServiceSearchBlock.tsx` | 🔄 | Client-side search | ✅ |
| `BestSellerBlock.tsx` | 🔄 | Fetches `services` where `isPopular=true` | ✅ |

### Products
| File | Type | Data Source | Status |
|------|------|-------------|--------|
| `ProductGridBlock.tsx` | 🔄 | Fetches from `products` | ✅ |
| `ProductsListBlock.tsx` | 🔄 | Fetches from `products` | ✅ |
| `ProductDetailBlock.tsx` | 🔄 | Fetches single product by slug | ✅ |
| `FeaturedPackagesBlock.tsx` | 🔄 | Fetches from `packages` where `featured=true` | ⚠️ Verify field name |

### Content
| File | Type | Data Source | Status |
|------|------|-------------|--------|
| `ContentBlock.tsx` | 📦 | CMS richText prop | ✅ |
| `BlogPreviewBlock.tsx` | 🔄 | Fetches `posts` where `status='published'` | ✅ |
| `FAQBlock.tsx` | 📦 | CMS faqs array | ✅ |
| `GalleryBlock.tsx` | 📦 | CMS images array | ✅ |
| `VideoGalleryBlock.tsx` | 🔄 | Fetches from `videos` | ✅ |

### About / Team
| File | Type | Data Source | Status |
|------|------|-------------|--------|
| `AboutBlock.tsx` | 📦 | CMS props | ✅ |
| `AboutIntroBlock.tsx` | 📦 | CMS props | ✅ |
| `TeamBlock.tsx` | 🔄 | Fetches from `staff` | ✅ |
| `TimelineBlock.tsx` | 📦 | CMS timeline array | ✅ |
| `FacilitiesBlock.tsx` | 🔄 | Fetches from `locations` | ✅ |
| `AwardsBlock.tsx` | 📦/🔄 | CMS or hardcoded | ✅ |
| `CertificatesBlock.tsx` | 🔄 | CMS images or Media collection | ✅ |

### Reviews & Testimonials
| File | Type | Data Source | Status |
|------|------|-------------|--------|
| `TestimonialsBlock.tsx` | 📦 | CMS testimonials array | ✅ |
| `ReviewsHubBlock.tsx` | 🔄 | Fetches from `reviews` | ✅ |
| `SocialProofBlock.tsx` | 📦 | CMS social proof stats | ✅ |

### Promotions & Marketing
| File | Type | Data Source | Status |
|------|------|-------------|--------|
| `PromotionsBlock.tsx` | 🔄 | Fetches from `promotions` | ✅ |
| `CTABlock.tsx` | 📦 | CMS props | ✅ |
| `NewsletterBlock.tsx` | 📦 | CMS props | ✅ |

### Beauty Journeys
| File | Type | Data Source | Status |
|------|------|-------------|--------|
| `BeautyJourneysBlock.tsx` | 🔄 | Fetches from `beauty-journeys` | ✅ |

### Contact
| File | Type | Data Source | Status |
|------|------|-------------|--------|
| `ContactFormBlock.tsx` | 🔄 | CMS props + form submission | ✅ |
| `ContactLocationsBlock.tsx` | 🔄 | Fetches from `locations` | ✅ |
| `ContactMapBlock.tsx` | 📦 | CMS coordinates | ✅ |
| `ContactAlternativeBlock.tsx` | 📦 | CMS props | ✅ |

### Layout & Utility
| File | Type | Data Source | Status |
|------|------|-------------|--------|
| `SectionBlock.tsx` | 📦 | Container for nested blocks | ⚠️ Missing logic |
| `FilterBlock.tsx` | 📦 | Client-side filtering UI | ✅ |
| `SearchBlock.tsx` | 📦 | Client-side search | ✅ |
| `TrackOrderBlock.tsx` | 📦 | Order tracking form | ✅ |

### Pricing & Packages
| File | Type | Data Source | Status |
|------|------|-------------|--------|
| `PricingBlock.tsx` | 🔄 | Fetches from `services` for pricing tables | ✅ |
| `PackagesListBlock.tsx` | 🔄 | Fetches from `packages` | ✅ |

### Process & Why Choose
| File | Type | Data Source | Status |
|------|------|-------------|--------|
| `ProcessBlock.tsx` | 📦 | CMS process steps array | ✅ |
| `WhyChooseUsBlock.tsx` | 📦 | CMS reasons array | ✅ |

---

## Quick Reference: Async Server Component Blocks (Use Dynamic Import)

These blocks use `getPayloadClient()` and must be dynamically imported in `RenderBlocks.tsx`:

```tsx
const HeroSliderBlock = dynamic(() => import('./blocks/HeroSliderBlock').then(mod => mod.HeroSliderBlock));
const BestSellerBlock = dynamic(() => import('./blocks/BestSellerBlock').then(mod => mod.BestSellerBlock));
const CertificatesBlock = dynamic(() => import('./blocks/CertificatesBlock').then(mod => mod.CertificatesBlock));
const BlogPreviewBlock = dynamic(() => import('./blocks/BlogPreviewBlock').then(mod => mod.BlogPreviewBlock));
const ServiceGridBlock = dynamic(() => import('./blocks/ServiceGridBlock').then(mod => mod.ServiceGridBlock));
const ServiceMatrixBlock = dynamic(() => import('./blocks/ServiceMatrixBlock').then(mod => mod.ServiceMatrixBlock));
const PromotionsBlock = dynamic(() => import('./blocks/PromotionsBlock').then(mod => mod.PromotionsBlock));
const ReviewsHubBlock = dynamic(() => import('./blocks/ReviewsHubBlock').then(mod => mod.ReviewsHubBlock));
const BeautyJourneysBlock = dynamic(() => import('./blocks/BeautyJourneysBlock').then(mod => mod.BeautyJourneysBlock));
const ServiceSearchBlock = dynamic(() => import('./blocks/ServiceSearchBlock').then(mod => mod.ServiceSearchBlock));
const PackagesListBlock = dynamic(() => import('./blocks/PackagesListBlock').then(mod => mod.PackagesListBlock));
const ProductsListBlock = dynamic(() => import('./blocks/ProductsListBlock').then(mod => mod.ProductsListBlock));
const ProductGridBlock = dynamic(() => import('./blocks/ProductGridBlock').then(mod => mod.ProductGridBlock));
const ProductDetailBlock = dynamic(() => import('./blocks/ProductDetailBlock').then(mod => mod.ProductDetailBlock));
const VideoGalleryBlock = dynamic(() => import('./blocks/VideoGalleryBlock').then(mod => mod.VideoGalleryBlock));
const TeamBlock = dynamic(() => import('./blocks/TeamBlock').then(mod => mod.TeamBlock));
const FacilitiesBlock = dynamic(() => import('./blocks/FacilitiesBlock').then(mod => mod.FacilitiesBlock));
const AwardsBlock = dynamic(() => import('./blocks/AwardsBlock').then(mod => mod.AwardsBlock));
const PricingBlock = dynamic(() => import('./blocks/PricingBlock').then(mod => mod.PricingBlock));
const ContactLocationsBlock = dynamic(() => import('./blocks/ContactLocationsBlock').then(mod => mod.ContactLocationsBlock));
const ContactFormBlock = dynamic(() => import('./blocks/ContactFormBlock').then(mod => mod.ContactFormBlock));
```

---


### Documentation
#### [MODIFY] [CMS-BLOCKS-AUDIT.md](file:///c:/Khach%20hang/IVY%20spa/docs/audit/CMS-BLOCKS-AUDIT.md)
- Update status of `SectionBlock` and `FacilitiesBlock`.

## UI/UX & Design Alignment Plan (New)
**Goal:** Ensure all blocks expose necessary fields to match the original High-Fidelity Design and Hardcoded HTML components.

### 1. Gap Analysis
- Compare `BlockFields.tsx` (Editor UI) vs. `RenderBlocks.tsx` (Frontend) vs. Original HTML.
- Identify missing fields (e.g., specific margins, alignment options, variant styles, icon selectors).

### 2. Enhancement Strategy
- **Universal Settings**: Add a `BlockSettings` group to ALL blocks via a Higher-Order Component or shared field definition (already started with `SectionBlock`, expand to others).
    - Padding (Top/Bottom)
    - Background Color / Image
    - Animation Entrance (Fade, Slide)
- **Specific Block upgrades**:
    - `HeroBlock`: Add layout variants (Center, Left, Right), Overlay opacity control.
    - `ServiceCard`: Add "Badge" text field, "Discount" toggle.
    - `MapBlock`: Add "Custom Marker" upload.

### 3. Implementation Steps
- Update Block Definitions (Payload Schema)
- Update `BlockFields.tsx` (Admin UI)
- Update `RenderBlocks.tsx` & Component implementation (Frontend)

## Page Editor & Dynamic Data Integration (New)
**Goal:** Ensure Page Editor runs on the webapp layout and fully utilizes dynamic CMS data.

### 1. Data Flow Analysis
- `PageEditor.tsx` receives `services`, `staff`, `categories`, `packages` via props.
- **Action Item:** Verify `getServices`, `getStaff`, `getCategories`, `getPackages` actions fetch *all* required fields (images, specific metadata) for preview.

### 2. Dynamic Block Checklist
- [ ] **Service Blocks** (`ServiceGrid`, `ServiceMatrix`): Ensure they read from `services` prop in Editor and `services` collection in Frontend.
- [ ] **Team Block**: Ensure it reads from `staff` prop/collection.
- [ ] **Product Blocks**: Ensure they read from `products` collection (need to add `products` prop to `PageEditor` if missing).
- [ ] **Review Blocks**: Ensure they read from `reviews` collection.

### 3. Settings Standardization
- **Universal Settings Schema**:
    ```typescript
    {
      name: 'settings',
      type: 'group',
      fields: [
        { name: 'id', type: 'text' },
        { name: 'className', type: 'text' },
        { name: 'paddingTop', type: 'select', options: ['none', 'sm', 'md', 'lg', 'xl'] },
        { name: 'paddingBottom', type: 'select', options: ['none', 'sm', 'md', 'lg', 'xl'] },
        { name: 'backgroundColor', type: 'select', options: ['white', 'gray', 'black', 'primary'] },
        { name: 'theme', type: 'select', options: ['light', 'dark'] },
      ]
    }
    ```
- **Action Item:** Apply this schema to ALL block definitions in `src/modules/content/blocks/*.ts`.

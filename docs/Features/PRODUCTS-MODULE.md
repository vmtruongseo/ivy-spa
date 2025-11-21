# Products Module Documentation

**Version:** 1.0.0  
**Date Created:** November 17, 2025  
**Last Updated:** November 19, 2025  
**Status:** ✅ Complete & Production Ready

---

## Overview

Products module cho phép hiển thị và quản lý sản phẩm chăm sóc da/mỹ phẩm trên website IVY Beauty Spa. Hỗ trợ accordion view, grid/list toggle, search, sort, filter theo category.

---

## File Structure

```
Website/
├── products.html                           # Main products page
├── assets/
│   ├── data/
│   │   └── products.json                   # Products data (6 products, 4 categories)
│   └── js/
│       └── dist/
│           └── pages/
│               └── products-list.js        # Compiled TypeScript module
├── components/
│   └── products/
│       ├── products-hero.html             # Hero section
│       └── products-list.html             # Products accordion/grid component

Website-TypeScript/
└── assets/
    └── js/
        └── src/
            └── pages/
                └── products-list.ts        # TypeScript source
```

---

## Data Schema

### Product Object (`products.json`)

```typescript
interface Product {
  id: string;                    // Unique identifier
  name: {
    vi: string;
    en: string;
  };
  category: string;              // Category ID (skincare, cosmetics, etc.)
  brand: string;                 // Brand name
  price: number;                 // Price in dollars
  salePrice?: number;           // Sale price (if on sale)
  image: string;                // Product image path
  rating: number;               // 0-5 stars
  reviewCount: number;          // Number of reviews
  description: {
    vi: string;
    en: string;
  };
  benefits?: string[];          // Key benefits
  ingredients?: string[];       // Main ingredients
  usage?: {
    vi: string;
    en: string;
  };
  bestseller?: boolean;         // Bestseller badge
  new?: boolean;                // New product badge
  stock?: string;               // Stock status: "in-stock" | "low-stock" | "out-of-stock"
}

interface ProductCategory {
  id: string;
  name: { vi: string; en: string };
  description?: { vi: string; en: string };
  icon?: string;                // Material icon name
}
```

### Sample Data

```json
{
  "categories": [
    {
      "id": "skincare",
      "name": { "vi": "Chăm Sóc Da", "en": "Skincare" },
      "icon": "spa"
    },
    {
      "id": "cosmetics",
      "name": { "vi": "Mỹ Phẩm", "en": "Cosmetics" },
      "icon": "brush"
    }
  ],
  "products": [
    {
      "id": "skinceuticals-ce-ferulic",
      "name": {
        "vi": "SkinCeuticals C E Ferulic",
        "en": "SkinCeuticals C E Ferulic"
      },
      "category": "skincare",
      "brand": "SkinCeuticals",
      "price": 169,
      "rating": 4.8,
      "reviewCount": 234,
      "bestseller": true,
      "benefits": ["Chống oxy hóa", "Làm sáng da", "Giảm nếp nhăn"],
      "stock": "in-stock"
    }
  ]
}
```

---

## Features

### 1. **Accordion View (Default)**
- Categories display as collapsible sections
- Click header to expand/collapse
- Smooth height animation
- Icon rotation (expand_more → rotate 180deg)

### 2. **Grid/List View Toggle**
- Grid: 3 columns on desktop, responsive
- List: Single column, horizontal layout
- Persists preference (localStorage)

### 3. **Search**
- Real-time search
- Searches: product name, brand, description, benefits
- Case-insensitive
- Debounced input (300ms)

### 4. **Sort Options**
- Name (A-Z, Z-A)
- Price (Low to High, High to Low)
- Rating (Highest First)
- Newest First

### 5. **Category Filter**
- Filter by single category
- "All Products" option
- Badge count per category

### 6. **Product Card Features**
- Badges: Bestseller, New, Sale
- Stock status indicator
- Star rating (filled/empty)
- Review count
- Add to cart placeholder button
- Image lazy loading with fallback

---

## TypeScript Module API

### Public Functions

```typescript
// Main initialization
function initProductsPage(): Promise<void>

// View toggle
function toggleView(viewType: 'grid' | 'list'): void

// Sort
function sortProducts(sortBy: string): void

// Category filter
function filterByCategory(categoryId: string): void

// Search
function searchProducts(query: string): void

// Accordion
function toggleAccordion(categoryId: string): void
```

### Window Globals

```typescript
window.initProductsPage: () => Promise<void>
window.toggleView: (viewType: 'grid' | 'list') => void
window.sortProducts: (sortBy: string) => void
window.filterByCategory: (categoryId: string) => void
window.searchProducts: (query: string) => void
window.toggleAccordion: (categoryId: string) => void
window.addToCart: (productId: string) => void // Placeholder
```

---

## Usage Examples

### Initialize Page

```javascript
// Auto-initialized on DOMContentLoaded
// Or manually:
if (window.initProductsPage) {
    await window.initProductsPage();
}
```

### Toggle View

```html
<button onclick="toggleView('grid')">Grid View</button>
<button onclick="toggleView('list')">List View</button>
```

### Filter by Category

```html
<button onclick="filterByCategory('skincare')">Skincare</button>
<button onclick="filterByCategory('')">All Products</button>
```

### Sort Products

```html
<select onchange="sortProducts(this.value)">
  <option value="name-asc">Name (A-Z)</option>
  <option value="price-asc">Price (Low to High)</option>
  <option value="rating-desc">Highest Rated</option>
</select>
```

---

## CSS Classes

### Container Classes
- `.products-page` - Page wrapper
- `.products-hero` - Hero section
- `.products-list-section` - Main content area

### Accordion Classes
- `.products-accordion` - Accordion container
- `.accordion-item` - Single category section
- `.accordion-header` - Clickable header
- `.accordion-header.active` - Expanded state
- `.accordion-content` - Products container
- `.accordion-content.active` - Visible state

### View Classes
- `.products-grid` - Grid layout (default)
- `.products-list` - List layout
- `.view-toggle-buttons` - View switcher container

### Product Card Classes
- `.product-card` - Card container
- `.product-card-image` - Image wrapper
- `.product-card-badges` - Badges container
- `.badge-bestseller` - Bestseller badge
- `.badge-new` - New badge
- `.badge-sale` - Sale badge
- `.product-card-body` - Content area
- `.product-rating` - Star rating
- `.product-price` - Price display
- `.stock-status.in-stock` - Green indicator
- `.stock-status.low-stock` - Yellow indicator
- `.stock-status.out-of-stock` - Red indicator

---

## Responsive Breakpoints

```css
/* Desktop (default): 3 columns grid */
grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));

/* Tablet (< 1024px): 2 columns */
grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));

/* Mobile (< 768px): 1 column */
grid-template-columns: 1fr;

/* Small Mobile (< 480px): Optimized spacing */
padding: 16px;
gap: 16px;
```

---

## Performance Optimizations

1. **Lazy Image Loading**: Uses `loading="lazy"` attribute
2. **Debounced Search**: 300ms delay before search execution
3. **LocalStorage Cache**: Saves view preference
4. **Efficient Re-rendering**: Only updates changed DOM elements
5. **CSS Transitions**: GPU-accelerated transforms

---

## Accessibility Features

- ✅ Keyboard navigation (Tab, Enter)
- ✅ ARIA labels on interactive elements
- ✅ Focus indicators
- ✅ Alt text for all images
- ✅ Semantic HTML structure
- ✅ Screen reader friendly

---

## Browser Compatibility

- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+
- ✅ Mobile browsers (iOS Safari, Chrome Mobile)

---

## Known Limitations

1. **Cart Functionality**: Currently placeholder (no backend integration)
2. **Product Details Page**: Not yet implemented (planned)
3. **Image Optimization**: Using external Unsplash images (plan to use local optimized images)
4. **Reviews System**: Static data (no user-generated reviews yet)

---

## Future Enhancements

- [ ] Product detail page with full description
- [ ] Shopping cart with checkout
- [ ] User reviews & ratings
- [ ] Product comparison tool
- [ ] Wishlist functionality
- [ ] Stock notifications
- [ ] Related products recommendations
- [ ] Price history tracking

---

## Testing Checklist

**Functionality:**
- [x] Products load from JSON
- [x] Accordion expand/collapse works
- [x] Grid/List toggle works
- [x] Search filters correctly
- [x] Sort changes order
- [x] Category filter works
- [x] Badges display correctly
- [x] Rating stars render

**Responsive:**
- [x] Mobile layout (< 768px)
- [x] Tablet layout (< 1024px)
- [x] Desktop layout (≥ 1024px)

**Performance:**
- [x] Images lazy load
- [x] Search is debounced
- [x] No layout shift

**Accessibility:**
- [x] Keyboard navigation
- [x] Screen reader compatible
- [x] Alt text present

---

## Troubleshooting

### Products not loading
**Symptoms:** Empty page, no products shown  
**Causes:**
- `products.json` file missing or malformed
- JavaScript error in console

**Solutions:**
1. Check browser console for errors
2. Verify `products.json` path: `assets/data/products.json`
3. Validate JSON syntax (use JSONLint)
4. Check network tab for 404 errors

### Search not working
**Symptoms:** Typing doesn't filter products  
**Causes:**
- `searchProducts()` not defined
- Input event not attached

**Solutions:**
1. Check `window.searchProducts` exists in console
2. Verify input has `onkeyup="searchProducts(this.value)"`
3. Check TypeScript compiled correctly

### Accordion not expanding
**Symptoms:** Click header but content stays hidden  
**Causes:**
- `toggleAccordion()` not defined
- CSS transition conflict

**Solutions:**
1. Check `.accordion-content.active` has `max-height: 5000px`
2. Verify header has `onclick="toggleAccordion('category-id')"`
3. Check console for JavaScript errors

---

## Related Documentation

- [TypeScript Conversion Plan](../Root_Docs/TYPESCRIPT-CONVERSION-PLAN.md)
- [Products Data Schema](../Data_Schema/products-schema.md) *(if exists)*
- [Shopping Cart Module](../Features/shopping-cart.md) *(planned)*

---

## Changelog

### v1.0.0 (2025-11-17)
- ✅ Initial release
- ✅ 6 products across 4 categories
- ✅ Accordion view with grid/list toggle
- ✅ Search, sort, filter functionality
- ✅ TypeScript module compiled successfully
- ✅ Responsive design
- ✅ Accessibility features

### v1.0.1 (2025-11-19)
- 🔧 Fixed CSS/component paths (404 errors)
- 🔧 Fixed TypeScript unused variable errors
- 📝 Added documentation

---

**Maintained by:** IVY Beauty Spa Development Team  
**Support:** Check GitHub issues or contact dev team

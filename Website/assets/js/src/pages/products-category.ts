/**
 * Products Category Page - Filter products by category
 * 
 * URL: products-category.html?category=skincare
 * 
 * Features:
 * - Load products from JSON filtered by category
 * - Search within category
 * - Sort products (price, rating, bestseller)
 * - View toggle (grid/list/card)
 * - Add to cart functionality
 * - i18n support
 * 
 * @module products-category
 */

import type { Product } from '../../types/ecommerce.js';

// State
let allProducts: Product[] = [];
let filteredProducts: Product[] = [];
let currentCategory: string = '';
let currentSort: string = 'default';
let currentLang: 'vi' | 'en' = 'vi';

/**
 * Initialize products category page
 */
async function init(): Promise<void> {
  console.log('[ProductsCategory] Initializing...');

  // Get category from URL or window global
  const urlParams = new URLSearchParams(window.location.search);
  currentCategory = urlParams.get('category') || (window as any).currentProductCategory || 'skincare';
  currentLang = (localStorage.getItem('ivy_language') as 'vi' | 'en') || 'vi';

  console.log(`[ProductsCategory] Category: ${currentCategory}, Language: ${currentLang}`);

  // Load products data
  await loadProducts();

  // Setup event listeners
  setupEventListeners();

  // Initial render
  renderProducts();

  // Listen for language changes
  window.addEventListener('languageChanged', handleLanguageChange);
  window.addEventListener('languagechange', handleLanguageChange);

  console.log('[ProductsCategory] ✅ Initialization complete');
}

/**
 * Load products from JSON file
 */
async function loadProducts(): Promise<void> {
  try {
    const response = await fetch('assets/data/products.json');
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    allProducts = data.products || [];

    // Filter by category
    filteredProducts = allProducts.filter(product => 
      product.category === currentCategory
    );

    console.log(`[ProductsCategory] Loaded ${filteredProducts.length} products in category: ${currentCategory}`);

    // Update products count in hero
    updateProductsCount();

  } catch (error) {
    console.error('[ProductsCategory] Error loading products:', error);
    allProducts = [];
    filteredProducts = [];
  }
}

/**
 * Update products count in category hero
 */
function updateProductsCount(): void {
  const countEl = document.getElementById('productsCount');
  if (countEl) {
    countEl.textContent = filteredProducts.length.toString();
  }
}

/**
 * Setup event listeners
 */
function setupEventListeners(): void {
  // Search input
  const searchInput = document.getElementById('categoryProductsSearch') as HTMLInputElement;
  if (searchInput) {
    searchInput.addEventListener('input', handleSearch);
  }

  // Sort select
  const sortSelect = document.getElementById('categoryProductsSort') as HTMLSelectElement;
  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      currentSort = (e.target as HTMLSelectElement).value;
      renderProducts();
    });
  }

  // View toggle buttons
  const viewBtns = document.querySelectorAll('.view-btn');
  viewBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      const view = (e.currentTarget as HTMLElement).dataset['view'] as 'grid' | 'list' | 'card';
      switchView(view);
    });
  });
}

/**
 * Handle search input
 */
function handleSearch(event: Event): void {
  const searchTerm = (event.target as HTMLInputElement).value.toLowerCase().trim();

  if (!searchTerm) {
    // Reset to category filter only
    filteredProducts = allProducts.filter(p => p.category === currentCategory);
  } else {
    // Search within category
    filteredProducts = allProducts.filter(product => {
      if (product.category !== currentCategory) return false;

      const nameMatch = product.name[currentLang].toLowerCase().includes(searchTerm);
      const descMatch = product.description?.[currentLang]?.toLowerCase().includes(searchTerm) || false;
      const brandMatch = product.brand?.toLowerCase().includes(searchTerm) || false;

      return nameMatch || descMatch || brandMatch;
    });
  }

  console.log(`[ProductsCategory] Search: "${searchTerm}" - ${filteredProducts.length} results`);
  renderProducts();
}

/**
 * Switch view mode
 */
function switchView(view: 'grid' | 'list' | 'card'): void {
  // Update active button
  const viewBtns = document.querySelectorAll('.view-btn');
  viewBtns.forEach(btn => {
    if ((btn as HTMLElement).dataset['view'] === view) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  // Update grid class
  const grid = document.getElementById('categoryProductsGrid');
  if (grid) {
    grid.className = `products-grid view-${view}`;
  }

  // Re-render with new view
  renderProducts();

  console.log(`[ProductsCategory] Switched to ${view} view`);
}

/**
 * Render products grid
 */
function renderProducts(): void {
  const gridContainer = document.getElementById('categoryProductsGrid');
  const emptyState = document.getElementById('emptyState');

  if (!gridContainer) {
    console.warn('[ProductsCategory] Grid container not found');
    return;
  }

  // Sort products
  const sorted = sortProducts([...filteredProducts]);

  if (sorted.length === 0) {
    // Show empty state
    gridContainer.innerHTML = '';
    if (emptyState) {
      emptyState.classList.remove('hidden');
    }
    return;
  }

  // Hide empty state
  if (emptyState) {
    emptyState.classList.add('hidden');
  }

  // Render product cards
  gridContainer.innerHTML = sorted.map(product => renderProductCard(product)).join('');

  // Attach event listeners to add-to-cart buttons
  attachCartListeners();

  console.log(`[ProductsCategory] Rendered ${sorted.length} products`);
}

/**
 * Sort products based on current sort option
 */
function sortProducts(products: Product[]): Product[] {
  switch (currentSort) {
    case 'price-low':
      return products.sort((a, b) => (a.price || 0) - (b.price || 0));
    case 'price-high':
      return products.sort((a, b) => (b.price || 0) - (a.price || 0));
    case 'rating':
      return products.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    case 'bestseller':
      return products.sort((a, b) => {
        if (a.bestseller && !b.bestseller) return -1;
        if (!a.bestseller && b.bestseller) return 1;
        return 0;
      });
    case 'new':
      return products.sort((a, b) => {
        if (a.new && !b.new) return -1;
        if (!a.new && b.new) return 1;
        return 0;
      });
    default:
      return products; // Default order
  }
}

/**
 * Render single product card
 */
function renderProductCard(product: Product): string {
  const price = product.price?.toLocaleString('vi-VN') || 'Liên hệ';
  const oldPrice = product.originalPrice ? product.originalPrice.toLocaleString('vi-VN') : null;
  const discount = product.discount || 0;
  const rating = product.rating || 0;
  const reviewCount = product.reviewCount || 0;
  const image = product.image || 'assets/images/products/placeholder.jpg';

  return `
    <div class="product-card" data-product-id="${product.id}">
      
      <!-- Product Image -->
      <div class="product-image-wrapper">
        ${discount > 0 ? `<div class="product-badge">-${discount}%</div>` : ''}
        <a href="product-detail.html?id=${product.id}">
          <img src="${image}" alt="${product.name[currentLang]}" class="product-image" loading="lazy">
        </a>
      </div>

      <!-- Product Info -->
      <div class="product-info">
        
        <!-- Brand -->
        ${product.brand ? `<div class="product-brand">${product.brand}</div>` : ''}

        <!-- Name -->
        <h3 class="product-name">
          <a href="product-detail.html?id=${product.id}">${product.name[currentLang]}</a>
        </h3>

        <!-- Rating -->
        ${rating > 0 ? `
          <div class="product-rating">
            <div class="stars">${renderStars(rating)}</div>
            <span class="review-count">(${reviewCount})</span>
          </div>
        ` : ''}

        <!-- Price -->
        <div class="product-price">
          <span class="current-price">${price} VNĐ</span>
          ${oldPrice ? `<span class="old-price">${oldPrice} VNĐ</span>` : ''}
        </div>

        <!-- Add to Cart Button -->
        <button class="btn-add-to-cart" data-product-id="${product.id}">
          <i class="material-icons">shopping_cart</i>
          <span>Thêm Vào Giỏ</span>
        </button>

      </div>

    </div>
  `;
}

/**
 * Render star rating
 */
function renderStars(rating: number): string {
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.5;
  const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

  let html = '';
  
  // Full stars
  for (let i = 0; i < fullStars; i++) {
    html += '<i class="material-icons star-filled">star</i>';
  }
  
  // Half star
  if (hasHalfStar) {
    html += '<i class="material-icons star-half">star_half</i>';
  }
  
  // Empty stars
  for (let i = 0; i < emptyStars; i++) {
    html += '<i class="material-icons star-empty">star_border</i>';
  }

  return html;
}

/**
 * Attach event listeners to add-to-cart buttons
 */
function attachCartListeners(): void {
  const addToCartBtns = document.querySelectorAll('.btn-add-to-cart');
  
  addToCartBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const productId = (e.currentTarget as HTMLElement).dataset['productId'];
      if (productId) {
        addToCart(productId);
      }
    });
  });
}

/**
 * Add product to cart
 */
function addToCart(productId: string): void {
  const product = allProducts.find(p => p.id === productId);
  if (!product) {
    console.warn('[ProductsCategory] Product not found:', productId);
    return;
  }

  // Get current language for name conversion
  const currentLang = (localStorage.getItem('ivy_language') as 'vi' | 'en') || 'vi';

  // Get existing cart
  const cartData = localStorage.getItem('ivySpaCart');
  const cart = cartData ? JSON.parse(cartData) : [];

  // Check if product already in cart
  const existingItem = cart.find((item: any) => item.id === productId);

  if (existingItem) {
    // Increase quantity
    existingItem.quantity += 1;
    
    // CRITICAL: Migrate old name format (object) to string
    if (existingItem.name && typeof existingItem.name === 'object') {
      existingItem.name = existingItem.name[currentLang] || existingItem.name.vi || existingItem.name.en || 'Product';
    }
    
    // Add missing fields
    if (!existingItem.brand) existingItem.brand = product.brand || 'IVY Beauty';
    if (!existingItem.image || existingItem.image.includes('data:image')) {
      existingItem.image = product.image && !product.image.includes('data:image')
        ? product.image
        : (product.images && product.images.length > 0 ? product.images[0] : product.image);
    }
    
    console.log(`[ProductsCategory] Updated quantity for ${product.name[currentLang]}: ${existingItem.quantity}`);
  } else {
    // Add new item with proper structure
    // CRITICAL: Use imageUrl (not product.image which may be lazy placeholder)
    const imageUrl = product.image && !product.image.includes('data:image') 
      ? product.image 
      : (product.images && product.images.length > 0 ? product.images[0] : product.image);
    
    cart.push({
      id: product.id,
      name: typeof product.name === 'object' ? product.name[currentLang] : product.name,
      brand: product.brand || 'IVY Beauty',
      price: product.price,
      originalPrice: product.originalPrice,
      image: imageUrl,
      volume: product.volume,
      quantity: 1,
      category: product.category
    });
    console.log(`[ProductsCategory] Added to cart: ${product.name[currentLang]}`);
  }

  // Save cart
  localStorage.setItem('ivySpaCart', JSON.stringify(cart));

  // Trigger cart update event
  window.dispatchEvent(new CustomEvent('cartUpdated', { detail: { cart } }));

  // Show feedback (if cart sidebar exists)
  if (typeof (window as any).openCartSidebar === 'function') {
    (window as any).openCartSidebar();
  }

  // Visual feedback on button
  const btn = document.querySelector(`[data-product-id="${productId}"].btn-add-to-cart`);
  if (btn) {
    const originalText = btn.innerHTML;
    btn.innerHTML = '<i class="material-icons">check</i><span>Đã Thêm!</span>';
    btn.classList.add('added');
    
    setTimeout(() => {
      btn.innerHTML = originalText;
      btn.classList.remove('added');
    }, 2000);
  }
}

/**
 * Handle language change
 */
function handleLanguageChange(): void {
  const newLang = (localStorage.getItem('ivy_language') as 'vi' | 'en') || 'vi';
  
  if (newLang !== currentLang) {
    console.log(`[ProductsCategory] Language changed: ${currentLang} → ${newLang}`);
    currentLang = newLang;
    renderProducts();
  }
}

// Export for global access
export { init };

// Auto-initialize
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

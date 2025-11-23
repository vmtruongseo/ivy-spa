/**
 * Products List with Category Accordion
 * Features: Multi-view (grid/list), category filtering, search, sorting, accordion
 * 
 * @module pages/products-list
 * @version 1.0.0 (TypeScript)
 */

import type { Language } from '../../types/global.js';

// ========================================
// TYPE DEFINITIONS
// ========================================

/**
 * Product Category
 */
interface ProductCategory {
    id: string;
    name: { vi: string; en: string };
    icon: string;
    color: string;
    description: { vi: string; en: string };
}

/**
 * Product interface
 */
interface Product {
    id: string;
    slug: string;
    name: { vi: string; en: string };
    category: string;
    brand: string;
    price: number;
    originalPrice: number | null;
    currency: string;
    image: string;
    images: string[];
    description: { vi: string; en: string };
    shortDescription: { vi: string; en: string };
    ingredients: { vi: string; en: string };
    howToUse: { vi: string; en: string };
    volume: string;
    shades?: string[];
    inStock: boolean;
    stockQuantity: number;
    rating: number;
    reviewCount: number;
    tags: string[];
    featured: boolean;
    bestseller: boolean;
    new: boolean;
    benefits: { vi: string[]; en: string[] };
    suitableFor: { vi: string; en: string };
}

/**
 * Products data container
 */
interface ProductsData {
    categories: ProductCategory[];
    products: Product[];
}

/**
 * View mode type
 */
type ViewMode = 'grid' | 'list' | 'card';

/**
 * Sort options
 */
type SortBy = 'default' | 'price-low' | 'price-high' | 'rating' | 'bestseller' | 'new';

// Extend Window interface
declare global {
    interface Window {
        productsListModule?: boolean;
        toggleProductsCategoryFilter?: () => void;
        toggleProductsCategory?: (categoryId: string) => void;
        clearProductsFilter?: () => void;
        switchProductsView?: (view: ViewMode) => void;
        toggleProductsCategoryAccordion?: (categoryId: string) => void;
        expandAllProductsCategories?: () => void;
        collapseAllProductsCategories?: () => void;
        sortProducts?: (sortBy: SortBy) => void;
        initProductsList?: () => Promise<void>;
        openProductDetail?: (productId: string) => void;
        // addToCart is defined in ecommerce.d.ts
    }
}

// ========================================
// STATE
// ========================================

// Prevent multiple initializations
if (typeof window.productsListModule !== 'undefined') {
    console.log('[Products List] Already loaded, skipping re-initialization');
} else {
    window.productsListModule = true;

    let productsData: ProductsData = {
        categories: [],
        products: []
    };

    let selectedCategories: Set<string> = new Set();
    let expandedCategories: Set<string> = new Set();
    let currentView: ViewMode = 'card';
    let currentSortBy: SortBy = 'default';
    let currentLanguage: Language = 'vi';
    let searchTimeout: number | null = null;

// ========================================
// DATA LOADING
// ========================================

/**
 * Load products data from JSON
 */
async function loadProductsData(): Promise<void> {
    try {
        const response = await fetch('assets/data/products.json');
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data: ProductsData = await response.json();
        productsData = data;

        // Expand all categories by default
        productsData.categories.forEach(cat => {
            expandedCategories.add(cat.id);
        });

        // Load saved view preference
        const savedView = localStorage.getItem('productsView');
        if (savedView === 'grid' || savedView === 'list' || savedView === 'card') {
            currentView = savedView as ViewMode;
        }

    } catch (error) {
        console.error('[Products List] Error loading data:', error);
        productsData = { categories: [], products: [] };
    }
}

/**
 * Get current language from i18n system
 */
function getCurrentLanguage(): Language {
    if (typeof window.i18n !== 'undefined' && window.i18n.currentLanguage) {
        return window.i18n.currentLanguage;
    }
    return 'vi';
}

// ========================================
// CATEGORY ACCORDION
// ========================================

/**
 * Toggle category accordion open/close
 */
window.toggleProductsCategoryAccordion = function(categoryId: string): void {
    if (expandedCategories.has(categoryId)) {
        expandedCategories.delete(categoryId);
    } else {
        expandedCategories.add(categoryId);
    }

    const accordion = document.querySelector(`[data-category="${categoryId}"]`);
    if (accordion) {
        accordion.classList.toggle('expanded');
    }
};

/**
 * Expand all category accordions
 */
window.expandAllProductsCategories = function(): void {
    productsData.categories.forEach(category => {
        expandedCategories.add(category.id);
    });
    renderProducts();
};

/**
 * Collapse all category accordions
 */
window.collapseAllProductsCategories = function(): void {
    expandedCategories.clear();
    renderProducts();
};

// ========================================
// CATEGORY FILTER
// ========================================

/**
 * Toggle category filter visibility
 */
window.toggleProductsCategoryFilter = function(): void {
    const filterWrapper = document.getElementById('productsCategoryFilter');
    if (filterWrapper) {
        filterWrapper.classList.toggle('show');
    }
};

/**
 * Toggle category selection for filtering
 */
window.toggleProductsCategory = function(categoryId: string): void {
    if (selectedCategories.has(categoryId)) {
        selectedCategories.delete(categoryId);
    } else {
        selectedCategories.add(categoryId);
    }
    renderCategoryFilter();
    renderProducts();
};

/**
 * Clear all category filters
 */
window.clearProductsFilter = function(): void {
    selectedCategories.clear();
    renderCategoryFilter();
    renderProducts();
};

/**
 * Render category filter pills
 */
function renderCategoryFilter(): void {
    const filterWrapper = document.getElementById('productsCategoryFilter');
    if (!filterWrapper) return;

    let html = '<div class="category-pills">';

    productsData.categories.forEach(category => {
        const name = category.name[currentLanguage] || category.name.vi;
        const isActive = selectedCategories.has(category.id);
        html += `
            <button 
                class="category-pill ${isActive ? 'active' : ''}"
                onclick="toggleProductsCategory('${category.id}')"
            >
                <i class="material-icons">${category.icon}</i>
                ${name}
            </button>
        `;
    });

    if (selectedCategories.size > 0) {
        html += `
            <button class="category-pill" onclick="clearProductsFilter()">
                <i class="material-icons">clear</i>
                ${currentLanguage === 'vi' ? 'Xóa Bộ Lọc' : 'Clear Filter'}
            </button>
        `;
    }

    html += '</div>';
    filterWrapper.innerHTML = html;
}

// ========================================
// SEARCH
// ========================================

/**
 * Setup search functionality
 */
function setupSearch(): void {
    const searchInput = document.getElementById('productsSearch') as HTMLInputElement;
    if (!searchInput) return;

    searchInput.addEventListener('input', (e) => {
        const query = (e.target as HTMLInputElement).value.trim();

        if (searchTimeout) {
            clearTimeout(searchTimeout);
        }

        searchTimeout = window.setTimeout(() => {
            performSearch(query);
        }, 300);
    });

    // Hide results when clicking outside
    document.addEventListener('click', (e) => {
        const target = e.target as HTMLElement;
        if (!target.closest('.search-wrapper')) {
            const resultsDropdown = document.getElementById('productsSearchResults');
            if (resultsDropdown) {
                resultsDropdown.classList.remove('show');
            }
        }
    });
}

/**
 * Perform product search
 */
function performSearch(query: string): void {
    const resultsDropdown = document.getElementById('productsSearchResults');
    if (!resultsDropdown) return;

    if (query.length < 2) {
        resultsDropdown.classList.remove('show');
        return;
    }

    const queryLower = query.toLowerCase();
    const results = productsData.products.filter(product => {
        const nameVi = product.name.vi.toLowerCase();
        const nameEn = product.name.en.toLowerCase();
        const brand = product.brand.toLowerCase();
        const descVi = product.shortDescription.vi.toLowerCase();
        const descEn = product.shortDescription.en.toLowerCase();

        return nameVi.includes(queryLower) || 
               nameEn.includes(queryLower) ||
               brand.includes(queryLower) ||
               descVi.includes(queryLower) ||
               descEn.includes(queryLower);
    }).slice(0, 5); // Limit to 5 results

    if (results.length === 0) {
        resultsDropdown.innerHTML = `
            <div style="padding: 16px; text-align: center; color: var(--text-tertiary);">
                ${currentLanguage === 'vi' ? 'Không tìm thấy sản phẩm' : 'No products found'}
            </div>
        `;
        resultsDropdown.classList.add('show');
        return;
    }

    let html = '<div style="padding: 8px;">';
    results.forEach(product => {
        const name = product.name[currentLanguage] || product.name.vi;
        html += `
            <a href="product-detail.html?id=${product.id}" 
               style="display: flex; align-items: center; gap: 12px; padding: 12px; border-radius: 8px; text-decoration: none; color: inherit; transition: background 0.2s;">
                <img src="${product.image}" alt="${name}" 
                     style="width: 48px; height: 48px; object-fit: cover; border-radius: 8px;">
                <div style="flex: 1; min-width: 0;">
                    <div style="font-weight: 600; font-size: 14px; margin-bottom: 4px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
                        ${name}
                    </div>
                    <div style="font-size: 12px; color: var(--text-tertiary);">
                        ${product.brand}
                    </div>
                </div>
                <div style="font-weight: 700; color: var(--primary-color); white-space: nowrap;">
                    $${product.price}
                </div>
            </a>
        `;
    });
    html += '</div>';

    resultsDropdown.innerHTML = html;
    resultsDropdown.classList.add('show');
}

// ========================================
// SORTING
// ========================================

/**
 * Sort products
 */
window.sortProducts = function(sortBy: SortBy): void {
    currentSortBy = sortBy;
    renderProducts();
};

/**
 * Sort products array by selected criteria
 */
function sortProductsLogic(products: Product[]): Product[] {
    const sorted = [...products];

    switch (currentSortBy) {
        case 'price-low':
            return sorted.sort((a, b) => a.price - b.price);
        
        case 'price-high':
            return sorted.sort((a, b) => b.price - a.price);
        
        case 'rating':
            return sorted.sort((a, b) => b.rating - a.rating);
        
        case 'bestseller':
            return sorted.sort((a, b) => {
                if (a.bestseller && !b.bestseller) return -1;
                if (!a.bestseller && b.bestseller) return 1;
                return b.reviewCount - a.reviewCount;
            });
        
        case 'new':
            return sorted.sort((a, b) => {
                if (a.new && !b.new) return -1;
                if (!a.new && b.new) return 1;
                return 0;
            });
        
        default:
            return sorted;
    }
}

// ========================================
// VIEW SWITCHING
// ========================================

/**
 * Switch between grid and list view
 */
window.switchProductsView = function(view: ViewMode): void {
    currentView = view;
    localStorage.setItem('productsView', view);
    
    // Update button states
    const gridBtn = document.querySelector('[data-view="grid"]');
    const listBtn = document.querySelector('[data-view="list"]');
    const cardBtn = document.querySelector('[data-view="card"]');
    
    if (gridBtn && listBtn && cardBtn) {
        gridBtn.classList.toggle('active', view === 'grid');
        listBtn.classList.toggle('active', view === 'list');
        cardBtn.classList.toggle('active', view === 'card');
    }
    
    renderProducts();
};

// ========================================
// RENDERING
// ========================================

/**
 * Render products by category with accordion
 */
function renderProducts(): void {
    const displayArea = document.getElementById('productsDisplay');
    if (!displayArea) return;

    // Filter products by selected categories
    let filteredProducts = productsData.products;
    if (selectedCategories.size > 0) {
        filteredProducts = filteredProducts.filter(product => 
            selectedCategories.has(product.category)
        );
    }

    // Sort products
    filteredProducts = sortProductsLogic(filteredProducts);

    // Group by category
    const productsByCategory = new Map<string, Product[]>();
    filteredProducts.forEach(product => {
        if (!productsByCategory.has(product.category)) {
            productsByCategory.set(product.category, []);
        }
        productsByCategory.get(product.category)!.push(product);
    });

    // Render category accordions
    let html = '';

    productsData.categories.forEach(category => {
        const products = productsByCategory.get(category.id) || [];
        if (products.length === 0) return;

        const categoryName = category.name[currentLanguage] || category.name.vi;
        const isExpanded = expandedCategories.has(category.id);
        
        // LIMIT DISPLAY: Show max 6 products per category (like service-matrix shows 4)
        const maxDisplayProducts = 6;
        const displayProducts = products.slice(0, maxDisplayProducts);
        const remainingCount = Math.max(0, products.length - maxDisplayProducts);
        const hasMore = remainingCount > 0;

        html += `
            <div class="products-category-accordion ${isExpanded ? 'expanded' : ''}" 
                 data-category="${category.id}">
                
                <div class="products-category-header" 
                     onclick="toggleProductsCategoryAccordion('${category.id}')">
                    
                    <div class="products-category-title-group">
                        <div class="products-category-icon">
                            <i class="material-icons">${category.icon}</i>
                        </div>
                        <div class="products-category-title">
                            <h3>${categoryName}</h3>
                            <p class="products-category-count">
                                ${products.length} ${currentLanguage === 'vi' ? 'sản phẩm' : 'products'}
                            </p>
                        </div>
                    </div>

                    <div class="products-category-toggle">
                        <i class="material-icons">expand_more</i>
                    </div>
                </div>

                <div class="products-category-content">
                    <div class="products-category-inner">
                        ${currentView === 'list' 
                            ? renderProductsList(displayProducts)
                            : renderProductsGrid(displayProducts)
                        }
                    </div>
                    
                    ${hasMore ? `
                        <div class="products-category-footer" style="padding: 20px; text-align: center; border-top: 1px solid var(--spa-secondary, #E8F8F8);">
                            <a href="products-category.html?category=${category.id}" 
                               class="ivy-btn ivy-btn-secondary" 
                               style="display: inline-flex; align-items: center; gap: 8px;">
                                ${currentLanguage === 'vi' 
                                    ? `Xem Tất Cả ${products.length} Sản Phẩm` 
                                    : `View All ${products.length} Products`
                                }
                                <i class="material-icons">arrow_forward</i>
                            </a>
                        </div>
                    ` : ''}
                </div>
            </div>
        `;
    });

    if (html === '') {
        html = `
            <div class="products-empty">
                <i class="material-icons">inbox</i>
                <h3>${currentLanguage === 'vi' ? 'Không tìm thấy sản phẩm' : 'No products found'}</h3>
                <p>${currentLanguage === 'vi' 
                    ? 'Thử thay đổi bộ lọc hoặc tìm kiếm với từ khóa khác' 
                    : 'Try changing filters or search with different keywords'}</p>
            </div>
        `;
    }

    displayArea.innerHTML = html;
}

/**
 * Render products in grid view
 */
function renderProductsGrid(products: Product[]): string {
    let html = '<div class="products-grid">';
    products.forEach(product => {
        html += renderProductCard(product);
    });
    html += '</div>';
    return html;
}

/**
 * Render products in list view
 */
function renderProductsList(products: Product[]): string {
    let html = '<div class="products-list">';
    products.forEach(product => {
        html += renderProductListItem(product);
    });
    html += '</div>';
    return html;
}

/**
 * Render product card (Card/Grid View with Glassmorphism)
 */
function renderProductCard(product: Product): string {
    const name = product.name[currentLanguage] || product.name.vi;
    const desc = product.shortDescription[currentLanguage] || product.shortDescription.vi;
    const addToCartText = currentLanguage === 'vi' ? 'Thêm Vào Giỏ' : 'Add to Cart';
    const viewDetailsText = currentLanguage === 'vi' ? 'Chi Tiết' : 'Details';
    const outOfStockText = currentLanguage === 'vi' ? 'Hết Hàng' : 'Out of Stock';

    // Bestseller badge (if applicable)
    const badge = product.bestseller || product.new || product.originalPrice ? `
        <div class="product-card-badge">
            <span class="material-icons">${product.bestseller ? 'star' : product.new ? 'fiber_new' : 'local_offer'}</span>
        </div>
    ` : '';

    // Product image with fallback
    const imageUrl = product.image || 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22400%22 height=%22400%22%3E%3Crect fill=%22%230ABAB5%22 width=%22400%22 height=%22400%22/%3E%3C/svg%3E';

    // Rating stars
    const stars = Array(5).fill(0).map((_, i) => {
        return i < Math.floor(product.rating) 
            ? '<i class="material-icons" style="font-size: 16px; color: #FFC107;">star</i>'
            : (i < product.rating 
                ? '<i class="material-icons" style="font-size: 16px; color: #FFC107;">star_half</i>' 
                : '<i class="material-icons" style="font-size: 16px; color: #E0E0E0;">star_outline</i>');
    }).join('');

    return `
        <article class="product-card-overlay">
            ${badge}
            
            <div class="product-card-image">
                <img 
                    src="${imageUrl}" 
                    alt="${name}"
                    onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22400%22 height=%22400%22%3E%3Crect fill=%22%230ABAB5%22 width=%22400%22 height=%22400%22/%3E%3C/svg%3E'"
                >
            </div>

            <div class="product-card-content">
                <div class="product-card-info">
                    <div class="product-card-category">${product.brand}</div>
                    <h3 class="product-card-title">${name}</h3>
                    <div style="display: flex; align-items: center; justify-content: space-between; margin-top: 8px;">
                        <div class="product-card-price">$${product.price}</div>
                        <div style="display: flex; align-items: center; gap: 6px;">
                            <div style="display: flex; align-items: center;">${stars}</div>
                            <span style="font-size: 12px; color: rgba(43, 44, 40, 0.6); font-family: 'Montserrat', sans-serif; white-space: nowrap;">
                                ${product.rating.toFixed(1)} (${product.reviewCount})
                            </span>
                        </div>
                    </div>
                </div>

                <p class="product-card-description">${desc}</p>

                <div class="product-card-actions">
                    ${product.inStock 
                        ? `
                        <button class="product-card-btn btn-book" onclick="addToCart('${product.id}')">
                            <span class="material-icons">shopping_cart</span>
                            <span>${addToCartText}</span>
                        </button>
                        `
                        : `
                        <button class="product-card-btn btn-book" disabled style="opacity: 0.5; cursor: not-allowed;">
                            <span>${outOfStockText}</span>
                        </button>
                        `
                    }
                    <button class="product-card-btn btn-details" onclick="window.location.href='product-detail.html?id=${product.id}'">
                        <span class="material-icons">info</span>
                        <span>${viewDetailsText}</span>
                    </button>
                </div>
            </div>
        </article>
    `;
}

/**
 * Render product list item (List View)
 */
function renderProductListItem(product: Product): string {
    const name = product.name[currentLanguage] || product.name.vi;
    const desc = product.shortDescription[currentLanguage] || product.shortDescription.vi;
    const addToCartText = currentLanguage === 'vi' ? 'Thêm Vào Giỏ' : 'Add to Cart';
    const outOfStockText = currentLanguage === 'vi' ? 'Hết Hàng' : 'Out of Stock';

    const stars = Array(5).fill(0).map((_, i) => {
        return i < Math.floor(product.rating) 
            ? '<i class="material-icons">star</i>'
            : '<i class="material-icons">star_outline</i>';
    }).join('');

    return `
        <article class="product-list-item">
            <div class="product-list-image">
                <img 
                    src="${product.image}" 
                    alt="${name}"
                    onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22200%22 height=%22200%22%3E%3Crect fill=%22%230ABAB5%22 width=%22200%22 height=%22200%22/%3E%3C/svg%3E'"
                >
            </div>

            <div class="product-list-content">
                <div class="product-brand">${product.brand}</div>
                
                <h3>
                    <a href="product-detail.html?id=${product.id}">${name}</a>
                </h3>

                <p class="product-description">${desc}</p>

                <div class="product-rating">
                    <div class="product-stars">${stars}</div>
                    <span class="product-rating-text">${product.rating} (${product.reviewCount})</span>
                </div>
            </div>

            <div class="product-list-actions">
                <div class="product-price-row">
                    <span class="product-price">$${product.price}</span>
                    ${product.originalPrice ? `<span class="product-price-original">$${product.originalPrice}</span>` : ''}
                </div>

                <div class="product-card-actions">
                    ${product.inStock 
                        ? `
                        <button class="product-btn product-btn-primary" onclick="addToCart('${product.id}')">
                            <i class="material-icons">shopping_cart</i>
                            ${addToCartText}
                        </button>
                        `
                        : `
                        <button class="product-btn product-btn-secondary" disabled>
                            ${outOfStockText}
                        </button>
                        `
                    }
                    <button class="product-btn product-btn-secondary" onclick="window.location.href='product-detail.html?id=${product.id}'">
                        <i class="material-icons">visibility</i>
                    </button>
                </div>
            </div>
        </article>
    `;
}

// ========================================
// CART FUNCTIONS (Placeholder)
// ========================================

/**
 * Add product to cart (placeholder for future implementation)
 */
window.addToCart = function(productId: string): void {
    console.log('[Products List] Add to cart:', productId);
    
    // Get product data
    const product = productsData.products.find(p => p.id === productId);
    if (!product) {
        console.error('Product not found:', productId);
        return;
    }
    
    // Create cart item object for cart.js
    const cartItem = {
        id: product.id,
        name: product.name[currentLanguage] || product.name.vi,
        brand: product.brand,
        price: product.price,
        originalPrice: product.originalPrice,
        image: product.image
    };
    
    // Add to cart using global addToCart from cart.js
    // Note: cart.js redefines window.addToCart, so we need to handle recursion
    // Store reference to this function first
    const addToCartProducts = window.addToCart;
    
    // Call cart.js addToCart if it exists
    if (typeof window.addToCart === 'function' && window.addToCart !== addToCartProducts) {
        (window.addToCart as any)(cartItem);
        
        // Open cart sidebar after adding
        setTimeout(() => {
            if (typeof window.openCartSidebar === 'function') {
                window.openCartSidebar();
            }
        }, 300);
    } else {
        // Fallback: Manually add to localStorage
        const stored = localStorage.getItem('ivySpaCart');
        const cart = stored ? JSON.parse(stored) : [];
        
        const existingIndex = cart.findIndex((item: any) => item.id === productId);
        if (existingIndex !== -1) {
            cart[existingIndex].quantity += 1;
            
            // CRITICAL: Migrate old name format (object) to string
            const currentLanguage = (localStorage.getItem('ivy_language') as 'vi' | 'en') || 'vi';
            if (cart[existingIndex].name && typeof cart[existingIndex].name === 'object') {
                cart[existingIndex].name = cart[existingIndex].name[currentLanguage] || cart[existingIndex].name.vi || cart[existingIndex].name.en || 'Product';
            }
            if (!cart[existingIndex].brand) cart[existingIndex].brand = 'IVY Beauty';
        } else {
            cart.push({ ...cartItem, quantity: 1 });
        }
        
        localStorage.setItem('ivySpaCart', JSON.stringify(cart));
        
        // Dispatch cart update event
        window.dispatchEvent(new CustomEvent('cartUpdated', { detail: { cart } }));
        
        // Update cart count if function exists
        if (typeof window.updateCartCount === 'function') {
            window.updateCartCount();
        }
        
        // Open cart sidebar
        if (typeof window.openCartSidebar === 'function') {
            window.openCartSidebar();
        } else {
            // Fallback: Show alert
            alert(currentLanguage === 'vi' 
                ? `Đã thêm "${product.name.vi}" vào giỏ hàng`
                : `Added "${product.name.en}" to cart`);
        }
    }
};

/**
 * Open product detail page
 */
window.openProductDetail = function(productId: string): void {
    window.location.href = `product-detail.html?id=${productId}`;
};

// ========================================
// STICKY CONTROLS
// ========================================

/**
 * Initialize sticky controls scroll effect
 */
function initStickyControls(): void {
    const stickyWrapper = document.getElementById('productsStickyControlsWrapper');
    if (!stickyWrapper) return;

    window.addEventListener('scroll', () => {
        const currentScroll = window.pageYOffset;
        
        if (currentScroll > 100) {
            stickyWrapper.classList.add('scrolled');
        } else {
            stickyWrapper.classList.remove('scrolled');
        }
    });
}

// ========================================
// INITIALIZATION
// ========================================

/**
 * Initialize products list
 */
window.initProductsList = async function(): Promise<void> {
    console.log('[Products List] Initializing...');

    // Wait for productsDisplay element to be available (component loaded)
    const displayArea = document.getElementById('productsDisplay');
    if (!displayArea) {
        console.warn('[Products List] Display area not found, waiting for components...');
        // Retry after a short delay
        setTimeout(() => {
            window.initProductsList?.();
        }, 100);
        return;
    }

    // Get current language
    currentLanguage = getCurrentLanguage();

    // Load products data
    await loadProductsData();

    // Render UI
    renderCategoryFilter();
    renderProducts();

    // Setup search
    setupSearch();

    // Setup sticky controls
    initStickyControls();

    // Update view buttons
    const gridBtn = document.querySelector('[data-view="grid"]');
    const listBtn = document.querySelector('[data-view="list"]');
    const cardBtn = document.querySelector('[data-view="card"]');
    if (gridBtn && listBtn && cardBtn) {
        gridBtn.classList.toggle('active', currentView === 'grid');
        listBtn.classList.toggle('active', currentView === 'list');
        cardBtn.classList.toggle('active', currentView === 'card');
    }

    console.log('[Products List] Initialized successfully');
};

// Auto-initialize
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.initProductsList?.();
    });
} else {
    window.initProductsList?.();
}

// End module guard
}

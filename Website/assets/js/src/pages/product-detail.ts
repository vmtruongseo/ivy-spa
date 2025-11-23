/**
 * Product Detail Page - TypeScript
 * 
 * Handles product detail display with:
 * - URL parameter parsing to load specific product
 * - Image gallery with thumbnail switching
 * - Product tabs (description, benefits, ingredients, how to use)
 * - Quantity controls
 * - Add to cart functionality
 * - Related products display
 * - i18n support
 * 
 * @module pages/product-detail
 */

import type { Language } from '../../types/global.js';
import type { Product } from '../../types/ecommerce.js';

// ========================================
// TYPE DEFINITIONS
// ========================================

interface ProductCategory {
    id: string;
    name: { vi: string; en: string };
    icon: string;
}

interface ProductsData {
    categories: ProductCategory[];
    products: Product[];
}

// ========================================
// STATE
// ========================================

let currentProduct: Product | null = null;
let currentLanguage: Language = 'vi';
let currentQuantity: number = 1;

// ========================================
// INITIALIZATION
// ========================================

/**
 * Initialize product detail page
 */
async function initProductDetail(): Promise<void> {
    console.log('[Product Detail] Initializing...');

    // Get product ID from URL
    const urlParams = new URLSearchParams(window.location.search);
    const productId = urlParams.get('id');

    if (!productId) {
        showError('Product ID not found in URL');
        return;
    }

    // Get current language
    currentLanguage = getCurrentLanguage();

    // Load product data
    await loadProductData(productId);

    if (!currentProduct) {
        showError('Product not found');
        return;
    }

    // Render product
    renderProduct();

    // Setup interactions
    setupQuantityControls();
    setupAddToCart();
    setupTabs();
    setupImageGallery();
    setupWishlist();

    // Load related products
    await loadRelatedProducts();

    console.log('[Product Detail] Initialized successfully');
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

/**
 * Load product data from JSON
 */
async function loadProductData(productId: string): Promise<void> {
    try {
        const response = await fetch('assets/data/products.json');
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data: ProductsData = await response.json();
        
        currentProduct = data.products.find(p => p.id === productId) || null;

        if (!currentProduct) {
            console.error('[Product Detail] Product not found:', productId);
        }

    } catch (error) {
        console.error('[Product Detail] Error loading data:', error);
    }
}

/**
 * Show error message
 */
function showError(message: string): void {
    const container = document.querySelector('.product-detail-container');
    if (container) {
        container.innerHTML = `
            <div style="text-align: center; padding: 60px 20px;">
                <i class="material-icons" style="font-size: 80px; color: #E74C3C;">error_outline</i>
                <h2 style="font-size: 24px; margin: 20px 0;">${message}</h2>
                <a href="products.html" class="btn btn-primary">
                    ${currentLanguage === 'vi' ? 'Quay Lại Trang Sản Phẩm' : 'Back to Products'}
                </a>
            </div>
        `;
    }
}

// ========================================
// RENDERING
// ========================================

/**
 * Render product details
 */
function renderProduct(): void {
    if (!currentProduct) return;

    const name = currentProduct.name[currentLanguage] || currentProduct.name.vi;
    const shortDesc = currentProduct.shortDescription[currentLanguage] || currentProduct.shortDescription.vi;

    // Update page title
    document.title = `${name} | IVY Beauty & Spa`;

    // Breadcrumb
    const breadcrumbCategory = document.getElementById('productBreadcrumbCategory');
    if (breadcrumbCategory) {
        breadcrumbCategory.textContent = currentProduct.brand;
    }

    // Brand
    const brandEl = document.getElementById('productBrand');
    if (brandEl) {
        brandEl.textContent = currentProduct.brand;
    }

    // Title
    const titleEl = document.getElementById('productTitle');
    if (titleEl) {
        titleEl.textContent = name;
    }

    // Rating
    renderRating();

    // Price
    renderPrice();

    // Stock
    renderStock();

    // Short description
    const shortDescEl = document.getElementById('productShortDescription');
    if (shortDescEl) {
        shortDescEl.textContent = shortDesc;
    }

    // Image gallery
    renderImageGallery();

    // Tabs content
    renderTabsContent();
}

/**
 * Render product rating
 */
function renderRating(): void {
    if (!currentProduct) return;

    const ratingEl = document.getElementById('productRating');
    if (!ratingEl) return;

    const stars = Array(5).fill(0).map((_, i) => {
        return i < Math.floor(currentProduct!.rating) 
            ? '<i class="material-icons" style="font-size: 20px;">star</i>'
            : (i < currentProduct!.rating 
                ? '<i class="material-icons" style="font-size: 20px;">star_half</i>' 
                : '<i class="material-icons" style="font-size: 20px;">star_outline</i>');
    }).join('');

    ratingEl.innerHTML = `
        <div class="product-stars">${stars}</div>
        <span class="product-rating-text">
            ${currentProduct.rating.toFixed(1)} (${currentProduct.reviewCount} ${currentLanguage === 'vi' ? 'đánh giá' : 'reviews'})
        </span>
    `;
}

/**
 * Render product price
 */
function renderPrice(): void {
    if (!currentProduct) return;

    const priceSection = document.getElementById('productPriceSection');
    if (!priceSection) return;

    let html = `<span class="product-price-current">$${currentProduct.price}</span>`;

    if (currentProduct.originalPrice && currentProduct.originalPrice > currentProduct.price) {
        const discount = Math.round((1 - currentProduct.price / currentProduct.originalPrice) * 100);
        html += `
            <span class="product-price-original">$${currentProduct.originalPrice}</span>
            <span class="product-discount-badge">-${discount}%</span>
        `;
    }

    priceSection.innerHTML = html;
}

/**
 * Render stock status
 */
function renderStock(): void {
    if (!currentProduct) return;

    const stockEl = document.getElementById('productStock');
    if (!stockEl) return;

    if (currentProduct.inStock) {
        stockEl.className = 'product-stock in-stock';
        stockEl.innerHTML = `
            <i class="material-icons">check_circle</i>
            <span>${currentLanguage === 'vi' ? 'Còn hàng' : 'In Stock'} (${currentProduct.stockQuantity})</span>
        `;
    } else {
        stockEl.className = 'product-stock out-of-stock';
        stockEl.innerHTML = `
            <i class="material-icons">cancel</i>
            <span>${currentLanguage === 'vi' ? 'Hết hàng' : 'Out of Stock'}</span>
        `;
    }
}

/**
 * Render image gallery
 */
function renderImageGallery(): void {
    if (!currentProduct) return;

    const mainImageEl = document.getElementById('productMainImage');
    const thumbnailsEl = document.getElementById('productThumbnails');

    if (!mainImageEl || !thumbnailsEl) return;

    const images = currentProduct.images && currentProduct.images.length > 0 
        ? currentProduct.images 
        : [currentProduct.image];

    // Main image
    mainImageEl.innerHTML = `
        <img src="${images[0]}" alt="${currentProduct.name[currentLanguage]}" id="mainProductImage">
    `;

    // Thumbnails
    thumbnailsEl.innerHTML = images.map((img, index) => `
        <div class="product-thumbnail ${index === 0 ? 'active' : ''}" data-index="${index}">
            <img src="${img}" alt="Product image ${index + 1}">
        </div>
    `).join('');
}

/**
 * Render tabs content
 */
function renderTabsContent(): void {
    if (!currentProduct) return;

    // Description
    const descTab = document.getElementById('tabDescription');
    if (descTab) {
        const desc = currentProduct.description[currentLanguage] || currentProduct.description.vi;
        descTab.innerHTML = `<p style="line-height: 1.8;">${desc}</p>`;
    }

    // Benefits
    const benefitsTab = document.getElementById('tabBenefits');
    if (benefitsTab && currentProduct.benefits && currentProduct.benefits.length > 0) {
        benefitsTab.innerHTML = `
            <h3>${currentLanguage === 'vi' ? 'Lợi Ích Chính' : 'Key Benefits'}</h3>
            <ul>
                ${currentProduct.benefits.map(benefit => {
                    const text = typeof benefit === 'string' ? benefit : benefit[currentLanguage] || benefit.vi;
                    return `<li>${text}</li>`;
                }).join('')}
            </ul>
        `;
    }

    // Ingredients
    const ingredientsTab = document.getElementById('tabIngredients');
    if (ingredientsTab) {
        const ingredients = currentProduct.ingredients?.[currentLanguage] || currentProduct.ingredients?.vi || '';
        ingredientsTab.innerHTML = `
            <h3>${currentLanguage === 'vi' ? 'Thành Phần' : 'Ingredients'}</h3>
            <p style="line-height: 1.8;">${ingredients}</p>
        `;
    }

    // How to use
    const howToUseTab = document.getElementById('tabHowToUse');
    if (howToUseTab) {
        const howToUse = currentProduct.howToUse?.[currentLanguage] || currentProduct.howToUse?.vi || '';
        howToUseTab.innerHTML = `
            <h3>${currentLanguage === 'vi' ? 'Cách Sử Dụng' : 'How to Use'}</h3>
            <p style="line-height: 1.8;">${howToUse}</p>
        `;
    }
}

// ========================================
// INTERACTIONS
// ========================================

/**
 * Setup quantity controls
 */
function setupQuantityControls(): void {
    const decreaseBtn = document.getElementById('quantityDecrease');
    const increaseBtn = document.getElementById('quantityIncrease');
    const displayEl = document.getElementById('quantityDisplay');

    if (!decreaseBtn || !increaseBtn || !displayEl) return;

    decreaseBtn.addEventListener('click', () => {
        if (currentQuantity > 1) {
            currentQuantity--;
            displayEl.textContent = String(currentQuantity);
        }
    });

    increaseBtn.addEventListener('click', () => {
        if (currentProduct && currentQuantity < currentProduct.stockQuantity) {
            currentQuantity++;
            displayEl.textContent = String(currentQuantity);
        }
    });
}

/**
 * Setup add to cart button
 */
function setupAddToCart(): void {
    const addToCartBtn = document.getElementById('btnAddToCart');
    if (!addToCartBtn || !currentProduct) return;

    if (!currentProduct.inStock) {
        addToCartBtn.setAttribute('disabled', 'true');
        addToCartBtn.style.opacity = '0.5';
        addToCartBtn.style.cursor = 'not-allowed';
        return;
    }

    addToCartBtn.addEventListener('click', () => {
        if (currentProduct && window.addToCart) {
            // Add to cart with quantity
            for (let i = 0; i < currentQuantity; i++) {
                window.addToCart(currentProduct.id);
            }

            // Show notification
            showNotification(
                currentLanguage === 'vi' 
                    ? `Đã thêm ${currentQuantity} sản phẩm vào giỏ hàng` 
                    : `Added ${currentQuantity} item(s) to cart`,
                'success'
            );

            // Reset quantity
            currentQuantity = 1;
            const displayEl = document.getElementById('quantityDisplay');
            if (displayEl) {
                displayEl.textContent = '1';
            }
        }
    });
}

/**
 * Setup product tabs
 */
function setupTabs(): void {
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabPanels = document.querySelectorAll('.tab-panel');

    tabButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const tabId = btn.getAttribute('data-tab');

            // Update active button
            tabButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            // Update active panel
            tabPanels.forEach(panel => {
                if (panel.id === `tab${tabId?.charAt(0).toUpperCase()}${tabId?.slice(1)}`) {
                    panel.classList.add('active');
                } else {
                    panel.classList.remove('active');
                }
            });
        });
    });
}

/**
 * Setup image gallery switching
 */
function setupImageGallery(): void {
    const thumbnails = document.querySelectorAll('.product-thumbnail');
    const mainImage = document.getElementById('mainProductImage') as HTMLImageElement;

    if (!mainImage) return;

    thumbnails.forEach(thumb => {
        thumb.addEventListener('click', () => {
            const img = thumb.querySelector('img') as HTMLImageElement;

            if (img) {
                mainImage.src = img.src;

                // Update active state
                thumbnails.forEach(t => t.classList.remove('active'));
                thumb.classList.add('active');
            }
        });
    });
}

/**
 * Setup wishlist button
 */
function setupWishlist(): void {
    const wishlistBtn = document.getElementById('btnWishlist');
    if (!wishlistBtn) return;

    wishlistBtn.addEventListener('click', () => {
        const icon = wishlistBtn.querySelector('.material-icons');
        if (icon && icon instanceof HTMLElement) {
            if (icon.textContent === 'favorite_border') {
                icon.textContent = 'favorite';
                icon.style.color = '#E74C3C';
                showNotification(
                    currentLanguage === 'vi' ? 'Đã thêm vào yêu thích' : 'Added to wishlist',
                    'success'
                );
            } else {
                icon.textContent = 'favorite_border';
                icon.style.color = '';
                showNotification(
                    currentLanguage === 'vi' ? 'Đã xóa khỏi yêu thích' : 'Removed from wishlist',
                    'info'
                );
            }
        }
    });
}

/**
 * Show notification
 */
function showNotification(message: string, type: 'success' | 'error' | 'info'): void {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: ${type === 'success' ? '#27AE60' : type === 'error' ? '#E74C3C' : '#0ABAB5'};
        color: white;
        padding: 16px 24px;
        border-radius: 12px;
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
        z-index: 9999;
        animation: slideIn 0.3s ease;
    `;
    notification.textContent = message;

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// ========================================
// RELATED PRODUCTS
// ========================================

/**
 * Load and render related products
 */
async function loadRelatedProducts(): Promise<void> {
    if (!currentProduct) return;

    try {
        const response = await fetch('assets/data/products.json');
        if (!response.ok) return;

        const data: ProductsData = await response.json();
        
        // Get products from same category, excluding current product
        const relatedProducts = data.products
            .filter(p => p.category === currentProduct!.category && p.id !== currentProduct!.id)
            .slice(0, 4);

        renderRelatedProducts(relatedProducts);

    } catch (error) {
        console.error('[Product Detail] Error loading related products:', error);
    }
}

/**
 * Render related products grid
 */
function renderRelatedProducts(products: Product[]): void {
    const grid = document.getElementById('relatedProductsGrid');
    if (!grid) return;

    if (products.length === 0) {
        grid.innerHTML = `
            <p style="text-align: center; grid-column: 1 / -1; color: var(--text-secondary);">
                ${currentLanguage === 'vi' ? 'Không có sản phẩm liên quan' : 'No related products'}
            </p>
        `;
        return;
    }

    grid.innerHTML = products.map(product => {
        const name = product.name[currentLanguage] || product.name.vi;
        return `
            <a href="product-detail.html?id=${product.id}" class="service-card-overlay" style="text-decoration: none; color: inherit;">
                <div class="service-card-image">
                    <img src="${product.image}" alt="${name}">
                </div>
                <div class="service-card-content">
                    <div class="service-card-info">
                        <div class="service-card-category">${product.brand}</div>
                        <h3 class="service-card-title">${name}</h3>
                        <div class="service-card-price">$${product.price}</div>
                    </div>
                </div>
            </a>
        `;
    }).join('');
}

// ========================================
// EXPORTS & AUTO-INIT
// ========================================

// Auto-initialize
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        // Wait for components to load
        setTimeout(() => {
            initProductDetail();
        }, 100);
    });
} else {
    setTimeout(() => {
        initProductDetail();
    }, 100);
}

export { initProductDetail };

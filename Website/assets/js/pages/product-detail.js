/**
 * Product Detail Page
 * Displays product information, images, and related products
 */

// Product data
let currentProduct = null;
let allProducts = [];
let categories = [];
let currentLanguage = 'vi';
let quantity = 1;

/**
 * Initialize product detail page
 */
async function initProductDetail() {
    console.log('[Product Detail] Initializing...');
    
    // Get product ID from URL
    const urlParams = new URLSearchParams(window.location.search);
    const productId = urlParams.get('id');
    
    if (!productId) {
        console.error('[Product Detail] No product ID in URL');
        window.location.href = 'products.html';
        return;
    }
    
    // Get current language
    currentLanguage = getCurrentLanguage();
    
    // Load products data
    await loadProductsData();
    
    // Find current product
    currentProduct = allProducts.find(p => p.id === productId);
    
    if (!currentProduct) {
        console.error('[Product Detail] Product not found:', productId);
        window.location.href = 'products.html';
        return;
    }
    
    console.log('[Product Detail] Loaded product:', currentProduct);
    
    // Render product
    renderProduct();
    
    // Setup event listeners
    setupEventListeners();
    
    // Load related products
    loadRelatedProducts();
    
    // Update cart count
    updateCartCount();
}

/**
 * Get current language
 */
function getCurrentLanguage() {
    return localStorage.getItem('siteLanguage') || 'vi';
}

/**
 * Load products data from JSON
 */
async function loadProductsData() {
    try {
        const response = await fetch('assets/data/products.json');
        const data = await response.json();
        
        allProducts = data.products || [];
        categories = data.categories || [];
        
        console.log('[Product Detail] Loaded products data:', {
            products: allProducts.length,
            categories: categories.length
        });
    } catch (error) {
        console.error('[Product Detail] Failed to load products data:', error);
    }
}

/**
 * Render product details
 */
function renderProduct() {
    if (!currentProduct) return;
    
    // Get text in current language
    const name = currentProduct.name[currentLanguage] || currentProduct.name.vi;
    const description = currentProduct.description[currentLanguage] || currentProduct.description.vi;
    const shortDesc = currentProduct.shortDescription[currentLanguage] || currentProduct.shortDescription.vi;
    
    // Update document title
    document.title = `${name} | IVY Beauty & Spa`;
    
    // Update breadcrumb
    const category = categories.find(c => c.id === currentProduct.category);
    const categoryName = category ? (category.name[currentLanguage] || category.name.vi) : currentProduct.category;
    document.getElementById('breadcrumbCategory').textContent = categoryName;
    document.getElementById('breadcrumbProduct').textContent = name;
    
    // Update gallery
    const mainImage = document.getElementById('mainImage');
    mainImage.src = currentProduct.image;
    mainImage.alt = name;
    
    const thumbnailContainer = document.getElementById('thumbnailImages');
    const images = currentProduct.images || [currentProduct.image];
    thumbnailContainer.innerHTML = images.map((img, index) => `
        <div class="thumbnail ${index === 0 ? 'active' : ''}" onclick="changeMainImage('${img}', ${index})">
            <img src="${img}" alt="${name} ${index + 1}">
        </div>
    `).join('');
    
    // Update badges
    const badgesContainer = document.getElementById('productBadges');
    let badges = '';
    if (currentProduct.bestseller) {
        badges += '<span class="badge bestseller">BESTSELLER</span>';
    }
    if (currentProduct.new) {
        badges += '<span class="badge new">MỚI</span>';
    }
    if (currentProduct.originalPrice && currentProduct.originalPrice > currentProduct.price) {
        const discount = Math.round((1 - currentProduct.price / currentProduct.originalPrice) * 100);
        badges += `<span class="badge sale">-${discount}%</span>`;
    }
    badgesContainer.innerHTML = badges;
    
    // Update brand
    document.getElementById('productBrand').textContent = currentProduct.brand;
    
    // Update name
    document.getElementById('productName').textContent = name;
    
    // Update rating
    const starsContainer = document.getElementById('productStars');
    const stars = Array(5).fill(0).map((_, i) => {
        if (i < Math.floor(currentProduct.rating)) {
            return '<i class="material-icons">star</i>';
        } else if (i < currentProduct.rating) {
            return '<i class="material-icons">star_half</i>';
        } else {
            return '<i class="material-icons">star_outline</i>';
        }
    }).join('');
    starsContainer.innerHTML = stars;
    
    const ratingText = document.getElementById('ratingText');
    ratingText.textContent = `${currentProduct.rating} (${currentProduct.reviewCount} đánh giá)`;
    
    // Update price
    const currentPriceEl = document.getElementById('currentPrice');
    currentPriceEl.textContent = `$${currentProduct.price.toFixed(2)}`;
    
    const originalPriceEl = document.getElementById('originalPrice');
    const discountPercentEl = document.getElementById('discountPercent');
    
    if (currentProduct.originalPrice && currentProduct.originalPrice > currentProduct.price) {
        originalPriceEl.textContent = `$${currentProduct.originalPrice.toFixed(2)}`;
        originalPriceEl.style.display = 'inline';
        
        const discount = Math.round((1 - currentProduct.price / currentProduct.originalPrice) * 100);
        discountPercentEl.textContent = `-${discount}%`;
        discountPercentEl.style.display = 'inline-block';
    } else {
        originalPriceEl.style.display = 'none';
        discountPercentEl.style.display = 'none';
    }
    
    // Update description
    document.getElementById('productDescription').textContent = shortDesc;
    
    // Update stock status
    const stockStatus = document.getElementById('stockStatus');
    if (currentProduct.inStock) {
        stockStatus.className = 'product-stock in-stock';
        stockStatus.innerHTML = '<i class="material-icons">check_circle</i><span>Còn hàng</span>';
    } else {
        stockStatus.className = 'product-stock out-of-stock';
        stockStatus.innerHTML = '<i class="material-icons">cancel</i><span>Hết hàng</span>';
        document.getElementById('addToCartBtn').disabled = true;
        document.getElementById('addToCartBtn').style.opacity = '0.5';
    }
    
    // Update meta
    document.getElementById('productSKU').textContent = currentProduct.id;
    document.getElementById('productCategory').textContent = categoryName;
    document.getElementById('productVolume').textContent = currentProduct.volume || '-';
    document.getElementById('productBrandMeta').textContent = currentProduct.brand;
    
    // Update tabs
    document.getElementById('fullDescription').textContent = description;
    
    // Benefits
    const benefitsList = document.getElementById('benefitsList');
    const benefits = currentProduct.benefits?.[currentLanguage] || currentProduct.benefits?.vi || [];
    benefitsList.innerHTML = benefits.map(benefit => `
        <div class="benefit-item">
            <i class="material-icons">check_circle</i>
            <span>${benefit}</span>
        </div>
    `).join('');
    
    // Ingredients
    const ingredientsList = document.getElementById('ingredientsList');
    const ingredients = currentProduct.ingredients?.[currentLanguage] || currentProduct.ingredients?.vi || '';
    ingredientsList.innerHTML = `
        <div class="ingredient-item">
            <i class="material-icons">science</i>
            <span>${ingredients}</span>
        </div>
    `;
    
    // How to use
    const howToUse = currentProduct.howToUse?.[currentLanguage] || currentProduct.howToUse?.vi || '';
    document.getElementById('howToUse').textContent = howToUse;
}

/**
 * Change main image
 */
window.changeMainImage = function(imageUrl, index) {
    const mainImage = document.getElementById('mainImage');
    mainImage.src = imageUrl;
    
    // Update active thumbnail
    const thumbnails = document.querySelectorAll('.thumbnail');
    thumbnails.forEach((thumb, i) => {
        thumb.classList.toggle('active', i === index);
    });
};

/**
 * Setup event listeners
 */
function setupEventListeners() {
    // Quantity controls
    const decreaseBtn = document.getElementById('decreaseQty');
    const increaseBtn = document.getElementById('increaseQty');
    const quantityInput = document.getElementById('quantityInput');
    
    decreaseBtn.addEventListener('click', () => {
        if (quantity > 1) {
            quantity--;
            quantityInput.value = quantity;
        }
    });
    
    increaseBtn.addEventListener('click', () => {
        if (currentProduct.stockQuantity && quantity >= currentProduct.stockQuantity) {
            alert('Đã đạt số lượng tối đa trong kho');
            return;
        }
        quantity++;
        quantityInput.value = quantity;
    });
    
    // Add to cart button
    const addToCartBtn = document.getElementById('addToCartBtn');
    addToCartBtn.addEventListener('click', addToCart);
    
    // Wishlist button
    const wishlistBtn = document.getElementById('wishlistBtn');
    wishlistBtn.addEventListener('click', toggleWishlist);
    
    // Tab switching
    const tabButtons = document.querySelectorAll('.tab-btn');
    tabButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const tabName = btn.dataset.tab;
            switchTab(tabName);
        });
    });
}

/**
 * Switch tab
 */
function switchTab(tabName) {
    // Update buttons
    const tabButtons = document.querySelectorAll('.tab-btn');
    tabButtons.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.tab === tabName);
    });
    
    // Update content
    const tabContents = document.querySelectorAll('.tab-content');
    tabContents.forEach(content => {
        content.classList.remove('active');
    });
    
    const activeTab = document.getElementById(`${tabName}-tab`);
    if (activeTab) {
        activeTab.classList.add('active');
    }
}

/**
 * Add to cart
 */
function addToCart() {
    if (!currentProduct || !currentProduct.inStock) return;
    
    // Get cart from localStorage
    let cart = [];
    try {
        const stored = localStorage.getItem('ivySpaCart');
        if (stored) {
            cart = JSON.parse(stored);
        }
    } catch (error) {
        console.error('[Product Detail] Failed to parse cart:', error);
    }
    
    // Check if product already in cart
    const existingIndex = cart.findIndex(item => item.id === currentProduct.id);
    
    if (existingIndex !== -1) {
        // Increase quantity
        cart[existingIndex].quantity += quantity;
    } else {
        // Add new item
        const name = currentProduct.name[currentLanguage] || currentProduct.name.vi;
        cart.push({
            id: currentProduct.id,
            name: name,
            brand: currentProduct.brand,
            price: currentProduct.price,
            originalPrice: currentProduct.originalPrice,
            image: currentProduct.image,
            quantity: quantity
        });
    }
    
    // Save cart
    try {
        localStorage.setItem('ivySpaCart', JSON.stringify(cart));
        console.log('[Product Detail] Added to cart:', currentProduct);
    } catch (error) {
        console.error('[Product Detail] Failed to save cart:', error);
    }
    
    // Update cart count
    updateCartCount();
    
    // Show notification
    const name = currentProduct.name[currentLanguage] || currentProduct.name.vi;
    showNotification(`Đã thêm ${quantity} ${name} vào giỏ hàng`);
    
    // Reset quantity
    quantity = 1;
    document.getElementById('quantityInput').value = 1;
}

/**
 * Toggle wishlist
 */
function toggleWishlist() {
    const wishlistBtn = document.getElementById('wishlistBtn');
    const icon = wishlistBtn.querySelector('i');
    
    if (icon.textContent === 'favorite_border') {
        icon.textContent = 'favorite';
        wishlistBtn.style.background = 'var(--primary-color)';
        wishlistBtn.style.color = 'white';
        showNotification('Đã thêm vào danh sách yêu thích');
    } else {
        icon.textContent = 'favorite_border';
        wishlistBtn.style.background = 'white';
        wishlistBtn.style.color = 'var(--primary-color)';
        showNotification('Đã xóa khỏi danh sách yêu thích');
    }
}

/**
 * Load related products
 */
function loadRelatedProducts() {
    if (!currentProduct) return;
    
    // Get products from same category
    const related = allProducts
        .filter(p => p.category === currentProduct.category && p.id !== currentProduct.id)
        .slice(0, 4);
    
    const relatedContainer = document.getElementById('relatedProducts');
    relatedContainer.innerHTML = related.map(product => renderProductCard(product)).join('');
}

/**
 * Render product card for related products
 */
function renderProductCard(product) {
    const name = product.name[currentLanguage] || product.name.vi;
    const shortDesc = product.shortDescription[currentLanguage] || product.shortDescription.vi;
    
    let badges = '';
    if (product.bestseller) badges += '<span class="badge bestseller">BESTSELLER</span>';
    if (product.new) badges += '<span class="badge new">MỚI</span>';
    
    const stars = Array(5).fill(0).map((_, i) => {
        return i < Math.floor(product.rating)
            ? '<i class="material-icons">star</i>'
            : '<i class="material-icons">star_outline</i>';
    }).join('');
    
    return `
        <article class="product-card" style="background: white; border-radius: 16px; padding: 16px; box-shadow: 0 2px 8px rgba(0,0,0,0.08); cursor: pointer;" onclick="window.location.href='product-detail.html?id=${product.id}'">
            ${badges ? `<div style="display: flex; gap: 8px; margin-bottom: 12px;">${badges}</div>` : ''}
            
            <div style="width: 100%; aspect-ratio: 1; border-radius: 12px; overflow: hidden; margin-bottom: 16px;">
                <img src="${product.image}" alt="${name}" style="width: 100%; height: 100%; object-fit: cover;">
            </div>

            <div style="font-size: 12px; color: #6B7280; text-transform: uppercase; letter-spacing: 0.5px; font-weight: 600; margin-bottom: 8px;">${product.brand}</div>
            
            <h3 style="font-size: 16px; font-weight: 600; color: #2B2C28; margin-bottom: 8px; line-height: 1.4;">${name}</h3>

            <div style="display: flex; gap: 4px; color: #FCD34D; margin-bottom: 12px;">${stars}</div>

            <div style="display: flex; align-items: baseline; gap: 8px;">
                <span style="font-size: 20px; font-weight: 700; color: #0ABAB5;">$${product.price.toFixed(2)}</span>
                ${product.originalPrice ? `<span style="font-size: 14px; color: #6B7280; text-decoration: line-through;">$${product.originalPrice.toFixed(2)}</span>` : ''}
            </div>
        </article>
    `;
}

/**
 * Update cart count in header
 */
function updateCartCount() {
    let cart = [];
    try {
        const stored = localStorage.getItem('ivySpaCart');
        if (stored) {
            cart = JSON.parse(stored);
        }
    } catch (error) {
        console.error('[Product Detail] Failed to parse cart for count:', error);
    }
    
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    const cartCountElements = document.querySelectorAll('.cart-count');
    cartCountElements.forEach(el => {
        el.textContent = totalItems;
        el.style.display = totalItems > 0 ? 'flex' : 'none';
    });
}

/**
 * Show notification
 */
function showNotification(message) {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: white;
        padding: 16px 24px;
        border-radius: 12px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        z-index: 10000;
        display: flex;
        align-items: center;
        gap: 12px;
        animation: slideIn 0.3s ease;
    `;
    
    notification.innerHTML = `
        <i class="material-icons" style="color: #10B981;">check_circle</i>
        <span style="font-weight: 600;">${message}</span>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initProductDetail);
} else {
    initProductDetail();
}

// Export functions
export { initProductDetail, addToCart, toggleWishlist };

/**
 * Shopping Cart Page
 * Manages cart display, quantity updates, and checkout flow
 */

// Cart state
let cartItems = [];

/**
 * Initialize cart page
 */
async function initCartPage() {
    console.log('[Cart] Initializing cart page...');
    
    // Load cart from localStorage
    loadCartFromStorage();
    
    // Render cart
    renderCart();
    
    // Update cart count in header
    updateCartCount();
}

/**
 * Load cart from localStorage
 */
function loadCartFromStorage() {
    const stored = localStorage.getItem('ivySpaCart');
    if (stored) {
        try {
            cartItems = JSON.parse(stored);
            console.log('[Cart] Loaded cart from storage:', cartItems);
        } catch (error) {
            console.error('[Cart] Failed to parse cart from storage:', error);
            cartItems = [];
        }
    } else {
        cartItems = [];
    }
}

/**
 * Save cart to localStorage
 */
function saveCartToStorage() {
    try {
        localStorage.setItem('ivySpaCart', JSON.stringify(cartItems));
        console.log('[Cart] Saved cart to storage');
    } catch (error) {
        console.error('[Cart] Failed to save cart to storage:', error);
    }
}

/**
 * Render cart content
 */
function renderCart() {
    const cartContent = document.getElementById('cartContent');
    const itemCount = document.getElementById('cartItemCount');
    
    if (!cartContent) return;
    
    // Update item count
    const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);
    if (itemCount) {
        itemCount.textContent = totalItems === 1 ? '1 sản phẩm' : `${totalItems} sản phẩm`;
    }
    
    // Show empty state if no items
    if (cartItems.length === 0) {
        cartContent.innerHTML = `
            <div class="empty-cart">
                <i class="material-icons empty-cart-icon">shopping_cart</i>
                <h2>Giỏ Hàng Trống</h2>
                <p>Bạn chưa có sản phẩm nào trong giỏ hàng.</p>
                <a href="products.html" class="btn-shop-now">
                    <i class="material-icons">shopping_bag</i>
                    <span>Mua Sắm Ngay</span>
                </a>
            </div>
        `;
        return;
    }
    
    // Calculate totals
    const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = 15.00; // Fixed shipping
    const tax = subtotal * 0.13; // HST 13%
    const total = subtotal + shipping + tax;
    
    // Render cart grid
    cartContent.innerHTML = `
        <div class="cart-grid">
            
            <!-- Cart Items -->
            <div class="cart-items-section">
                ${cartItems.map(item => renderCartItem(item)).join('')}
            </div>
            
            <!-- Cart Summary -->
            <div class="cart-summary">
                <h3>Tóm Tắt Đơn Hàng</h3>
                
                <div class="summary-row">
                    <span>Tạm tính (${totalItems} sản phẩm):</span>
                    <span>$${subtotal.toFixed(2)}</span>
                </div>
                
                <div class="summary-row">
                    <span>Phí vận chuyển:</span>
                    <span>$${shipping.toFixed(2)}</span>
                </div>
                
                <div class="summary-row">
                    <span>Thuế (HST 13%):</span>
                    <span>$${tax.toFixed(2)}</span>
                </div>
                
                <div class="summary-row total">
                    <span>Tổng cộng:</span>
                    <span>$${total.toFixed(2)}</span>
                </div>
                
                <button class="btn-checkout" onclick="proceedToCheckout()">
                    <i class="material-icons">lock</i>
                    <span>Thanh Toán</span>
                </button>
                
                <div class="continue-shopping" onclick="window.location.href='products.html'">
                    <i class="material-icons">arrow_back</i>
                    <span>Tiếp tục mua sắm</span>
                </div>
            </div>
            
        </div>
    `;
}

/**
 * Render individual cart item
 */
function renderCartItem(item) {
    const itemTotal = item.price * item.quantity;
    const hasDiscount = item.originalPrice && item.originalPrice > item.price;
    
    return `
        <div class="cart-item" data-product-id="${item.id}">
            <div class="cart-item-image">
                <img src="${item.image}" alt="${item.name}" loading="lazy">
            </div>
            
            <div class="cart-item-info">
                <div class="cart-item-brand">${item.brand || 'IVY Beauty & Spa'}</div>
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-price">
                    $${item.price.toFixed(2)}
                    ${hasDiscount ? `<span class="cart-item-original-price">$${item.originalPrice.toFixed(2)}</span>` : ''}
                </div>
            </div>
            
            <div class="cart-item-actions">
                <div class="quantity-control">
                    <button class="quantity-btn" onclick="updateQuantity('${item.id}', ${item.quantity - 1})" ${item.quantity <= 1 ? 'disabled' : ''}>
                        <i class="material-icons">remove</i>
                    </button>
                    <input type="number" class="quantity-input" value="${item.quantity}" min="1" readonly>
                    <button class="quantity-btn" onclick="updateQuantity('${item.id}', ${item.quantity + 1})">
                        <i class="material-icons">add</i>
                    </button>
                </div>
                
                <div class="remove-btn" onclick="removeFromCart('${item.id}')">
                    <i class="material-icons">delete</i>
                    <span>Xóa</span>
                </div>
            </div>
        </div>
    `;
}

/**
 * Update item quantity
 */
window.updateQuantity = function(productId, newQuantity) {
    if (newQuantity < 1) return;
    
    const itemIndex = cartItems.findIndex(item => item.id === productId);
    if (itemIndex !== -1) {
        cartItems[itemIndex].quantity = newQuantity;
        saveCartToStorage();
        renderCart();
        updateCartCount();
    }
};

/**
 * Remove item from cart
 */
window.removeFromCart = function(productId) {
    cartItems = cartItems.filter(item => item.id !== productId);
    saveCartToStorage();
    renderCart();
    updateCartCount();
};

/**
 * Update cart count in header
 */
function updateCartCount() {
    const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);
    const cartCountElements = document.querySelectorAll('.cart-count');
    cartCountElements.forEach(el => {
        el.textContent = totalItems;
        el.style.display = totalItems > 0 ? 'flex' : 'none';
    });
}

/**
 * Proceed to checkout
 */
window.proceedToCheckout = function() {
    if (cartItems.length === 0) {
        alert('Giỏ hàng trống. Vui lòng thêm sản phẩm trước khi thanh toán.');
        return;
    }
    
    // Save cart to sessionStorage for checkout page
    sessionStorage.setItem('checkoutCart', JSON.stringify(cartItems));
    
    // Redirect to payment page
    window.location.href = 'payment.html';
};

/**
 * Add to cart function (global)
 */
window.addToCart = function(product) {
    console.log('[Cart] Adding product to cart:', product);
    
    // Check if product already in cart
    const existingIndex = cartItems.findIndex(item => item.id === product.id);
    
    if (existingIndex !== -1) {
        // Increase quantity
        cartItems[existingIndex].quantity += 1;
    } else {
        // Add new item
        cartItems.push({
            id: product.id,
            name: product.name,
            brand: product.brand,
            price: product.price,
            originalPrice: product.originalPrice,
            image: product.image,
            quantity: 1
        });
    }
    
    saveCartToStorage();
    updateCartCount();
    
    // Open cart sidebar instead of notification
    if (typeof window.openCartSidebar === 'function') {
        setTimeout(() => {
            window.openCartSidebar();
        }, 100);
    } else {
        // Fallback to notification if sidebar not available
        showCartNotification(product.name);
    }
};

/**
 * Show cart notification
 */
function showCartNotification(productName) {
    // Create notification element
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
        <span style="font-weight: 600;">Đã thêm vào giỏ hàng</span>
    `;
    
    document.body.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCartPage);
} else {
    initCartPage();
}

// Export functions
export { addToCart, updateQuantity, removeFromCart, proceedToCheckout };

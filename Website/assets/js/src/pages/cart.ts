/**
 * Shopping Cart Page - TypeScript
 * 
 * Manages shopping cart functionality with:
 * - localStorage cart persistence
 * - Quantity controls
 * - Item removal
 * - Price calculations (subtotal, shipping, tax, total)
 * - Checkout flow
 * - i18n support
 * 
 * @module pages/cart
 */

import type { CartItem, CartState, CartNotification } from '../../types/ecommerce.js';

// ========================================
// CART STATE
// ========================================

let cartState: CartState = {
  items: [],
  subtotal: 0,
  shipping: 15.00,
  tax: 0,
  total: 0,
  itemCount: 0
};

// ========================================
// INITIALIZATION
// ========================================

/**
 * Initialize cart page
 */
async function initCartPage(): Promise<void> {
  console.log('[Cart] Initializing cart page...');
  
  // Load cart from localStorage
  loadCartFromStorage();
  
  // Render cart UI
  renderCart();
  
  // Update cart count in header
  updateCartCount();
  
  console.log('[Cart] Initialization complete');
}

// ========================================
// STORAGE MANAGEMENT
// ========================================

/**
 * Load cart items from localStorage
 */
function loadCartFromStorage(): void {
  try {
    const stored = localStorage.getItem('ivySpaCart');
    if (stored) {
      cartState.items = JSON.parse(stored) as CartItem[];
      calculateTotals();
      console.log(`[Cart] Loaded ${cartState.items.length} items from storage`);
    }
  } catch (error) {
    console.error('[Cart] Error loading cart:', error);
    cartState.items = [];
  }
}

/**
 * Save cart items to localStorage
 */
function saveCartToStorage(): void {
  try {
    localStorage.setItem('ivySpaCart', JSON.stringify(cartState.items));
    console.log('[Cart] Saved to storage');
  } catch (error) {
    console.error('[Cart] Error saving cart:', error);
  }
}

// ========================================
// CALCULATIONS
// ========================================

/**
 * Calculate cart totals
 */
function calculateTotals(): void {
  // Calculate subtotal
  cartState.subtotal = cartState.items.reduce((sum: number, item: CartItem) => {
    return sum + (item.price * item.quantity);
  }, 0);
  
  // Calculate tax (13% HST)
  cartState.tax = cartState.subtotal * 0.13;
  
  // Calculate total
  cartState.total = cartState.subtotal + cartState.shipping + cartState.tax;
  
  // Update item count
  cartState.itemCount = cartState.items.reduce((sum: number, item: CartItem) => sum + item.quantity, 0);
}

// ========================================
// RENDER FUNCTIONS
// ========================================

/**
 * Render entire cart UI
 */
function renderCart(): void {
  const container = document.getElementById('cartContent');
  if (!container) {
    console.error('[Cart] Cart content container not found');
    return;
  }
  
  // Update item count in header
  const itemCountEl = document.getElementById('cartItemCount');
  if (itemCountEl) {
    const key = cartState.itemCount === 1 ? 'cart.itemCount_one' : 'cart.itemCount_other';
    itemCountEl.textContent = t(key).replace('{{count}}', cartState.itemCount.toString());
  }
  
  if (cartState.items.length === 0) {
    container.innerHTML = renderEmptyCart();
  } else {
    container.innerHTML = renderCartGrid();
  }
}

/**
 * Render empty cart state
 */
function renderEmptyCart(): string {
  return `
    <div class="empty-cart">
      <i class="material-icons empty-cart-icon">shopping_cart</i>
      <h2 data-i18n="cart.emptyCart">${t('cart.emptyCart')}</h2>
      <p data-i18n="cart.emptyMessage">${t('cart.emptyMessage')}</p>
      <a href="products.html" class="btn-shop-now">
        <i class="material-icons">shopping_bag</i>
        <span data-i18n="cart.shopNow">${t('cart.shopNow')}</span>
      </a>
    </div>
  `;
}

/**
 * Render cart grid with items and summary
 */
function renderCartGrid(): string {
  return `
    <div class="cart-grid">
      <!-- Cart Items -->
      <div class="cart-items-section">
        ${cartState.items.map((item: CartItem) => renderCartItem(item)).join('')}
      </div>
      
      <!-- Cart Summary -->
      <div class="cart-summary">
        <h2 class="summary-title" data-i18n="cart.summary">${t('cart.summary')}</h2>
        
        <div class="summary-row">
          <span class="summary-label" data-i18n="cart.subtotal">${t('cart.subtotal')}</span>
          <span class="summary-value">${formatPrice(cartState.subtotal)}</span>
        </div>
        
        <div class="summary-row">
          <span class="summary-label" data-i18n="cart.shipping">${t('cart.shipping')}</span>
          <span class="summary-value">${formatPrice(cartState.shipping)}</span>
        </div>
        
        <div class="summary-row">
          <span class="summary-label" data-i18n="cart.tax">${t('cart.tax')}</span>
          <span class="summary-value">${formatPrice(cartState.tax)}</span>
        </div>
        
        <div class="summary-row total">
          <span class="summary-label" data-i18n="cart.total">${t('cart.total')}</span>
          <span class="summary-value total">${formatPrice(cartState.total)}</span>
        </div>
        
        <button class="btn-checkout" onclick="proceedToCheckout()">
          <i class="material-icons">shopping_cart</i>
          <span data-i18n="cart.checkout">${t('cart.checkout')}</span>
        </button>
        
        <button class="btn-continue-shopping" onclick="window.location.href='products.html'">
          <i class="material-icons">arrow_back</i>
          <span data-i18n="cart.continueShopping">${t('cart.continueShopping')}</span>
        </button>
      </div>
    </div>
  `;
}

/**
 * Render single cart item
 */
function renderCartItem(item: CartItem): string {
  const discountPercent = item.originalPrice 
    ? Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100)
    : 0;
    
  return `
    <div class="cart-item" data-product-id="${item.id}">
      <div class="cart-item-image">
        <img 
          src="${item.image}" 
          alt="${item.name}" 
          loading="lazy"
          onerror="this.onerror=null; this.src='assets/images/placeholder-product.jpg'; console.warn('[Cart] Image failed to load:', '${item.image}');">
      </div>
      
      <div class="cart-item-info">
        <div class="cart-item-brand">${item.brand}</div>
        <div class="cart-item-name">${item.name}</div>
        ${item.originalPrice ? `
          <div style="display: flex; align-items: center; gap: 8px; margin-top: 4px;">
            <span class="cart-item-price">${formatPrice(item.price)}</span>
            <span style="text-decoration: line-through; color: #999; font-size: 14px;">${formatPrice(item.originalPrice)}</span>
            <span style="background: #E74C3C; color: white; padding: 2px 8px; border-radius: 4px; font-size: 12px; font-weight: 700;">-${discountPercent}%</span>
          </div>
        ` : `
          <div class="cart-item-price">${formatPrice(item.price)}</div>
        `}
      </div>
      
      <div class="cart-item-actions">
        <div class="quantity-controls">
          <button class="quantity-btn" onclick="updateQuantity('${item.id}', ${item.quantity - 1})">
            <i class="material-icons" style="font-size: 18px;">remove</i>
          </button>
          <span class="quantity-display">${item.quantity}</span>
          <button class="quantity-btn" onclick="updateQuantity('${item.id}', ${item.quantity + 1})">
            <i class="material-icons" style="font-size: 18px;">add</i>
          </button>
        </div>
        
        <button class="btn-remove" onclick="removeFromCart('${item.id}')">
          <i class="material-icons" style="font-size: 18px; vertical-align: middle;">delete</i>
          <span data-i18n="cart.remove">${t('cart.remove')}</span>
        </button>
      </div>
    </div>
  `;
}

// ========================================
// CART ACTIONS
// ========================================

/**
 * Update item quantity
 */
function updateQuantity(productId: string, newQuantity: number): void {
  console.log(`[Cart] Update quantity: ${productId} -> ${newQuantity}`);
  
  // Find item
  const item = cartState.items.find((i: CartItem) => i.id === productId);
  if (!item) {
    console.error(`[Cart] Item not found: ${productId}`);
    return;
  }
  
  // Remove if quantity is 0
  if (newQuantity <= 0) {
    removeFromCart(productId);
    return;
  }
  
  // Update quantity
  item.quantity = newQuantity;
  
  // Recalculate totals
  calculateTotals();
  
  // Save to storage
  saveCartToStorage();
  
  // Re-render
  renderCart();
  updateCartCount();
  
  showNotification({
    type: 'success',
    message: t('cart.update') + ' ✓'
  });
}

/**
 * Remove item from cart
 */
function removeFromCart(productId: string): void {
  console.log(`[Cart] Removing item: ${productId}`);
  
  // Find item for notification
  const item = cartState.items.find((i: CartItem) => i.id === productId);
  
  // Remove item
  cartState.items = cartState.items.filter((i: CartItem) => i.id !== productId);
  
  // Recalculate totals
  calculateTotals();
  
  // Save to storage
  saveCartToStorage();
  
  // Re-render
  renderCart();
  updateCartCount();
  
  if (item) {
    showNotification({
      type: 'success',
      message: `${item.name} ${t('cart.remove').toLowerCase()}`
    });
  }
}

/**
 * Proceed to checkout
 */
function proceedToCheckout(): void {
  if (cartState.items.length === 0) {
    showNotification({
      type: 'error',
      message: t('cart.emptyMessage')
    });
    return;
  }
  
  // Save cart to sessionStorage for payment page
  try {
    sessionStorage.setItem('checkoutCart', JSON.stringify(cartState.items));
    console.log('[Cart] Saved to checkout session');
    
    // Redirect to payment
    window.location.href = 'payment.html';
  } catch (error) {
    console.error('[Cart] Error saving checkout session:', error);
    showNotification({
      type: 'error',
      message: 'Error processing checkout'
    });
  }
}

// ========================================
// GLOBAL FUNCTIONS (for add to cart from other pages)
// ========================================

/**
 * Add product to cart (global function)
 */
function addToCart(product: CartItem): void {
  console.log('[Cart] Adding product:', product);
  
  // Check if product already in cart
  const existingItem = cartState.items.find((item: CartItem) => item.id === product.id);
  
  if (existingItem) {
    // Update quantity
    existingItem.quantity += product.quantity || 1;
  } else {
    // Add new item
    cartState.items.push({
      ...product,
      quantity: product.quantity || 1
    });
  }
  
  // Recalculate totals
  calculateTotals();
  
  // Save to storage
  saveCartToStorage();
  
  // Update cart count
  updateCartCount();
  
  // Show notification
  showNotification({
    type: 'success',
    message: `${product.name} ${t('cart.addToCart') || 'added to cart'} ✓`
  });
}

// ========================================
// UTILITIES
// ========================================

/**
 * Update cart count badge in header
 */
function updateCartCount(): void {
  const badge = document.querySelector('.cart-count');
  if (badge) {
    badge.textContent = cartState.itemCount.toString();
    badge.classList.toggle('hidden', cartState.itemCount === 0);
  }
}

/**
 * Format price as CAD currency
 */
function formatPrice(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

/**
 * Show notification toast
 */
function showNotification(notification: CartNotification): void {
  const toast = document.getElementById('cartNotification');
  const message = document.getElementById('notificationMessage');
  
  if (!toast || !message) return;
  
  // Set message
  message.textContent = notification.message;
  
  // Set type
  toast.className = `cart-notification ${notification.type}`;
  
  // Show
  setTimeout(() => toast.classList.add('show'), 10);
  
  // Hide after duration
  setTimeout(() => {
    toast.classList.remove('show');
  }, notification.duration || 3000);
}

/**
 * Get current language from i18n system
 */
// Commented out - not currently used
// function getCurrentLanguage(): 'vi' | 'en' {
//   return (window as any).currentLanguage || 'vi';
// }

/**
 * Translation helper (fallback if i18n not loaded)
 */
function t(key: string, fallback?: string): string {
  if (typeof (window as any).t === 'function') {
    return (window as any).t(key, fallback);
  }
  return fallback || key;
}

// ========================================
// WINDOW EXPORTS (for global access)
// ========================================

window.updateQuantity = updateQuantity;
window.removeFromCart = removeFromCart;
window.proceedToCheckout = proceedToCheckout;
window.addToCart = addToCart;

// ========================================
// AUTO-INITIALIZE
// ========================================

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initCartPage);
} else {
  initCartPage();
}

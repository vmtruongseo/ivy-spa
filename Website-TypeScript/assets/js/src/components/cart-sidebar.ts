/**
 * IVY Spa - Cart Sidebar Component
 * 
 * Manages the sliding cart sidebar panel:
 * - Display cart items from localStorage
 * - Update quantities
 * - Remove items
 * - Calculate totals
 * - Navigate to cart.html or payment.html
 * 
 * @module components/cart-sidebar
 */

// Cart item interface
interface CartItem {
  id: string;
  name: { vi: string; en: string };
  price: number;
  image: string;
  quantity: number;
  category: string;
  brand?: string;
}

// State
let cartItems: CartItem[] = [];
let currentLang: 'vi' | 'en' = 'vi';

/**
 * Initialize cart sidebar
 */
function init(): void {
  console.log('[CartSidebar] Initializing...');
  
  // Get current language
  const htmlLang = document.documentElement.getAttribute('lang');
  currentLang = (htmlLang === 'en' ? 'en' : 'vi') as 'vi' | 'en';
  
  // Load cart from localStorage
  loadCart();
  
  // Listen for cart updates
  window.addEventListener('cartUpdated', handleCartUpdate);
  
  // Listen for language changes
  window.addEventListener('languageChanged', handleLanguageChange);
  
  // Expose functions globally
  (window as any).openCartSidebar = openCartSidebar;
  (window as any).closeCartSidebar = closeCartSidebar;
  (window as any).updateCartItemQuantity = updateCartItemQuantity;
  (window as any).removeCartItem = removeCartItem;
  (window as any).viewFullCart = viewFullCart;
  (window as any).proceedToCheckout = proceedToCheckout;
  
  console.log('[CartSidebar] ✅ Initialized successfully');
}

/**
 * Load cart from localStorage
 */
function loadCart(): void {
  try {
    const cartData = localStorage.getItem('ivySpaCart');
    if (cartData) {
      cartItems = JSON.parse(cartData);
      console.log('[CartSidebar] Loaded cart:', cartItems.length, 'items');
    } else {
      cartItems = [];
      console.log('[CartSidebar] Cart is empty');
    }
    
    renderCart();
    updateCartCount();
  } catch (error) {
    console.error('[CartSidebar] Error loading cart:', error);
    cartItems = [];
    renderCart();
  }
}

/**
 * Save cart to localStorage
 */
function saveCart(): void {
  try {
    localStorage.setItem('ivySpaCart', JSON.stringify(cartItems));
    console.log('[CartSidebar] Cart saved:', cartItems.length, 'items');
  } catch (error) {
    console.error('[CartSidebar] Error saving cart:', error);
  }
}

/**
 * Open cart sidebar
 */
function openCartSidebar(): void {
  console.log('[CartSidebar] Opening sidebar...');
  
  const sidebar = document.getElementById('cart-sidebar');
  const overlay = document.getElementById('cart-sidebar-overlay');
  
  if (sidebar && overlay) {
    sidebar.classList.add('active');
    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
    console.log('[CartSidebar] ✅ Sidebar opened');
  } else {
    console.error('[CartSidebar] ❌ Sidebar elements not found');
  }
}

/**
 * Close cart sidebar
 */
function closeCartSidebar(): void {
  console.log('[CartSidebar] Closing sidebar...');
  
  const sidebar = document.getElementById('cart-sidebar');
  const overlay = document.getElementById('cart-sidebar-overlay');
  
  if (sidebar && overlay) {
    sidebar.classList.remove('active');
    overlay.classList.remove('active');
    document.body.style.overflow = '';
    console.log('[CartSidebar] ✅ Sidebar closed');
  }
}

/**
 * Render cart items
 */
function renderCart(): void {
  const container = document.getElementById('cart-sidebar-items');
  if (!container) {
    console.error('[CartSidebar] Cart items container not found');
    return;
  }
  
  if (cartItems.length === 0) {
    container.innerHTML = `
      <div class="cart-sidebar-empty">
        <i class="material-icons">shopping_cart</i>
        <p data-i18n="cart.empty">${currentLang === 'vi' ? 'Giỏ hàng trống' : 'Cart is empty'}</p>
      </div>
    `;
    return;
  }
  
  container.innerHTML = cartItems.map(item => {
    // CRITICAL: Handle both string and object name formats
    const displayName = typeof item.name === 'object' 
      ? (item.name[currentLang] || item.name.vi || item.name.en || 'Product')
      : (item.name || 'Product');
    
    return `
    <div class="cart-sidebar-item" data-item-id="${item.id}">
      <div class="cart-sidebar-item-image">
        <img src="${item.image}" alt="${displayName}">
      </div>
      <div class="cart-sidebar-item-details">
        ${item.brand ? `<div class="cart-sidebar-item-brand">${item.brand}</div>` : ''}
        <div class="cart-sidebar-item-name">${displayName}</div>
        <div class="cart-sidebar-item-price">$${item.price.toFixed(2)}</div>
        <div class="cart-sidebar-item-controls">
          <div class="cart-sidebar-item-quantity">
            <button onclick="updateCartItemQuantity('${item.id}', ${item.quantity - 1})" ${item.quantity <= 1 ? 'disabled' : ''}>
              <i class="material-icons">remove</i>
            </button>
            <span>${item.quantity}</span>
            <button onclick="updateCartItemQuantity('${item.id}', ${item.quantity + 1})">
              <i class="material-icons">add</i>
            </button>
          </div>
          <button class="cart-sidebar-item-remove" onclick="removeCartItem('${item.id}')" aria-label="Remove item">
            <i class="material-icons">delete_outline</i>
          </button>
        </div>
      </div>
    </div>
    `;
  }).join('');
  
  updateSubtotal();
}

/**
 * Update cart item quantity
 */
function updateCartItemQuantity(itemId: string, newQuantity: number): void {
  console.log('[CartSidebar] Updating quantity:', itemId, newQuantity);
  
  if (newQuantity < 1) {
    removeCartItem(itemId);
    return;
  }
  
  const itemIndex = cartItems.findIndex(item => item.id === itemId);
  if (itemIndex !== -1 && cartItems[itemIndex]) {
    cartItems[itemIndex].quantity = newQuantity;
    saveCart();
    renderCart();
    updateCartCount();
    
    // Dispatch event
    window.dispatchEvent(new CustomEvent('cartUpdated', { 
      detail: { cart: cartItems } 
    }));
  }
}

/**
 * Remove item from cart
 */
function removeCartItem(itemId: string): void {
  console.log('[CartSidebar] Removing item:', itemId);
  
  cartItems = cartItems.filter(item => item.id !== itemId);
  saveCart();
  renderCart();
  updateCartCount();
  
  // Dispatch event
  window.dispatchEvent(new CustomEvent('cartUpdated', { 
    detail: { cart: cartItems } 
  }));
}

/**
 * Update subtotal display
 */
function updateSubtotal(): void {
  const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const subtotalElement = document.getElementById('cart-sidebar-subtotal');
  
  if (subtotalElement) {
    subtotalElement.textContent = `$${subtotal.toFixed(2)}`;
  }
}

/**
 * Update cart count badge
 */
function updateCartCount(): void {
  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const countElement = document.getElementById('cart-sidebar-item-count');
  
  if (countElement) {
    countElement.textContent = totalItems.toString();
  }
  
  // Update header cart badge
  const headerBadge = document.querySelector('.cart-badge');
  if (headerBadge) {
    headerBadge.textContent = totalItems.toString();
    
    if (totalItems > 0) {
      headerBadge.classList.add('active');
    } else {
      headerBadge.classList.remove('active');
    }
  }
}

/**
 * Navigate to full cart page
 */
function viewFullCart(): void {
  console.log('[CartSidebar] Navigating to cart.html');
  window.location.href = 'cart.html';
}

/**
 * Proceed to checkout
 */
function proceedToCheckout(): void {
  console.log('[CartSidebar] Proceeding to checkout...');
  
  if (cartItems.length === 0) {
    alert(currentLang === 'vi' ? 'Giỏ hàng trống' : 'Cart is empty');
    return;
  }
  
  // Save cart to sessionStorage for checkout
  try {
    sessionStorage.setItem('checkoutCart', JSON.stringify(cartItems));
    console.log('[CartSidebar] ✅ Cart saved to sessionStorage for checkout');
    
    // Navigate to payment page
    window.location.href = 'payment.html';
  } catch (error) {
    console.error('[CartSidebar] Error saving to sessionStorage:', error);
    alert(currentLang === 'vi' ? 'Có lỗi xảy ra. Vui lòng thử lại.' : 'An error occurred. Please try again.');
  }
}

/**
 * Handle cart update event
 */
function handleCartUpdate(event: Event): void {
  const customEvent = event as CustomEvent;
  console.log('[CartSidebar] Cart updated event received:', customEvent.detail);
  
  loadCart();
}

/**
 * Handle language change
 */
function handleLanguageChange(event: Event): void {
  const customEvent = event as CustomEvent;
  const newLang = customEvent.detail?.language;
  
  if (newLang && (newLang === 'vi' || newLang === 'en')) {
    currentLang = newLang;
    console.log('[CartSidebar] Language changed to:', currentLang);
    renderCart();
  }
}

// Auto-initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

// Export for manual initialization
export { init };

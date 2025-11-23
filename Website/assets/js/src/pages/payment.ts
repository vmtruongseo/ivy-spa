/**
 * Payment Page - TypeScript
 * 
 * Handles checkout process with:
 * - Form validation
 * - Order creation
 * - Payment method selection
 * - Order summary display
 * - sessionStorage management
 * - i18n support
 * 
 * @module pages/payment
 */

import type {
  CartItem,
  Order,
  CustomerInfo,
  ShippingAddress,
  PaymentMethod,
  OrderTotals
} from '../../types/ecommerce.js';

// ========================================
// PAYMENT STATE
// ========================================

let orderItems: CartItem[] = [];
let orderTotals: OrderTotals = {
  subtotal: 0,
  shipping: 15.00,
  tax: 0,
  total: 0,
  currency: 'CAD'
};

// ========================================
// INITIALIZATION
// ========================================

/**
 * Initialize payment page
 */
async function initPaymentPage(): Promise<void> {
  console.log('[Payment] Initializing payment page...');
  
  // Load cart from sessionStorage
  loadCheckoutCart();
  
  // Render order summary
  renderOrderSummary();
  
  // Setup form handlers
  setupFormHandlers();
  
  // Setup payment method selection
  setupPaymentMethodSelection();
  
  console.log('[Payment] Initialization complete');
}

// ========================================
// STORAGE MANAGEMENT
// ========================================

/**
 * Load checkout cart from sessionStorage
 */
function loadCheckoutCart(): void {
  try {
    const stored = sessionStorage.getItem('checkoutCart');
    if (!stored) {
      console.warn('[Payment] No checkout cart found, redirecting to cart...');
      window.location.href = 'cart.html';
      return;
    }
    
    orderItems = JSON.parse(stored) as CartItem[];
    calculateTotals();
    console.log(`[Payment] Loaded ${orderItems.length} items from checkout`);
  } catch (error) {
    console.error('[Payment] Error loading checkout cart:', error);
    window.location.href = 'cart.html';
  }
}

// ========================================
// CALCULATIONS
// ========================================

/**
 * Calculate order totals
 */
function calculateTotals(): void {
  // Calculate subtotal
  orderTotals.subtotal = orderItems.reduce((sum, item) => {
    return sum + (item.price * item.quantity);
  }, 0);
  
  // Calculate tax (13% HST)
  orderTotals.tax = orderTotals.subtotal * 0.13;
  
  // Calculate total
  orderTotals.total = orderTotals.subtotal + orderTotals.shipping + orderTotals.tax;
}

// ========================================
// RENDER FUNCTIONS
// ========================================

/**
 * Render order summary sidebar
 */
function renderOrderSummary(): void {
  const container = document.getElementById('orderSummary');
  if (!container) {
    console.error('[Payment] Order summary container not found');
    return;
  }
  
  container.innerHTML = `
    <h2 class="summary-title" data-i18n="payment.orderSummary">${t('payment.orderSummary')}</h2>
    
    <div class="summary-items">
      ${orderItems.map(item => renderSummaryItem(item)).join('')}
    </div>
    
    <div class="summary-row">
      <span class="summary-label" data-i18n="cart.subtotal">${t('cart.subtotal')}</span>
      <span class="summary-value">${formatPrice(orderTotals.subtotal)}</span>
    </div>
    
    <div class="summary-row">
      <span class="summary-label" data-i18n="cart.shipping">${t('cart.shipping')}</span>
      <span class="summary-value">${formatPrice(orderTotals.shipping)}</span>
    </div>
    
    <div class="summary-row">
      <span class="summary-label" data-i18n="cart.tax">${t('cart.tax')}</span>
      <span class="summary-value">${formatPrice(orderTotals.tax)}</span>
    </div>
    
    <div class="summary-row total">
      <span class="summary-label" data-i18n="cart.total">${t('cart.total')}</span>
      <span class="summary-value total">${formatPrice(orderTotals.total)}</span>
    </div>
    
    <button class="btn-place-order" id="btnPlaceOrder">
      <i class="material-icons">shopping_cart_checkout</i>
      <span data-i18n="payment.placeOrder">${t('payment.placeOrder')}</span>
    </button>
    
    <div class="security-badges">
      <div class="security-badge">
        <i class="material-icons">lock</i>
        <span data-i18n="payment.securePayment">${t('payment.securePayment')}</span>
      </div>
      <div class="security-badge">
        <i class="material-icons">verified_user</i>
        <span data-i18n="payment.sslSecure">${t('payment.sslSecure')}</span>
      </div>
    </div>
  `;
  
  // Attach place order handler
  const btnPlaceOrder = document.getElementById('btnPlaceOrder');
  if (btnPlaceOrder) {
    btnPlaceOrder.addEventListener('click', handlePlaceOrder);
  }
}

/**
 * Render single summary item
 */
function renderSummaryItem(item: CartItem): string {
  const hasDiscount = item.originalPrice && item.originalPrice > item.price;
  const discountPercent = hasDiscount 
    ? Math.round(((item.originalPrice! - item.price) / item.originalPrice!) * 100)
    : 0;
  
  return `
    <div class="summary-item">
      <div class="summary-item-image">
        <img 
          src="${item.image}" 
          alt="${item.name}" 
          loading="lazy"
          onerror="this.onerror=null; this.src='assets/images/placeholder-product.jpg';">
      </div>
      <div class="summary-item-info">
        ${item.brand ? `<div class="summary-item-brand">${item.brand}</div>` : ''}
        <div class="summary-item-name">${item.name}</div>
        ${item.volume ? `<div class="summary-item-volume">${item.volume}</div>` : ''}
        <div class="summary-item-qty">
          <span data-i18n="cart.quantity">${t('cart.quantity')}</span>: ${item.quantity}
        </div>
      </div>
      <div class="summary-item-pricing">
        ${hasDiscount ? `
          <div class="summary-item-original-price">${formatPrice(item.originalPrice!)}</div>
          <div class="summary-item-discount">-${discountPercent}%</div>
        ` : ''}
        <div class="summary-item-price">${formatPrice(item.price * item.quantity)}</div>
        <div class="summary-item-unit-price">${formatPrice(item.price)}/<span data-i18n="payment.each">${t('payment.each')}</span></div>
      </div>
    </div>
  `;
}

// ========================================
// FORM HANDLERS
// ========================================

/**
 * Setup form event handlers
 */
function setupFormHandlers(): void {
  const form = document.getElementById('paymentForm') as HTMLFormElement;
  if (!form) return;
  
  // Prevent default form submission
  form.addEventListener('submit', (e) => {
    e.preventDefault();
  });
  
  // Validate inputs on blur
  const inputs = form.querySelectorAll('.form-input');
  inputs.forEach(input => {
    input.addEventListener('blur', () => {
      validateInput(input as HTMLInputElement);
    });
  });
}

/**
 * Validate single input field
 */
function validateInput(input: HTMLInputElement): boolean {
  const value = input.value.trim();
  let isValid = true;
  
  // Required field check
  if (input.required && !value) {
    isValid = false;
  }
  
  // Email validation
  if (input.type === 'email' && value) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    isValid = emailRegex.test(value);
  }
  
  // Phone validation (basic)
  if (input.type === 'tel' && value) {
    const phoneRegex = /^[\d\s\-\(\)]+$/;
    isValid = phoneRegex.test(value);
  }
  
  // Postal code validation (Canadian format)
  if (input.id === 'postalCode' && value) {
    const postalRegex = /^[A-Z]\d[A-Z]\s?\d[A-Z]\d$/i;
    isValid = postalRegex.test(value);
  }
  
  // Update UI
  if (isValid) {
    input.classList.remove('error');
  } else {
    input.classList.add('error');
  }
  
  return isValid;
}

/**
 * Validate entire form
 */
function validateForm(): boolean {
  const form = document.getElementById('paymentForm') as HTMLFormElement;
  if (!form) return false;
  
  let isValid = true;
  
  // Validate all required inputs
  const inputs = form.querySelectorAll('.form-input[required]') as NodeListOf<HTMLInputElement>;
  inputs.forEach(input => {
    if (!validateInput(input)) {
      isValid = false;
    }
  });
  
  // Validate terms agreement
  const termsCheckbox = document.getElementById('agreeTerms') as HTMLInputElement;
  if (!termsCheckbox.checked) {
    isValid = false;
    alert(t('payment.agreeTerms') + ' ' + t('payment.termsAndConditions'));
  }
  
  return isValid;
}

// ========================================
// PAYMENT METHOD SELECTION
// ========================================

/**
 * Setup payment method selection handlers
 */
function setupPaymentMethodSelection(): void {
  const methodLabels = document.querySelectorAll('.payment-method');
  
  methodLabels.forEach(label => {
    label.addEventListener('click', () => {
      // Remove selected class from all
      methodLabels.forEach(l => l.classList.remove('selected'));
      
      // Add selected class to clicked
      label.classList.add('selected');
    });
  });
}

// ========================================
// ORDER PLACEMENT
// ========================================

/**
 * Handle place order button click
 */
async function handlePlaceOrder(): Promise<void> {
  console.log('[Payment] Place order clicked');
  
  // Validate form
  if (!validateForm()) {
    console.warn('[Payment] Form validation failed');
    return;
  }
  
  // Get button
  const btn = document.getElementById('btnPlaceOrder') as HTMLButtonElement;
  if (!btn) return;
  
  // Disable button and show loading
  btn.disabled = true;
  const originalText = btn.innerHTML;
  btn.innerHTML = `
    <i class="material-icons" style="animation: spin 1s linear infinite;">sync</i>
    <span data-i18n="payment.processing">${t('payment.processing')}</span>
  `;
  
  try {
    // Collect form data
    const customerInfo = getCustomerInfo();
    const shippingAddress = getShippingAddress();
    const paymentMethod = getPaymentMethod();
    
    // Create order
    const order = createOrder(customerInfo, shippingAddress, paymentMethod);
    
    // Save to sessionStorage
    sessionStorage.setItem('completedOrder', JSON.stringify(order));
    console.log('[Payment] Order created:', order.orderNumber);
    
    // Clear cart
    localStorage.removeItem('ivySpaCart');
    sessionStorage.removeItem('checkoutCart');
    
    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Redirect to thank you page
    window.location.href = 'thankyou.html';
    
  } catch (error) {
    console.error('[Payment] Error placing order:', error);
    
    // Re-enable button
    btn.disabled = false;
    btn.innerHTML = originalText;
    
    alert('Error processing order. Please try again.');
  }
}

/**
 * Get customer info from form
 */
function getCustomerInfo(): CustomerInfo {
  return {
    name: (document.getElementById('customerName') as HTMLInputElement).value.trim(),
    email: (document.getElementById('customerEmail') as HTMLInputElement).value.trim(),
    phone: (document.getElementById('customerPhone') as HTMLInputElement).value.trim()
  };
}

/**
 * Get shipping address from form
 */
function getShippingAddress(): ShippingAddress {
  return {
    address: (document.getElementById('shippingAddress') as HTMLInputElement).value.trim(),
    city: (document.getElementById('shippingCity') as HTMLInputElement).value.trim(),
    province: (document.getElementById('shippingProvince') as HTMLInputElement).value.trim(),
    postalCode: (document.getElementById('shippingPostalCode') as HTMLInputElement).value.trim(),
    country: (document.getElementById('shippingCountry') as HTMLInputElement).value.trim(),
    sameAsBilling: (document.getElementById('sameAsBilling') as HTMLInputElement).checked
  };
}

/**
 * Get payment method from form
 */
function getPaymentMethod(): PaymentMethod {
  const selected = document.querySelector('input[name="paymentMethod"]:checked') as HTMLInputElement;
  return {
    method: (selected?.value as 'card' | 'etransfer' | 'store') || 'card'
  };
}

/**
 * Create order object
 */
function createOrder(
  customer: CustomerInfo,
  shipping: ShippingAddress,
  payment: PaymentMethod
): Order {
  // Generate order number
  const orderNumber = 'IVY' + Date.now();
  
  // Get current date
  const orderDate = new Date().toISOString();
  
  return {
    orderNumber,
    orderDate,
    customer,
    shipping,
    payment,
    items: orderItems,
    totals: orderTotals,
    status: 'pending'
  };
}

// ========================================
// UTILITIES
// ========================================

/**
 * Format price as CAD currency
 */
function formatPrice(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

/**
 * Get current language from i18n system
 */
// function getCurrentLanguage(): 'vi' | 'en' {
//   return (window as any).currentLanguage || 'vi';
// }

/**
 * Translation helper
 */
function t(key: string, fallback?: string): string {
  if (typeof (window as any).t === 'function') {
    return (window as any).t(key, fallback);
  }
  return fallback || key;
}

// ========================================
// WINDOW EXPORTS
// ========================================

window.handlePlaceOrder = handlePlaceOrder;

// ========================================
// AUTO-INITIALIZE
// ========================================

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initPaymentPage);
} else {
  initPaymentPage();
}

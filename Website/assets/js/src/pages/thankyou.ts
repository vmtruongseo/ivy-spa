/**
 * Thank You Page - TypeScript
 * 
 * Displays order confirmation with:
 * - Order details from sessionStorage
 * - Items list with images
 * - Order totals
 * - Customer and shipping info
 * - Print invoice functionality
 * - i18n support
 * 
 * @module pages/thankyou
 */

import type { Order } from '../../types/ecommerce.js';

// ========================================
// STATE
// ========================================

let completedOrder: Order | null = null;

// ========================================
// INITIALIZATION
// ========================================

/**
 * Initialize thank you page
 */
async function initThankYouPage(): Promise<void> {
  console.log('[ThankYou] Initializing thank you page...');
  
  // Load completed order from sessionStorage
  loadCompletedOrder();
  
  // Render order details
  if (completedOrder) {
    renderOrderDetails();
  } else {
    showErrorState();
  }
  
  console.log('[ThankYou] Initialization complete');
}

// ========================================
// STORAGE MANAGEMENT
// ========================================

/**
 * Load completed order from sessionStorage
 */
function loadCompletedOrder(): void {
  try {
    const stored = sessionStorage.getItem('completedOrder');
    if (!stored) {
      console.warn('[ThankYou] No completed order found');
      return;
    }
    
    completedOrder = JSON.parse(stored) as Order;
    console.log('[ThankYou] Loaded order:', completedOrder.orderNumber);
    
    // Clear sessionStorage after loading
    // sessionStorage.removeItem('completedOrder');
    
  } catch (error) {
    console.error('[ThankYou] Error loading order:', error);
  }
}

// ========================================
// RENDER FUNCTIONS
// ========================================

/**
 * Render complete order details
 */
function renderOrderDetails(): void {
  if (!completedOrder) return;
  
  const container = document.getElementById('orderDetails');
  if (!container) {
    console.error('[ThankYou] Order details container not found');
    return;
  }
  
  container.innerHTML = `
    <div class="order-info-card">
      <div class="order-header">
        <div>
          <div class="order-number">
            <span data-i18n="thankyou.orderNumber">${t('thankyou.orderNumber')}</span>: #${completedOrder.orderNumber}
          </div>
          <div class="order-date">
            <span data-i18n="thankyou.orderDate">${t('thankyou.orderDate')}</span>: ${formatDate(completedOrder.orderDate)}
          </div>
        </div>
        <button class="btn-print" onclick="window.print()">
          <i class="material-icons">print</i>
          <span data-i18n="thankyou.printInvoice">${t('thankyou.printInvoice')}</span>
        </button>
      </div>

      <div class="order-details-grid">
        <div class="detail-section">
          <h4>
            <i class="material-icons" style="font-size: 20px; color: var(--primary-color);">local_shipping</i>
            <span data-i18n="thankyou.shippingInfo">${t('thankyou.shippingInfo')}</span>
          </h4>
          <p>
            ${completedOrder.customer.name}<br>
            ${completedOrder.shipping.address}<br>
            ${completedOrder.shipping.city}, ${completedOrder.shipping.province}<br>
            ${completedOrder.shipping.postalCode}<br>
            ${completedOrder.shipping.country}
          </p>
        </div>

        <div class="detail-section">
          <h4>
            <i class="material-icons" style="font-size: 20px; color: var(--primary-color);">payment</i>
            <span data-i18n="thankyou.paymentInfo">${t('thankyou.paymentInfo')}</span>
          </h4>
          <p>${formatPaymentMethod(completedOrder.payment.method)}</p>
        </div>
      </div>

      <div class="ordered-items">
        <h4 data-i18n="thankyou.orderedItems">${t('thankyou.orderedItems')}</h4>
        ${completedOrder.items.map((item: any) => renderOrderItem(item)).join('')}
      </div>

      <div class="order-totals">
        <div class="total-row">
          <span data-i18n="cart.subtotal">${t('cart.subtotal')}</span>
          <span class="amount">${formatPrice(completedOrder.totals.subtotal)}</span>
        </div>
        <div class="total-row">
          <span data-i18n="cart.shipping">${t('cart.shipping')}</span>
          <span class="amount">${formatPrice(completedOrder.totals.shipping)}</span>
        </div>
        <div class="total-row">
          <span data-i18n="cart.tax">${t('cart.tax')}</span>
          <span class="amount">${formatPrice(completedOrder.totals.tax)}</span>
        </div>
        <div class="total-row final">
          <span data-i18n="cart.total">${t('cart.total')}</span>
          <span class="amount">${formatPrice(completedOrder.totals.total)}</span>
        </div>
      </div>
    </div>
  `;
}

/**
 * Render single order item
 */
function renderOrderItem(item: any): string {
  return `
    <div class="order-item">
      <div class="order-item-image">
        <img src="${item.image}" alt="${item.name}" loading="lazy">
      </div>
      <div class="order-item-info">
        <div class="order-item-brand">${item.brand}</div>
        <div class="order-item-name">${item.name}</div>
        <div class="order-item-qty" data-i18n="cart.quantity">${t('cart.quantity')}: ${item.quantity}</div>
      </div>
      <div class="order-item-price">${formatPrice(item.price * item.quantity)}</div>
    </div>
  `;
}

/**
 * Show error state when no order found
 */
function showErrorState(): void {
  const container = document.getElementById('orderDetails');
  if (!container) return;
  
  container.innerHTML = `
    <div class="order-info-card" style="text-align: center; padding: 60px 20px;">
      <i class="material-icons" style="font-size: 80px; color: #E8E6E3; margin-bottom: 20px;">error_outline</i>
      <h3 style="font-size: 24px; font-weight: 700; color: var(--text-primary); margin-bottom: 12px;">
        Order Not Found
      </h3>
      <p style="color: var(--text-secondary); margin-bottom: 32px;">
        We couldn't find your order details. Please check your email for order confirmation.
      </p>
      <a href="index.html" class="btn-action btn-primary" style="display: inline-flex;">
        <i class="material-icons">home</i>
        <span data-i18n="thankyou.backToHome">${t('thankyou.backToHome')}</span>
      </a>
    </div>
  `;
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
 * Format date to readable format
 */
function formatDate(dateString: string): string {
  const date = new Date(dateString);
  const lang = getCurrentLanguage();
  
  const options: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  };
  
  return date.toLocaleDateString(lang === 'vi' ? 'vi-VN' : 'en-CA', options);
}

/**
 * Format payment method for display
 */
function formatPaymentMethod(method: string): string {
  const methodMap: { [key: string]: string } = {
    'card': t('payment.paymentMethods.card'),
    'etransfer': t('payment.paymentMethods.etransfer'),
    'store': t('payment.paymentMethods.store')
  };
  
  return methodMap[method] || method;
}

/**
 * Get current language from i18n system
 */
function getCurrentLanguage(): 'vi' | 'en' {
  return (window as any).currentLanguage || 'vi';
}

/**
 * Translation helper
 */
function t(key: string, fallback?: string): string {
  if (typeof (window as any).t === 'function') {
    return (window as any).t(key, fallback);
  }
  return fallback || key;
}

/**
 * Send confirmation email (placeholder)
 */
// Commented out - not currently used
/*
async function sendConfirmationEmail(): Promise<void> {
  if (!completedOrder) return;
  
  console.log('[ThankYou] Sending confirmation email to:', completedOrder.customer.email);
  
  // TODO: Implement actual email sending logic
  // This would typically be handled by a backend API
  
  try {
    // Example API call (not implemented):
    // await fetch('/api/orders/send-confirmation', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify({
    //     orderNumber: completedOrder.orderNumber,
    //     email: completedOrder.customer.email
    //   })
    // });
    
    console.log('[ThankYou] Confirmation email sent successfully');
  } catch (error) {
    console.error('[ThankYou] Error sending confirmation email:', error);
  }
}
*/

// ========================================
// AUTO-INITIALIZE
// ========================================

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', async () => {
    await initThankYouPage();
    // Optionally send confirmation email
    // await sendConfirmationEmail();
  });
} else {
  initThankYouPage().then(async () => {
    // Optionally send confirmation email
    // await sendConfirmationEmail();
  });
}

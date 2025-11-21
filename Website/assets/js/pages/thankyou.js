/**
 * Thank You Page
 * Displays order confirmation and details
 */

// Order data
let completedOrder = null;

/**
 * Initialize thank you page
 */
async function initThankYouPage() {
    console.log('[Thank You] Initializing thank you page...');
    
    // Load completed order from sessionStorage
    loadCompletedOrder();
    
    // Render order details
    renderOrderDetails();
}

/**
 * Load completed order from sessionStorage
 */
function loadCompletedOrder() {
    const stored = sessionStorage.getItem('completedOrder');
    if (stored) {
        try {
            completedOrder = JSON.parse(stored);
            console.log('[Thank You] Loaded completed order:', completedOrder);
        } catch (error) {
            console.error('[Thank You] Failed to parse completed order:', error);
            completedOrder = null;
        }
    }
    
    // Redirect to home if no order
    if (!completedOrder) {
        console.warn('[Thank You] No completed order found, redirecting to home');
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 2000);
    }
}

/**
 * Render order details
 */
function renderOrderDetails() {
    if (!completedOrder) return;
    
    // Update order number and date
    const orderNumberEl = document.getElementById('orderNumber');
    const orderDateEl = document.getElementById('orderDate');
    
    if (orderNumberEl) {
        orderNumberEl.textContent = `Đơn hàng #${completedOrder.orderNumber}`;
    }
    
    if (orderDateEl) {
        const orderDate = new Date(completedOrder.orderDate);
        orderDateEl.textContent = orderDate.toLocaleDateString('vi-VN', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }
    
    // Render shipping info
    const shippingInfoEl = document.getElementById('shippingInfo');
    if (shippingInfoEl && completedOrder.customer && completedOrder.shipping) {
        shippingInfoEl.innerHTML = `
            <p>${completedOrder.customer.name}</p>
            <p>${completedOrder.shipping.address}</p>
            <p>${completedOrder.shipping.city}, ${completedOrder.shipping.province} ${completedOrder.shipping.postalCode}</p>
            <p>${completedOrder.shipping.country}</p>
        `;
    }
    
    // Render payment info
    const paymentInfoEl = document.getElementById('paymentInfo');
    if (paymentInfoEl && completedOrder.payment) {
        const paymentMethodMap = {
            'card': 'Thẻ Tín Dụng / Ghi Nợ',
            'etransfer': 'Interac E-Transfer',
            'store': 'Thanh Toán Tại Cửa Hàng'
        };
        paymentInfoEl.innerHTML = `
            <p>${paymentMethodMap[completedOrder.payment.method] || completedOrder.payment.method}</p>
        `;
    }
    
    // Render order items
    const orderItemsListEl = document.getElementById('orderItemsList');
    if (orderItemsListEl && completedOrder.items) {
        orderItemsListEl.innerHTML = completedOrder.items.map(item => `
            <div class="order-item">
                <div class="order-item-image">
                    <img src="${item.image}" alt="${item.name}" loading="lazy">
                </div>
                <div class="order-item-details">
                    <div class="order-item-name">${item.name}</div>
                    <div class="order-item-brand">${item.brand || 'IVY Beauty & Spa'}</div>
                    <div class="order-item-qty">Số lượng: ${item.quantity}</div>
                </div>
                <div class="order-item-price">$${(item.price * item.quantity).toFixed(2)}</div>
            </div>
        `).join('');
    }
    
    // Render totals
    if (completedOrder.totals) {
        const subtotalEl = document.getElementById('subtotal');
        const shippingEl = document.getElementById('shipping');
        const taxEl = document.getElementById('tax');
        const totalEl = document.getElementById('total');
        
        if (subtotalEl) subtotalEl.textContent = `$${completedOrder.totals.subtotal.toFixed(2)}`;
        if (shippingEl) shippingEl.textContent = `$${completedOrder.totals.shipping.toFixed(2)}`;
        if (taxEl) taxEl.textContent = `$${completedOrder.totals.tax.toFixed(2)}`;
        if (totalEl) totalEl.textContent = `$${completedOrder.totals.total.toFixed(2)}`;
    }
}

/**
 * Send confirmation email (placeholder)
 */
function sendConfirmationEmail() {
    if (!completedOrder || !completedOrder.customer) return;
    
    console.log('[Thank You] Sending confirmation email to:', completedOrder.customer.email);
    
    // In production, this would call an API to send email
    // For now, just log the action
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initThankYouPage);
} else {
    initThankYouPage();
}

// Export functions
export { initThankYouPage, sendConfirmationEmail };

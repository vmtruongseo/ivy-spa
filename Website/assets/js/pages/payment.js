/**
 * Payment Page
 * Handles checkout form, order summary, and order placement
 */

// Order state
let orderItems = [];
let orderTotals = {
    subtotal: 0,
    shipping: 15.00,
    tax: 0,
    total: 0
};

/**
 * Initialize payment page
 */
async function initPaymentPage() {
    console.log('[Payment] Initializing payment page...');
    
    // Load cart from sessionStorage
    loadCheckoutCart();
    
    // Render order summary
    renderOrderSummary();
    
    // Load saved form data
    loadSavedFormData();
    
    // Setup form handlers
    setupFormHandlers();
    
    // Setup payment method selection
    setupPaymentMethodSelection();
    
    // Auto-save form data on input
    setupAutoSave();
}

/**
 * Load checkout cart from sessionStorage
 */
function loadCheckoutCart() {
    const stored = sessionStorage.getItem('checkoutCart');
    if (stored) {
        try {
            orderItems = JSON.parse(stored);
            console.log('[Payment] Loaded checkout cart:', orderItems);
        } catch (error) {
            console.error('[Payment] Failed to parse checkout cart:', error);
            orderItems = [];
        }
    }
    
    // Redirect to cart if empty
    if (orderItems.length === 0) {
        alert('Giỏ hàng trống. Vui lòng thêm sản phẩm.');
        window.location.href = 'cart.html';
    }
}

/**
 * Render order summary
 */
function renderOrderSummary() {
    const orderItemsContainer = document.getElementById('orderItems');
    if (!orderItemsContainer) return;
    
    // Calculate totals
    orderTotals.subtotal = orderItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    orderTotals.tax = orderTotals.subtotal * 0.13; // HST 13%
    orderTotals.total = orderTotals.subtotal + orderTotals.shipping + orderTotals.tax;
    
    // Render items
    orderItemsContainer.innerHTML = orderItems.map(item => `
        <div class="order-item">
            <div class="order-item-image">
                <img src="${item.image}" alt="${item.name}" loading="lazy">
            </div>
            <div class="order-item-info">
                <div class="order-item-name">${item.name}</div>
                <div class="order-item-qty">Số lượng: ${item.quantity}</div>
            </div>
            <div class="order-item-price">$${(item.price * item.quantity).toFixed(2)}</div>
        </div>
    `).join('');
    
    // Update totals
    document.getElementById('subtotalAmount').textContent = `$${orderTotals.subtotal.toFixed(2)}`;
    document.getElementById('shippingAmount').textContent = `$${orderTotals.shipping.toFixed(2)}`;
    document.getElementById('taxAmount').textContent = `$${orderTotals.tax.toFixed(2)}`;
    document.getElementById('totalAmount').textContent = `$${orderTotals.total.toFixed(2)}`;
}

/**
 * Setup form handlers
 */
function setupFormHandlers() {
    const form = document.getElementById('paymentForm');
    const placeOrderBtn = document.getElementById('placeOrderBtn');
    const sameAsBillingCheckbox = document.getElementById('sameAsBilling');
    
    // Place order button
    if (placeOrderBtn) {
        placeOrderBtn.addEventListener('click', handlePlaceOrder);
    }
    
    // Same as billing checkbox
    if (sameAsBillingCheckbox) {
        sameAsBillingCheckbox.addEventListener('change', (e) => {
            // Could toggle billing address fields here
            console.log('[Payment] Same as billing:', e.target.checked);
        });
    }
    
    // Form validation on input
    if (form) {
        const inputs = form.querySelectorAll('.form-input');
        inputs.forEach(input => {
            input.addEventListener('blur', (e) => {
                if (!e.target.checkValidity()) {
                    e.target.style.borderColor = '#DC2626';
                } else {
                    e.target.style.borderColor = '#E8E6E3';
                }
            });
        });
    }
}

/**
 * Setup payment method selection
 */
function setupPaymentMethodSelection() {
    const paymentMethods = document.querySelectorAll('.payment-method');
    
    paymentMethods.forEach(method => {
        method.addEventListener('click', () => {
            // Remove selected class from all
            paymentMethods.forEach(m => m.classList.remove('selected'));
            
            // Add selected class to clicked
            method.classList.add('selected');
            
            // Check the radio button
            const radio = method.querySelector('input[type="radio"]');
            if (radio) {
                radio.checked = true;
                saveFormData(); // Save payment method selection
            }
        });
    });
}

/**
 * Load saved form data from localStorage
 */
function loadSavedFormData() {
    const saved = localStorage.getItem('ivySpaPaymentForm');
    if (!saved) return;
    
    try {
        const formData = JSON.parse(saved);
        console.log('[Payment] Loading saved form data:', formData);
        
        // Customer info
        if (formData.customerName) document.getElementById('customerName').value = formData.customerName;
        if (formData.customerEmail) document.getElementById('customerEmail').value = formData.customerEmail;
        if (formData.customerPhone) document.getElementById('customerPhone').value = formData.customerPhone;
        
        // Shipping address
        if (formData.shippingAddress) document.getElementById('shippingAddress').value = formData.shippingAddress;
        if (formData.shippingCity) document.getElementById('shippingCity').value = formData.shippingCity;
        if (formData.shippingProvince) document.getElementById('shippingProvince').value = formData.shippingProvince;
        if (formData.shippingPostalCode) document.getElementById('shippingPostalCode').value = formData.shippingPostalCode;
        if (formData.shippingCountry) document.getElementById('shippingCountry').value = formData.shippingCountry;
        
        // Same as billing checkbox
        if (formData.sameAsBilling !== undefined) {
            document.getElementById('sameAsBilling').checked = formData.sameAsBilling;
        }
        
        // Payment method
        if (formData.paymentMethod) {
            const radio = document.querySelector(`input[name="paymentMethod"][value="${formData.paymentMethod}"]`);
            if (radio) {
                radio.checked = true;
                radio.closest('.payment-method').classList.add('selected');
            }
        }
        
        console.log('[Payment] ✅ Form data restored from localStorage');
    } catch (error) {
        console.error('[Payment] Failed to load saved form data:', error);
    }
}

/**
 * Save form data to localStorage
 */
function saveFormData() {
    const formData = {
        // Customer info
        customerName: document.getElementById('customerName')?.value || '',
        customerEmail: document.getElementById('customerEmail')?.value || '',
        customerPhone: document.getElementById('customerPhone')?.value || '',
        
        // Shipping address
        shippingAddress: document.getElementById('shippingAddress')?.value || '',
        shippingCity: document.getElementById('shippingCity')?.value || '',
        shippingProvince: document.getElementById('shippingProvince')?.value || '',
        shippingPostalCode: document.getElementById('shippingPostalCode')?.value || '',
        shippingCountry: document.getElementById('shippingCountry')?.value || '',
        
        // Same as billing
        sameAsBilling: document.getElementById('sameAsBilling')?.checked || false,
        
        // Payment method
        paymentMethod: document.querySelector('input[name="paymentMethod"]:checked')?.value || 'card'
    };
    
    localStorage.setItem('ivySpaPaymentForm', JSON.stringify(formData));
    console.log('[Payment] 💾 Form data saved to localStorage');
}

/**
 * Setup auto-save for form inputs
 */
function setupAutoSave() {
    const form = document.getElementById('paymentForm');
    if (!form) return;
    
    // Get all inputs
    const inputs = form.querySelectorAll('input, select');
    
    // Add change/input listeners
    inputs.forEach(input => {
        input.addEventListener('input', saveFormData);
        input.addEventListener('change', saveFormData);
    });
    
    console.log('[Payment] ✅ Auto-save enabled for', inputs.length, 'inputs');
}

/**
 * Handle place order
 */
async function handlePlaceOrder() {
    const form = document.getElementById('paymentForm');
    const agreeTerms = document.getElementById('agreeTerms');
    const placeOrderBtn = document.getElementById('placeOrderBtn');
    
    // Validate form
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }
    
    // Check terms agreement
    if (!agreeTerms.checked) {
        alert('Vui lòng đồng ý với Điều khoản và Điều kiện.');
        return;
    }
    
    // Disable button
    placeOrderBtn.disabled = true;
    placeOrderBtn.innerHTML = `
        <i class="material-icons">hourglass_empty</i>
        <span>Đang xử lý...</span>
    `;
    
    // Collect form data
    const orderData = {
        orderNumber: 'IVY' + Date.now().toString().slice(-8),
        orderDate: new Date().toISOString(),
        customer: {
            name: document.getElementById('customerName').value,
            email: document.getElementById('customerEmail').value,
            phone: document.getElementById('customerPhone').value
        },
        shipping: {
            address: document.getElementById('shippingAddress').value,
            city: document.getElementById('shippingCity').value,
            province: document.getElementById('shippingProvince').value,
            postalCode: document.getElementById('shippingPostalCode').value,
            country: document.getElementById('shippingCountry').value
        },
        payment: {
            method: document.querySelector('input[name="paymentMethod"]:checked').value
        },
        items: orderItems,
        totals: orderTotals
    };
    
    console.log('[Payment] Order data:', orderData);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Save order to sessionStorage for thank you page
    sessionStorage.setItem('completedOrder', JSON.stringify(orderData));
    
    // Clear cart and saved form data
    localStorage.removeItem('ivySpaCart');
    localStorage.removeItem('ivySpaPaymentForm'); // Clear saved payment form
    sessionStorage.removeItem('checkoutCart');
    
    console.log('[Payment] ✅ Order placed, cart and form data cleared');
    
    // Redirect to thank you page
    window.location.href = 'thankyou.html';
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPaymentPage);
} else {
    initPaymentPage();
}

// Export functions
export { initPaymentPage, handlePlaceOrder };

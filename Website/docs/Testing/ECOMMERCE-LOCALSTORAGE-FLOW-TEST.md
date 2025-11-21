# E-Commerce localStorage Flow - Testing Guide

**Date:** November 20, 2025  
**Purpose:** Verify cart data flows correctly through entire e-commerce journey  
**Browser:** Chrome DevTools recommended

---

## 🎯 localStorage/sessionStorage Keys Overview

### **localStorage Keys (Persistent Cart)**

| Key | Description | Data Type | When Set | When Cleared |
|-----|-------------|-----------|----------|--------------|
| `ivySpaCart` | Shopping cart items | Array of CartItem | Add to cart | After order completion |
| `ivySpaPaymentForm` | Payment form auto-save | Object (10 fields) | Form input changes | After order completion |

### **sessionStorage Keys (Temporary Order Data)**

| Key | Description | Data Type | When Set | When Cleared |
|-----|-------------|-----------|----------|--------------|
| `checkoutCart` | Cart snapshot for checkout | Array of CartItem | Click "Thanh Toán" | After order placed |
| `completedOrder` | Order confirmation data | Object | After successful order | Click "Continue Shopping" |

---

## 🧪 Test Flow #1: Add to Cart → View Cart

### **Step 1: Start Fresh**
```javascript
// Open DevTools Console (F12)
localStorage.clear();
sessionStorage.clear();
console.log('✅ Storage cleared');
```

### **Step 2: Browse Products**
1. Navigate to: `http://localhost:8001/products.html`
2. **VERIFY Console Logs:**
   ```
   [Products] Loading components...
   [Products] ✅ Loaded cartSidebar
   [CartSidebar] Initializing...
   [CartSidebar] Loaded cart: 0 items
   [CartSidebar] ✅ Initialized successfully
   ```

### **Step 3: Add Product #1**
1. Click "Thêm Vào Giỏ" on first product (e.g., Serum Vitamin C)
2. **VERIFY Console Logs:**
   ```
   [CartSidebar] Opening sidebar...
   [CartSidebar] ✅ Sidebar opened
   ```
3. **VERIFY Cart Sidebar:**
   - Sidebar slides in from right ✅
   - Product name displays ✅
   - Price shows ✅
   - Quantity = 1 ✅
   - Subtotal updates ✅

4. **VERIFY localStorage:**
   - Open: DevTools → Application → Local Storage → `http://localhost:8001`
   - Key: `ivySpaCart`
   - Value:
     ```json
     [
       {
         "id": "product-001",
         "name": {"vi": "Serum Vitamin C", "en": "Vitamin C Serum"},
         "price": 89.00,
         "image": "assets/images/products/serum.jpg",
         "quantity": 1,
         "category": "skincare",
         "brand": "LA ROCHE-POSAY"
       }
     ]
     ```

### **Step 4: Add Product #2**
1. Close cart sidebar
2. Click "Thêm Vào Giỏ" on second product (e.g., Laneige Cushion)
3. **VERIFY localStorage Updated:**
   - Array now has 2 items ✅
   - Total items in badge = 2 ✅

### **Step 5: Update Quantity in Sidebar**
1. Open cart sidebar
2. Click "+" on first product
3. **VERIFY:**
   - Quantity changes from 1 → 2 ✅
   - Subtotal recalculates ✅
   - Console logs:
     ```
     [CartSidebar] Updating quantity: product-001 2
     [CartSidebar] Cart saved: 2 items
     ```
   - localStorage updated with new quantity ✅

### **Step 6: Navigate to Cart Page**
1. Click "Xem Giỏ Hàng" button in sidebar
2. **VERIFY Redirect:**
   - URL: `http://localhost:8001/cart.html` ✅
3. **VERIFY Console Logs:**
   ```
   [Cart] Loading cart from localStorage...
   [Cart] Found 2 items in cart
   [Cart] ✅ Cart loaded successfully
   ```
4. **VERIFY Cart Page Display:**
   - 2 products in table ✅
   - Product #1 quantity = 2 ✅
   - Product #2 quantity = 1 ✅
   - Subtotal = (89 × 2) + 59 = $237 ✅
   - Shipping fee = $15 ✅
   - Total = $252 ✅

5. **VERIFY Loading Screen:**
   - Loading screen appears ✅
   - Hides after ~1 second ✅
   - Header/footer visible ✅

---

## 🧪 Test Flow #2: Cart → Checkout (Payment)

### **Step 1: From Cart Page, Click Checkout**
1. Click "Thanh Toán" button on cart.html
2. **VERIFY Console Logs:**
   ```
   [Cart] Proceeding to checkout...
   [Cart] ✅ Cart saved to sessionStorage for checkout
   ```
3. **VERIFY sessionStorage Created:**
   - Open: DevTools → Application → Session Storage → `http://localhost:8001`
   - Key: `checkoutCart`
   - Value: Same as `ivySpaCart` (2 items) ✅

4. **VERIFY Redirect:**
   - URL: `http://localhost:8001/payment.html` ✅

### **Step 2: Verify Payment Page Loads Data**
1. **VERIFY Console Logs:**
   ```
   [Payment] Loading components...
   [Payment] Loading cart from sessionStorage...
   [Payment] Found 2 items in checkoutCart
   [Payment] ✅ Order summary loaded
   ```

2. **VERIFY Order Summary (Right Sidebar):**
   - **Đơn Hàng Của Bạn** section visible ✅
   - Product #1: Serum Vitamin C × 2 = $178 ✅
   - Product #2: Laneige Cushion × 1 = $59 ✅
   - Tạm tính: $237 ✅
   - Phí vận chuyển: $15 ✅
   - Thuế (HST 13%): $0 ✅ (or calculated)
   - **Tổng cộng: $252** ✅

3. **VERIFY Form Fields Empty (First Load):**
   - Name: Empty ✅
   - Email: Empty ✅
   - Phone: Empty ✅
   - Address: Empty ✅

---

## 🧪 Test Flow #3: Payment Form Auto-Save

### **Step 1: Fill Form Fields**
1. Enter data:
   - Họ và Tên: `Nguyễn Văn A`
   - Email: `test@example.com`
   - Số Điện Thoại: `0901234567`
   - Địa chỉ: `123 Main Street`
   - Thành phố: `Toronto`
   - Tỉnh/Bang: `Ontario`
   - Mã bưu điện: `M5V 3A8`
   - Quốc gia: `Canada`

2. **VERIFY Console Logs (After Each Field):**
   ```
   [Payment] Form auto-saved
   ```

3. **VERIFY localStorage Updated:**
   - Key: `ivySpaPaymentForm`
   - Value:
     ```json
     {
       "fullName": "Nguyễn Văn A",
       "email": "test@example.com",
       "phone": "0901234567",
       "address": "123 Main Street",
       "city": "Toronto",
       "province": "Ontario",
       "postalCode": "M5V 3A8",
       "country": "Canada",
       "sameAsShipping": true,
       "paymentMethod": "credit-card"
     }
     ```

### **Step 2: Test Auto-Restore**
1. Refresh page (F5)
2. **VERIFY Console Logs:**
   ```
   [Payment] Restoring saved form data...
   [Payment] ✅ Form restored from localStorage
   ```
3. **VERIFY All Fields Repopulated:**
   - Name: `Nguyễn Văn A` ✅
   - Email: `test@example.com` ✅
   - Address: `123 Main Street` ✅
   - All other fields restored ✅

---

## 🧪 Test Flow #4: Place Order → Thank You Page

### **Step 1: Submit Order**
1. On payment.html, click "Đặt Hàng" button
2. **VERIFY Console Logs:**
   ```
   [Payment] Processing order...
   [Payment] ✅ Order placed successfully
   [Payment] Order ID: IVY-20251120-XXXX
   [Payment] ✅ Order saved to sessionStorage
   ```

3. **VERIFY sessionStorage Created:**
   - Key: `completedOrder`
   - Value:
     ```json
     {
       "orderId": "IVY-20251120-XXXX",
       "orderDate": "2025-11-20T10:30:00Z",
       "items": [...2 products...],
       "customer": {...form data...},
       "totals": {
         "subtotal": 237,
         "shipping": 15,
         "tax": 0,
         "total": 252
       },
       "paymentMethod": "credit-card"
     }
     ```

4. **VERIFY Redirect:**
   - URL: `http://localhost:8001/thankyou.html` ✅

### **Step 2: Verify Thank You Page**
1. **VERIFY Console Logs:**
   ```
   [ThankYou] Loading order from sessionStorage...
   [ThankYou] ✅ Order loaded: IVY-20251120-XXXX
   ```

2. **VERIFY Order Confirmation Display:**
   - ✅ Success icon/message ✅
   - Order Number: `IVY-20251120-XXXX` ✅
   - Order Date: Today's date ✅
   - Customer info matches form ✅
   - 2 products listed ✅
   - Totals match payment page ✅

3. **VERIFY Storage State:**
   - localStorage `ivySpaCart`: Still has 2 items ⚠️ (Not cleared yet)
   - sessionStorage `checkoutCart`: Exists ✅
   - sessionStorage `completedOrder`: Exists ✅

---

## 🧪 Test Flow #5: Continue Shopping (Clear Cart)

### **Step 1: Click Continue Shopping**
1. On thankyou.html, click "Continue Shopping" or "Tiếp Tục Mua Sắm" button
2. **VERIFY Console Logs:**
   ```
   [ThankYou] Clearing cart and order data...
   [ThankYou] ✅ Storage cleared
   ```

3. **VERIFY Storage Cleared:**
   - localStorage `ivySpaCart`: **DELETED** ✅
   - localStorage `ivySpaPaymentForm`: **DELETED** ✅
   - sessionStorage `checkoutCart`: **DELETED** ✅
   - sessionStorage `completedOrder`: **DELETED** ✅

4. **VERIFY Redirect:**
   - URL: `http://localhost:8001/products.html` or `index.html` ✅

5. **VERIFY Cart Empty:**
   - Cart badge shows "0" ✅
   - Open cart sidebar → Empty state ✅

---

## 🧪 Test Flow #6: Edge Cases

### **Test 6.1: Empty Cart → Payment Page (Direct URL)**
1. Clear all storage
2. Navigate directly to: `http://localhost:8001/payment.html`
3. **VERIFY:**
   - Console logs: `[Payment] ⚠️ No cart data found in sessionStorage`
   - Order summary shows: "Giỏ hàng trống" or $0.00 ✅
   - OR redirects to cart.html ✅

### **Test 6.2: Remove All Items from Cart**
1. Add 2 products
2. Open cart sidebar
3. Click remove (trash icon) on both products
4. **VERIFY:**
   - Console logs: `[CartSidebar] Cart is now empty`
   - localStorage `ivySpaCart` = `[]` ✅
   - Cart sidebar shows empty state ✅
   - Badge shows "0" ✅

### **Test 6.3: Page Refresh During Checkout**
1. Add products → Go to payment.html
2. Fill form halfway
3. Refresh page (F5)
4. **VERIFY:**
   - sessionStorage `checkoutCart` persists ✅
   - localStorage `ivySpaPaymentForm` restores form ✅
   - Order summary still shows products ✅

### **Test 6.4: Multiple Browser Tabs**
1. Tab 1: Add product to cart
2. Tab 2: Open products.html
3. **VERIFY:**
   - Tab 2 cart badge shows "1" (after reload) ✅
   - Both tabs share localStorage ✅

---

## 📊 Testing Checklist Summary

### **localStorage Flow ✅**
- [ ] Add to cart → `ivySpaCart` created
- [ ] Update quantity → `ivySpaCart` updated
- [ ] Remove item → `ivySpaCart` updated
- [ ] Payment form → `ivySpaPaymentForm` auto-saves
- [ ] Form refresh → Data restored from `ivySpaPaymentForm`
- [ ] Order complete → All localStorage cleared

### **sessionStorage Flow ✅**
- [ ] Checkout click → `checkoutCart` created
- [ ] Payment page → Reads from `checkoutCart`
- [ ] Order placed → `completedOrder` created
- [ ] Thank you page → Reads from `completedOrder`
- [ ] Continue shopping → All sessionStorage cleared

### **Console Logs ✅**
- [ ] Cart sidebar initialization logs appear
- [ ] Add to cart logs appear
- [ ] Checkout logs appear
- [ ] Payment form auto-save logs appear
- [ ] Order placement logs appear
- [ ] Storage clearing logs appear

### **UI Verification ✅**
- [ ] Cart sidebar opens/closes
- [ ] Cart badge updates correctly
- [ ] Cart page displays items
- [ ] Payment page shows order summary
- [ ] Thank you page shows order details
- [ ] Empty cart shows empty state

---

## 🐛 Common Issues & Debugging

### **Issue #1: Cart sidebar empty after adding product**
**Debug:**
```javascript
// Check localStorage
console.log(localStorage.getItem('ivySpaCart'));
// Should show: [{"id":"product-001",...}]

// Check if cart-sidebar.js loaded
console.log(typeof window.openCartSidebar);
// Should show: "function"
```

### **Issue #2: Payment page shows empty order**
**Debug:**
```javascript
// Check sessionStorage
console.log(sessionStorage.getItem('checkoutCart'));
// Should show: [{"id":"product-001",...}]

// Verify checkout button clicked
// Should see console log: "[Cart] ✅ Cart saved to sessionStorage for checkout"
```

### **Issue #3: Form doesn't auto-save**
**Debug:**
```javascript
// Check localStorage after typing
console.log(localStorage.getItem('ivySpaPaymentForm'));
// Should show: {"fullName":"...","email":"...",...}

// Check if payment.js loaded
console.log('[Payment] Script loaded');
// Should appear in console
```

### **Issue #4: Cart not clearing after order**
**Debug:**
```javascript
// Check if thankyou.js clear function called
// Should see: "[ThankYou] Clearing cart and order data..."

// Manually clear if needed:
localStorage.removeItem('ivySpaCart');
localStorage.removeItem('ivySpaPaymentForm');
sessionStorage.removeItem('checkoutCart');
sessionStorage.removeItem('completedOrder');
```

---

## ✅ Expected Test Result

**PASS Criteria:**
- ✅ All 6 test flows complete without errors
- ✅ localStorage persists cart across page refreshes
- ✅ sessionStorage transfers data between checkout pages
- ✅ Storage clears after order completion
- ✅ All console logs appear as expected
- ✅ No JavaScript errors in console

**Test Duration:** ~15 minutes for full flow

---

**Status:** Ready for testing with Website-TypeScript source!

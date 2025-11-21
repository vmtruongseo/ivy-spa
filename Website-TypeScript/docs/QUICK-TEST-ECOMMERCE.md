# E-Commerce Quick Test - 5 Minute Smoke Test

**Purpose:** Quick validation that e-commerce flow works end-to-end  
**Time:** ~5 minutes  
**Browser:** Any modern browser

---

## 🚀 Quick Test Steps

### 1. Products → Cart (1 min)
```
✓ Open: http://localhost:8001/products.html
✓ Click "Thêm Vào Giỏ" on any product
✓ Cart sidebar opens → Product appears
✓ Close sidebar
```

### 2. Category Filtering (30 sec)
```
✓ Open: http://localhost:8001/products-category.html?category=skincare
✓ Category hero shows "Chăm Sóc Da"
✓ Products load in grid
✓ Add 1 product to cart
```

### 3. Cart Page (1 min)
```
✓ Click cart icon in header → Open cart.html
✓ 2 products show from steps 1-2
✓ Click + on item 1 → Quantity increases
✓ Click "Thanh Toán" → Redirects to payment.html
```

### 4. Payment Form (1.5 min)
```
✓ Order summary shows 2 products
✓ Fill required fields:
  - Name: Test User
  - Email: test@test.com
  - Phone: 0901234567
  - Address: 123 Test St
  - City: HCM
  - Postal: 70000
✓ Click "Place Order" → Redirects to thankyou.html
```

### 5. Order Confirmation (1 min)
```
✓ Success message appears
✓ Order number shows (IVY-20251120-XXXX)
✓ Order items list shows 2 products
✓ Totals match cart totals
✓ Click "Continue Shopping"
✓ Cart is empty ✅
```

---

## ✅ Pass Criteria

- [ ] All 5 steps complete without errors
- [ ] Header/footer visible on all pages
- [ ] No console errors (F12 → Console)
- [ ] Cart persists during shopping
- [ ] Cart clears after order
- [ ] Payment form auto-saves
- [ ] Order data displays correctly

---

## 🐛 Common Issues

**If cart sidebar doesn't open:**
- Check console for `window.openCartSidebar` errors
- Verify `cart-sidebar.js` loaded

**If header/footer missing:**
- Check console for `reinitGlobalHeader` errors
- Wait 2-3 seconds for component loading

**If payment form doesn't save:**
- Check localStorage for `ivySpaPaymentForm`
- Reload page to verify restore

**If order doesn't show on thankyou page:**
- Check sessionStorage for `completedOrder`
- Verify redirect from payment.html worked

---

**Test Result:** ☐ PASS / ☐ FAIL  
**Tester:** _______________  
**Date:** _______________  
**Notes:** _______________

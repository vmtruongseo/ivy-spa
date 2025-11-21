# E-Commerce System - Manual Testing Guide

**Date:** November 20, 2025  
**Version:** 1.0  
**Tester:** _______________  
**Browser:** Chrome / Firefox / Safari / Edge (Circle one)

---

## 🎯 Testing Objectives

1. Verify complete user journey from products → checkout → order confirmation
2. Test data persistence across pages (localStorage, sessionStorage)
3. Validate all user interactions (add to cart, quantity controls, form validation)
4. Ensure i18n (Vietnamese/English) works correctly
5. Identify edge cases and bugs

---

## 🧪 Test Scenarios

### **Scenario 1: Browse Products & Add to Cart**

**URL:** `http://localhost:8001/products.html`

| Step | Action | Expected Result | Pass/Fail | Notes |
|------|--------|-----------------|-----------|-------|
| 1.1 | Open products.html | Page loads, header/footer visible | ☐ |  |
| 1.2 | Click category filter (Skincare) | Products filter by category | ☐ |  |
| 1.3 | Use search bar: "serum" | Search results update live | ☐ |  |
| 1.4 | Sort: Price Low → High | Products reorder correctly | ☐ |  |
| 1.5 | Click "Add to Cart" on 1st product | Cart sidebar opens, item appears | ☐ |  |
| 1.6 | Check cart icon badge | Badge shows "1" | ☐ |  |
| 1.7 | Add 2 more different products | Cart sidebar shows 3 items | ☐ |  |
| 1.8 | Close cart sidebar | Sidebar closes smoothly | ☐ |  |

**Test Data:**
- Product 1: _____________________
- Product 2: _____________________
- Product 3: _____________________

---

### **Scenario 2: Product Detail Page**

**URL:** `http://localhost:8001/product-detail.html?id=[product-id]`

| Step | Action | Expected Result | Pass/Fail | Notes |
|------|--------|-----------------|-----------|-------|
| 2.1 | Click product card from products page | Detail page loads with correct product | ☐ |  |
| 2.2 | Check product images | Images load, slider works | ☐ |  |
| 2.3 | Read description tabs | Tabs switch correctly | ☐ |  |
| 2.4 | Increase quantity to 3 | Quantity input updates | ☐ |  |
| 2.5 | Click "Add to Cart" | Cart sidebar opens, quantity = 3 | ☐ |  |
| 2.6 | Check total price | Price = Unit Price × 3 | ☐ |  |

---

### **Scenario 3: Products Category Page**

**URL:** `http://localhost:8001/products-category.html?category=skincare`

| Step | Action | Expected Result | Pass/Fail | Notes |
|------|--------|-----------------|-----------|-------|
| 3.1 | Open category page (Skincare) | Category hero shows "Chăm Sóc Da" | ☐ |  |
| 3.2 | Check products count | Count matches number of products shown | ☐ |  |
| 3.3 | Search: "vitamin" | Only matching products show | ☐ |  |
| 3.4 | Sort: Rating highest | Products reorder by rating | ☐ |  |
| 3.5 | Switch view: List | Products display in list format | ☐ |  |
| 3.6 | Switch view: Card | Products display in card format | ☐ |  |
| 3.7 | Add product to cart | Cart sidebar opens correctly | ☐ |  |
| 3.8 | Click "Related Categories" | Other categories show | ☐ |  |

---

### **Scenario 4: Shopping Cart Page**

**URL:** `http://localhost:8001/cart.html`

| Step | Action | Expected Result | Pass/Fail | Notes |
|------|--------|-----------------|-----------|-------|
| 4.1 | Open cart page | All 3 products from Scenario 1 show | ☐ |  |
| 4.2 | Check product details | Images, names, prices correct | ☐ |  |
| 4.3 | Increase quantity (+) on item 1 | Quantity updates, subtotal recalculates | ☐ |  |
| 4.4 | Decrease quantity (-) on item 2 | Quantity updates, subtotal recalculates | ☐ |  |
| 4.5 | Remove item 3 | Item disappears, total updates | ☐ |  |
| 4.6 | Check totals section | Subtotal + Shipping + Tax = Total | ☐ |  |
| 4.7 | Click "Continue Shopping" | Redirects to products.html | ☐ |  |
| 4.8 | Return to cart page | Cart persists (localStorage) | ☐ |  |
| 4.9 | Click "Proceed to Checkout" | Redirects to payment.html | ☐ |  |

**Expected Totals:**
- Subtotal: ___________ VNĐ
- Shipping: ___________ VNĐ
- Tax: ___________ VNĐ
- **Total: ___________ VNĐ**

---

### **Scenario 5: Payment/Checkout Page**

**URL:** `http://localhost:8001/payment.html`

| Step | Action | Expected Result | Pass/Fail | Notes |
|------|--------|-----------------|-----------|-------|
| 5.1 | Page loads | Order summary shows items from cart | ☐ |  |
| 5.2 | Check progress indicator | Cart ✓ → Payment (active) → Complete | ☐ |  |
| 5.3 | Fill customer info: Name | Auto-save works (check localStorage) | ☐ |  |
| 5.4 | Fill email (invalid format) | Validation error shows | ☐ |  |
| 5.5 | Fill email (valid) | Error clears | ☐ |  |
| 5.6 | Fill phone number | Auto-save works | ☐ |  |
| 5.7 | Fill shipping address | All fields auto-save | ☐ |  |
| 5.8 | Select payment method: Card | Radio button selects correctly | ☐ |  |
| 5.9 | **Reload page (Ctrl+R)** | Form data restored from auto-save ✅ | ☐ |  |
| 5.10 | Click "Place Order" (empty fields) | Validation errors show | ☐ |  |
| 5.11 | Fill all required fields | No errors | ☐ |  |
| 5.12 | Click "Place Order" | Redirects to thankyou.html | ☐ |  |

**Test Data (Fill):**
- Name: Test Customer
- Email: test@ivyspa.com
- Phone: 0901234567
- Address: 123 Test Street
- City: Ho Chi Minh City
- Province: Ho Chi Minh
- Postal: 70000
- Country: Vietnam
- Payment: Credit Card

---

### **Scenario 6: Order Confirmation Page**

**URL:** `http://localhost:8001/thankyou.html`

| Step | Action | Expected Result | Pass/Fail | Notes |
|------|--------|-----------------|-----------|-------|
| 6.1 | Page loads | Success icon + "Thank You" message | ☐ |  |
| 6.2 | Check order number | Order ID displays (e.g., IVY-20251120-XXXX) | ☐ |  |
| 6.3 | Check customer info | Name, email, phone match payment form | ☐ |  |
| 6.4 | Check shipping address | Full address matches payment form | ☐ |  |
| 6.5 | Check order items | All products from cart show | ☐ |  |
| 6.6 | Check order totals | Subtotal, shipping, tax, total match cart | ☐ |  |
| 6.7 | Click "Continue Shopping" | Redirects to products.html | ☐ |  |
| 6.8 | Check cart | Cart is empty (localStorage cleared) ✅ | ☐ |  |
| 6.9 | Return to payment.html | Form is empty (auto-save cleared) ✅ | ☐ |  |

**Order ID:** _______________

---

### **Scenario 7: Multi-Language Testing**

| Step | Action | Expected Result | Pass/Fail | Notes |
|------|--------|-----------------|-----------|-------|
| 7.1 | Switch to English (EN) | All UI text translates | ☐ |  |
| 7.2 | Products page | Product names show English version | ☐ |  |
| 7.3 | Add to cart | Cart sidebar shows English labels | ☐ |  |
| 7.4 | Cart page | "Shopping Cart" header in English | ☐ |  |
| 7.5 | Payment page | Form labels in English | ☐ |  |
| 7.6 | Thank you page | Success message in English | ☐ |  |
| 7.7 | Switch back to Vietnamese (VI) | All text returns to Vietnamese | ☐ |  |

---

### **Scenario 8: Edge Cases & Error Handling**

| Step | Action | Expected Result | Pass/Fail | Notes |
|------|--------|-----------------|-----------|-------|
| 8.1 | Empty cart → Go to cart.html | "Cart is empty" message + "Shop Now" button | ☐ |  |
| 8.2 | Empty cart → Try checkout | Button disabled or shows warning | ☐ |  |
| 8.3 | Cart page → Set quantity to 0 | Item removed from cart | ☐ |  |
| 8.4 | Cart page → Set quantity to 100 | Quantity updates (no stock validation yet) | ☐ |  |
| 8.5 | Payment → Enter invalid postal code | Validation error shows | ☐ |  |
| 8.6 | Payment → Submit with missing fields | All errors highlight red | ☐ |  |
| 8.7 | Browser back button from thankyou | Returns to payment, cart still clear | ☐ |  |
| 8.8 | Direct URL: thankyou.html (no order) | Shows "No order data" or redirects | ☐ |  |

---

### **Scenario 9: Component Loading Verification**

**Check Console Logs (F12 → Console Tab)**

| Page | Expected Console Logs | Pass/Fail | Notes |
|------|----------------------|-----------|-------|
| products.html | `[Products] Component scripts executed`<br>`[Products] Global functions ready after Xms`<br>`[Products] ✅ reinitGlobalHeader() called` | ☐ |  |
| products-category.html | `[ProductsCategory] Loading category: skincare`<br>`[ProductsCategory] Loaded X products in category`<br>`[ProductsCategory] ✅ initCartSidebar() called` | ☐ |  |
| cart.html | `[Cart] Global functions ready after Xms`<br>`[Cart] ✅ reinitGlobalHeader() called`<br>`[Cart] Loaded X items from cart` | ☐ |  |
| payment.html | `[Payment] Global functions ready after Xms`<br>`[Payment] ✅ reinitGlobalHeader() called`<br>`[Payment] Loaded X items from checkout` | ☐ |  |
| thankyou.html | `[ThankYou] Global functions ready after Xms`<br>`[ThankYou] ✅ reinitGlobalHeader() called`<br>`[ThankYou] Order ID: IVY-XXXXXXXX` | ☐ |  |

**❌ Check for errors:**
- No 404 errors (missing files)
- No JavaScript errors (undefined functions)
- No module loading errors
- No CORS errors

---

## 📊 Test Summary

### Overall Pass/Fail Rate

- **Total Tests:** ___ / 100+
- **Passed:** ___
- **Failed:** ___
- **Pass Rate:** ____%

### Critical Issues Found

| Issue # | Severity | Page | Description | Status |
|---------|----------|------|-------------|--------|
| 1 |  |  |  |  |
| 2 |  |  |  |  |
| 3 |  |  |  |  |

**Severity Levels:**
- 🔴 **Critical** - Blocking, prevents core functionality
- 🟠 **High** - Major issue, workaround available
- 🟡 **Medium** - Minor issue, cosmetic or UX problem
- 🟢 **Low** - Trivial, nice-to-have fix

---

## ✅ Sign-Off

**Tester Name:** _______________  
**Date Tested:** _______________  
**Browser Version:** _______________  
**Screen Resolution:** _______________

**Recommendations:**
- [ ] Ready for production deployment
- [ ] Minor fixes needed (list above)
- [ ] Major issues require rework

**Additional Comments:**

---

---

## 🔧 Technical Validation (For Developers)

### localStorage Keys to Check (F12 → Application → Local Storage)

| Key | Expected Value | Page | Status |
|-----|---------------|------|--------|
| `ivySpaCart` | Array of cart items | products.html | ☐ |
| `ivy_language` | `"vi"` or `"en"` | All pages | ☐ |
| `ivySpaPaymentForm` | Form data object (10 fields) | payment.html | ☐ |

### sessionStorage Keys to Check

| Key | Expected Value | Page | Status |
|-----|---------------|------|--------|
| `checkoutCart` | Array from cart page | payment.html | ☐ |
| `completedOrder` | Order object | thankyou.html | ☐ |

### Data Cleanup Verification

**After Order Placed (thankyou.html loaded):**

✅ **Should be CLEARED:**
- `localStorage.ivySpaCart` → `null`
- `localStorage.ivySpaPaymentForm` → `null`
- `sessionStorage.checkoutCart` → `null`

✅ **Should EXIST:**
- `sessionStorage.completedOrder` → Order data object

---

**End of Test Guide**

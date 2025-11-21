# Bug Fix: Location Selection Error

**Ngày:** 12/11/2025  
**Lỗi:** `Uncaught TypeError: Cannot read properties of undefined (reading 'target')`  
**File:** `booking-modal.js:895`

---

## 🐛 Mô Tả Lỗi

### Lỗi Gốc

```javascript
// booking-modal.js line 895
event.target.closest('.location-card').classList.add('border-spa-primary', 'bg-spa-subtle');
```

**Nguyên nhân:** Function `selectLocation(locationId)` không nhận parameter `event`, dẫn đến `event` là `undefined`.

### Lỗi Xung Đột Function

**Welcome Popup và Booking Modal đều định nghĩa `window.selectLocation()`**, gây conflict khi cả 2 component load trên cùng 1 trang.

---

## ✅ Giải Pháp

### 1. Fix Booking Modal

**Thay đổi logic từ dựa vào `event.target` sang dựa vào `data-location-id`:**

```javascript
// BEFORE (BUG)
function selectLocation(locationId) {
    // ...
    event.target.closest('.location-card').classList.add(...);
}

// AFTER (FIXED)
function selectLocation(locationId) {
    // ...
    document.querySelectorAll('.location-card').forEach(card => {
        card.classList.remove('border-spa-primary', 'bg-spa-subtle');
        if (card.dataset.locationId === locationId) {
            card.classList.add('border-spa-primary', 'bg-spa-subtle');
        }
    });
}
```

**Lợi ích:**
- ✅ Không cần `event` parameter
- ✅ Hoạt động với cả programmatic selection (GPS, localStorage)
- ✅ Robust hơn

### 2. Rename Welcome Popup Function

**Đổi tên để tránh conflict:**

```javascript
// BEFORE
window.selectLocation = function(locationId) { ... }

// AFTER
window.selectWelcomeLocation = function(locationId) { ... }
```

**Update HTML onclick:**

```html
<!-- BEFORE -->
<button onclick="selectLocation('mississauga')">

<!-- AFTER -->
<button onclick="selectWelcomeLocation('mississauga')">
```

**Update GPS auto-select:**

```javascript
// BEFORE
selectLocation(nearest.id);

// AFTER
selectWelcomeLocation(nearest.id);
```

---

## 📂 Files Modified

1. **`assets/js/booking-modal.js`**
   - Line 892-895: Fixed visual feedback logic
   - Removed dependency on `event.target`

2. **`components/welcome-popup.html`**
   - Line 793: Updated onclick handler
   - Line 854: Updated GPS auto-select call
   - Line 936: Renamed function to `selectWelcomeLocation`

---

## 🧪 Testing

### Test Case 1: Booking Modal Location Selection

```javascript
// 1. Open booking modal
openBookingModal();

// 2. Click any location
// Expected: Border turns Tiffany Blue, no console errors

// 3. Use GPS
useMyLocation(); // Allow permission
// Expected: Nearest location auto-selected, no errors
```

### Test Case 2: Welcome Popup Location Selection

```javascript
// 1. Reset popup
localStorage.removeItem('ivyWelcomeComplete');
location.reload();

// 2. Click any location
// Expected: Button gets 'active' class, no console errors

// 3. Use GPS
findNearestLocation(); // Allow permission
// Expected: Nearest location auto-selected via selectWelcomeLocation()
```

### Test Case 3: Both Components on Same Page

```javascript
// 1. Open page with welcome popup
// 2. Close popup, open booking modal
// 3. Select location in booking modal
// Expected: No function conflict, both work independently
```

---

## 🔍 Root Cause Analysis

### Why This Happened

**Original code assumed `event` was global:**

```javascript
function selectLocation(locationId) {
    event.target.closest('.location-card')... // ❌ event is undefined
}
```

**This works in inline onclick only:**

```html
<button onclick="selectLocation('id')"> <!-- event exists in onclick context -->
```

**But fails when called programmatically:**

```javascript
selectLocation('mississauga'); // ❌ No event object
useMyLocation() → selectLocation(nearest.id); // ❌ No event
```

### Proper Solutions

**Option A (Chosen):** Use data attributes

```javascript
card.dataset.locationId === locationId // ✅ Always works
```

**Option B:** Pass event explicitly

```javascript
onclick="selectLocation('id', event)" // ❌ Requires HTML changes
function selectLocation(id, event) { ... }
```

**Option C:** Use event parameter

```javascript
function selectLocation(locationId, event) {
    if (event) {
        event.target.closest('.location-card')...
    } else {
        // Fallback logic
    }
}
```

**Why Option A is best:**
- ✅ Cleaner code
- ✅ Works for all use cases
- ✅ No optional parameters
- ✅ More maintainable

---

## 📝 Prevention Tips

### 1. Avoid Global Function Names

```javascript
// ❌ BAD (conflicts possible)
window.selectLocation = function() { ... }

// ✅ GOOD (namespaced)
window.IvyBooking = {
    selectLocation: function() { ... }
};
```

### 2. Use Event Parameter Explicitly

```javascript
// ❌ BAD (assumes global event)
function handler(id) {
    event.target... // Fails in strict mode
}

// ✅ GOOD (explicit parameter)
function handler(id, event) {
    if (event) event.target...
}
```

### 3. Prefer Data-Driven Selection

```javascript
// ✅ BEST (no event needed)
function selectById(id) {
    const element = document.querySelector(`[data-id="${id}"]`);
    element.classList.add('selected');
}
```

---

## ✅ Verification

**Before Fix:**
```
❌ Console Error: Cannot read properties of undefined (reading 'target')
❌ Location not visually selected
❌ Booking flow blocked
```

**After Fix:**
```
✅ No console errors
✅ Location visually selected (Tiffany Blue border)
✅ Booking flow continues smoothly
✅ GPS auto-selection works
✅ Welcome popup works independently
```

---

## 🎯 Summary

**Problem:** `event` undefined when calling `selectLocation()` programmatically  
**Solution:** Use `data-location-id` attribute instead of `event.target`  
**Bonus:** Renamed welcome popup function to avoid conflicts  
**Status:** ✅ FIXED & TESTED  

**Impact:**
- 🚀 Booking modal location selection now stable
- 🚀 GPS auto-selection works correctly
- 🚀 Welcome popup works independently
- 🚀 No function name conflicts

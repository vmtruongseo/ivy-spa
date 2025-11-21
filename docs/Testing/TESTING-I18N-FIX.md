# 🧪 Testing Guide - i18n Button Fix

## Mở trang để test

```
http://localhost:8001/home.html
```

---

## ✅ Test Case 1: Fresh Page Load (CRITICAL)

### Steps:
1. Mở trang `home.html` lần đầu (hoặc hard refresh: `Ctrl + Shift + R`)
2. **KHÔNG CLICK** vào language switcher
3. Scroll xuống section **Best Seller Services**
4. Kiểm tra 2 buttons trong mỗi service card:
   - Button 1: Phải hiển thị **"Chi Tiết"** (NOT "bestSeller.viewDetails")
   - Button 2: Phải hiển thị **"Đặt Lịch"** (NOT "bestSeller.bookNow")

### Expected Result:
✅ Buttons hiển thị Vietnamese text ngay lập tức, KHÔNG cần click language switcher

### Before Fix (BUG):
```
[ bestSeller.viewDetails ]  [ bestSeller.bookNow ]
     ❌ Key hiển thị               ❌ Key hiển thị
```

### After Fix (CORRECT):
```
[ Chi Tiết ]  [ Đặt Lịch ]
   ✅ Text         ✅ Text
```

---

## ✅ Test Case 2: Service Matrix Buttons

### Steps:
1. Vẫn ở trang `home.html` (sau fresh load)
2. Scroll xuống section **Service Matrix** / **Dịch Vụ**
3. Mỗi category card có button ở dưới cùng:
   - Nếu còn services: Phải hiển thị **"Xem 5 Dịch Vụ Khác"** (hoặc số khác)
   - Nếu hết: Phải hiển thị **"Xem Tất Cả"**

### Expected Result:
✅ Buttons hiển thị Vietnamese text với số đúng

### Before Fix (BUG):
```
[ serviceMatrix.viewOther ]
        ❌ Key + không có số
```

### After Fix (CORRECT):
```
[ Xem 5 Dịch Vụ Khác ]
   ✅ Text + số dynamic
```

---

## ✅ Test Case 3: Language Switch Still Works

### Steps:
1. Sau khi đã test Case 1 & 2 thành công
2. Click vào **language switcher** (góc phải trên: VI → EN)
3. Kiểm tra lại:
   - Best Seller buttons: **"View Details"**, **"Book Now"**
   - Service Matrix buttons: **"View 5 More Services"**, **"View All"**

### Expected Result:
✅ Buttons chuyển sang English text

4. Click lại (EN → VI)
5. Kiểm tra:
   - Best Seller buttons: **"Chi Tiết"**, **"Đặt Lịch"**
   - Service Matrix buttons: **"Xem 5 Dịch Vụ Khác"**, **"Xem Tất Cả"**

### Expected Result:
✅ Buttons quay lại Vietnamese text

---

## 📊 DevTools Console Check

### Mở DevTools (F12) → Console Tab

### Expected Log Sequence (SUCCESS):
```
[Service Matrix] Initializing with language: vi
[Best Seller Carousel] Initializing...
[Service Matrix] Waiting for i18n to be ready...
[Best Seller Carousel] Waiting for i18n to be ready...
[i18n] i18n initialized successfully
[i18n] Dispatched i18nReady event
[Service Matrix] i18n is now ready, rendering with translations...
[Best Seller Carousel] i18n is now ready, rendering with translations...
[Service Matrix] ✅ Initialized successfully with language: vi
[Best Seller Carousel] ✅ Initialized successfully
```

### Error Indicators (if any):
❌ `[Service Matrix] i18n ready detected via timeout` → Event missed (fallback worked)
❌ `Translation not found: bestSeller.viewDetails` → i18n failed completely
❌ No "i18n is now ready" logs → Event not dispatched

---

## 🐛 Troubleshooting

### Issue: Buttons still show keys (bestSeller.viewDetails)

**Check 1**: DevTools Console có log "Dispatched i18nReady event" không?
- ❌ Không có → `i18n.js` không load hoặc lỗi init
- ✅ Có → Check tiếp

**Check 2**: Có log "i18n is now ready, rendering with translations..." không?
- ❌ Không có → Event listener không fire, check timeout có chạy không
- ✅ Có → Check `common.json` có keys không

**Check 3**: Network tab (F12 → Network)
- Kiểm tra `/assets/data/translations/common.json` có load thành công không
- Status phải là `200 OK`
- Preview tab phải có:
  ```json
  {
    "vi": {
      "bestSeller": {
        "viewDetails": "Chi Tiết",
        "bookNow": "Đặt Lịch"
      }
    }
  }
  ```

### Issue: Buttons blank (empty text)

**Cause**: Fallback translations bị xóa
**Fix**: Check `best-seller-carousel.js` và `service-matrix.js` có fallback object không

### Issue: Console shows "i18n ready detected via timeout"

**Status**: ⚠️ Warning (not critical)
**Meaning**: Event listener missed, but timeout fallback caught it
**Action**: Nếu xảy ra thường xuyên → increase timeout từ 500ms → 1000ms

---

## 🎯 Success Criteria

✅ Test 1: Fresh load → Buttons show Vietnamese immediately
✅ Test 2: Service Matrix → Buttons show Vietnamese with dynamic numbers
✅ Test 3: Language switch VI ↔ EN → Buttons update correctly
✅ Console: "i18n is now ready" logs appear
✅ Console: No red errors

---

## 📸 Visual Reference

### Best Seller Buttons Location:
```
┌─────────────────────────────────────────┐
│  [Service Card]                         │
│  ┌────────────────────────────────┐     │
│  │  Image                         │     │
│  │                                │     │
│  │  Title: Hydrafacial            │     │
│  │  Price: $200                   │     │
│  │                                │     │
│  │  [ Chi Tiết ]  [ Đặt Lịch ]   │ ← CHECK THESE
│  └────────────────────────────────┘     │
└─────────────────────────────────────────┘
```

### Service Matrix Button Location:
```
┌─────────────────────────────────────────┐
│  Professional Facials                   │
│  ┌────────────────────────────────┐     │
│  │ • Hydrafacial       $200       │     │
│  │ • Chemical Peel     $150       │     │
│  │ • Microdermabrasion $180       │     │
│  │ • Deep Cleanse      $120       │     │
│  └────────────────────────────────┘     │
│                                         │
│  [ Xem 5 Dịch Vụ Khác ]                │ ← CHECK THIS
└─────────────────────────────────────────┘
```

---

**Test bằng cách**: Mở trang mới hoàn toàn (Incognito/Private mode) để đảm bảo không có cache

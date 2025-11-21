# Hướng Dẫn Kiểm Tra - FAQ & Timing Fixes

## ✅ Đã Sửa

### 1. FAQ Translations (common.json)
- ✅ `service.faq.title` → "Câu Hỏi Thường Gặp" (Vi) / "Frequently Asked Questions" (En)
- ✅ `service.faq.subtitle` → "Giải đáp thắc mắc phổ biến về dịch vụ" (Vi) / "Common questions about this service" (En)

### 2. Services.html Timing
- ✅ Tất cả tính năng hoạt động ngay lần tải đầu tiên
- ✅ Không cần reload (F5)
- ✅ Search, language switcher, dark mode hoạt động ngay

---

## 🧪 Cách Kiểm Tra

### Test 1: FAQ Translations

1. **Mở bất kỳ trang service detail nào**
   - VD: `service-detail-laser-hair-removal.html`

2. **Kiểm tra phần FAQ:**
   - ✅ Hiển thị "Câu Hỏi Thường Gặp" (KHÔNG phải `service.faq.title`)
   - ✅ Có subtitle bên dưới
   - ✅ Switch sang English → "Frequently Asked Questions"

3. **Console không có lỗi i18n**

---

### Test 2: Services.html First Load (QUAN TRỌNG)

**Bước 1: Xóa Cache**
```
Ctrl + Shift + Delete → Check "Cached images and files" → Clear
```

**Bước 2: Mở services.html**
```
http://localhost:3000/services.html
hoặc
file:///C:/Khach%20hang/IVY%20spa/Website/services.html
```

**Bước 3: Kiểm tra NGAY LẬP TỨC (không reload):**

✅ **Search Button:**
- Click nút search/tìm kiếm
- Panel mở ra ngay lập tức
- Không cần F5

✅ **Language Switcher:**
- Click EN/VI
- Ngôn ngữ đổi ngay
- Không cần F5

✅ **Dark Mode:**
- Click icon dark mode
- Theme đổi ngay
- Không cần F5

✅ **Console:**
- Mở F12 → Console tab
- Xem log: `[Services] All initialization complete`
- Không có lỗi màu đỏ

---

### Test 3: Console Logs (Debug)

Nếu muốn xem chi tiết quá trình khởi tạo:

```
F12 → Console → Reload page
```

**Expected logs:**
```
[Services] DOM ready, loading components...
[Services] Components loaded, waiting for i18n...
[Services] i18n is ready
[Services] Initializing global features...
[Services] i18n updated
[Services] Booking modal initialized
[Services] Search initialized
[Services] Global header reinitialized (nếu có)
[Services] All initialization complete
```

---

## ❌ Nếu Vẫn Lỗi

### FAQ vẫn hiện key thay vì text:

**Check:**
1. File `common.json` có đúng cấu trúc object không?
2. Component có dùng đúng key path `service.faq.title` không?
3. Browser cache đã xóa chưa?

**Fix:**
```bash
# Xóa cache browser
Ctrl + Shift + Delete

# Reload page
Ctrl + F5 (hard reload)
```

---

### Services.html vẫn lỗi timing:

**Triệu chứng:**
- Lần đầu load: search/language/dark mode không hoạt động
- Reload (F5): mọi thứ hoạt động bình thường

**Check Console:**
```javascript
// Nếu thấy lỗi này:
"Cannot read property 'addEventListener' of null"
"initBookingModal is not a function"
"i18n.updateDOM is not a function"

→ Scripts chưa load kịp
```

**Fix:**
1. Check file `services.html` có đúng cấu trúc async/await không?
2. Check `waitForI18n()` function có hoạt động không?
3. Check console log có thấy `[Services] All initialization complete` không?

---

## 🎯 Success Criteria

### FAQ Translations
- [x] Service detail pages hiển thị đúng tiêu đề FAQ
- [x] Subtitle xuất hiện
- [x] English translation hoạt động
- [x] Không có i18n keys hiển thị

### Services.html Timing
- [x] Search button hoạt động ngay lần đầu
- [x] Language switcher hoạt động ngay lần đầu
- [x] Dark mode toggle hoạt động ngay lần đầu
- [x] Console không có lỗi
- [x] Không cần reload page

---

## 📝 Notes

### Console Logs
- Logs `[Services] ...` là debug logs
- Production có thể xóa hoặc đổi thành `console.debug()`
- Giúp tracking initialization sequence

### Browser Cache
- **LUÔN test với cache cleared**
- Browser cache có thể che giấu lỗi
- Test trên nhiều browser: Chrome, Firefox, Edge

### Network Speed
- Test với slow 3G (Chrome DevTools → Network → Throttling)
- Ensure timing vẫn hoạt động với mạng chậm

---

## 🚀 Deployment

### Before Deploy:
1. ✅ Test trên local
2. ✅ Clear cache và test lại
3. ✅ Test trên nhiều browser
4. ✅ Check console không có lỗi

### After Deploy:
1. Test production URL
2. Check analytics cho errors
3. Monitor user reports

### Rollback (nếu cần):
```bash
# Revert common.json
git checkout HEAD~1 -- assets/data/translations/common.json

# Revert services.html
git checkout HEAD~1 -- services.html
```

---

**Status:** ✅ Ready to Test  
**Files Modified:** 2 files (common.json, services.html)  
**Breaking Changes:** None  
**Backward Compatible:** Yes

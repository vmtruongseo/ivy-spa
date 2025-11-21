# Hướng Dẫn Test - Review Form & Footer

## ✅ Đã Sửa

1. **Review Form Service Search** - Autocomplete không hoạt động → Fixed
2. **Footer Translation** - `footer.branches` hiển thị key → Fixed

---

## 🧪 Test Case 1: Service Search

### Bước test:

1. **Mở trang home.html hoặc reviews.html**
2. **Click button "Viết Đánh Giá"**
   - Modal review form mở ra
3. **Scroll đến phần "Dịch vụ đã sử dụng"**
4. **Click vào ô "Tìm kiếm dịch vụ..."**
   - ✅ Dropdown hiển thị danh sách dịch vụ
   - ✅ Services được nhóm theo category
   - ✅ Hiển thị tên + giá (nếu có)

5. **Gõ "laser"**
   - ✅ Lọc chỉ hiển thị services có từ "laser"
   - ✅ Clear button (X) xuất hiện

6. **Click chọn 1 service**
   - ✅ Service được chọn
   - ✅ Hiển thị tên service + category
   - ✅ Dropdown đóng lại

7. **Console (F12)**
   ```
   [Review Form] DOM already loaded, loading services immediately
   hoặc
   [Review Form] Loading services...
   ```
   - ✅ Không có lỗi màu đỏ

---

## 🧪 Test Case 2: Footer Translation

### Bước test:

1. **Mở bất kỳ trang nào** (home, services, about, etc.)
2. **Scroll xuống Footer**
3. **Tìm section "Hệ Thống Chi Nhánh"**
   - ✅ Hiển thị "Hệ Thống Chi Nhánh" (KHÔNG phải `footer.branches`)

4. **Switch sang English (EN)**
   - ✅ Section title đổi thành "Our Branches"

5. **Switch lại Vietnamese (VI)**
   - ✅ Section title về "Hệ Thống Chi Nhánh"

---

## ❌ Nếu Lỗi

### Service Search vẫn rỗng:

**Check:**
```javascript
// Console (F12) → Network tab
// Tìm request: services.json
// Status phải là 200 OK
```

**Fix:**
1. Clear cache: `Ctrl + Shift + Delete`
2. Hard reload: `Ctrl + F5`
3. Check file tồn tại: `assets/data/services.json`

---

### Footer vẫn hiện key:

**Check:**
```
Footer có text: footer.branches
```

**Fix:**
1. Check file `common.json` đã có key `"branches"`
2. Clear cache: `Ctrl + Shift + Delete`
3. Hard reload: `Ctrl + F5`

---

## 📸 Screenshots Expected

### Service Search Dropdown
```
┌─────────────────────────────────────┐
│ 🔍 Tìm kiếm dịch vụ...          [X]│
├─────────────────────────────────────┤
│ Tất cả dịch vụ (23)               │
├─────────────────────────────────────┤
│ 📁 Chăm Sóc Da Chuyên Sâu (5)    │
│   ✨ Ivy's Signature Facial        │
│   ✨ Deep Cleansing Facial         │
│ 📁 Điều Trị Da Y Khoa (8)        │
│   ✨ Laser Hair Removal            │
│   ✨ Picosecond Laser              │
└─────────────────────────────────────┘
```

### Footer
```
┌─────────────────────────────────┐
│ Hệ Thống Chi Nhánh             │ ← Phải là text, không phải key
├─────────────────────────────────┤
│ 📍 HCM: 123 Nguyễn Văn A       │
│ 📍 HN: 456 Trần B              │
└─────────────────────────────────┘
```

---

## ✅ Success Criteria

- [x] Service search dropdown hiển thị danh sách
- [x] Filter/search hoạt động
- [x] Select service thành công
- [x] Footer hiển thị "Hệ Thống Chi Nhánh"
- [x] Language switch cập nhật footer
- [x] No console errors

---

**Files Modified:** 2  
**Breaking Changes:** None  
**Cache Clear Required:** Yes

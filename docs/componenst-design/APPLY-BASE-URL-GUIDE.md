# 🔧 Apply Base URL Auto-Detection to All Pages

## ✅ ĐÃ HOÀN TẤT

### Files Đã Update:
- ✅ `home.html` - Trang chủ (DONE)
- ✅ `about.html` - Giới thiệu (DONE)  
- ✅ `assets/js/base-url-auto.js` - Script auto-detect (CREATED)

---

## 📋 Cách Apply Cho Các Trang Khác

### Option 1: Copy Template (KHUYÊN DÙNG)

1. **Mở file**: `_html-head-template.html`
2. **Copy toàn bộ nội dung**
3. **Paste vào HTML file** ngay sau tag `</title>`
4. **Xóa** các dòng CSS/JS cũ:
   - `<link rel="stylesheet" href="assets/css/theme.css">` ❌
   - Các `<script>` inline cũ ❌
5. **Save** file

### Option 2: Manual Update Per File

Thêm vào ngay sau `</title>`:

```html
</title>

<!-- Auto Base URL Detection -->
<script src="assets/js/base-url-auto.js"></script>

<!-- Favicon -->
<link rel="icon" type="image/png" href="assets/images/favicon.png">

<!-- Google Fonts -->
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Playfair:wght@600;700&family=Montserrat:wght@400;500;600;700&display=swap" rel="stylesheet">

<!-- Material Icons -->
<link href="https://fonts.googleapis.com/icon?family=Material+Icons" rel="stylesheet">

<!-- FUTURA Font -->
<link rel="stylesheet" href="assets/fonts/FUTURA-VH/futura.css?v=2025-10-30">

<!-- IVY Theme System -->
<link rel="stylesheet" href="assets/css/ivy-theme-variables.css">
<link rel="stylesheet" href="assets/css/ivy-components.css">
```

---

## 🎯 Ưu Tiên Update

### Tier 1 - CỰC QUAN TRỌNG (Update ngay)
- ✅ `home.html` (DONE)
- ✅ `about.html` (DONE)
- ⏳ `services.html`
- ⏳ `contact.html`
- ⏳ `promotions.html`

### Tier 2 - QUAN TRỌNG (Update sau)
- ⏳ `facial-care.html`
- ⏳ `permanent-makeup.html`
- ⏳ `lash-extensions.html`
- ⏳ `skin-treatment.html`
- ⏳ `body-care.html`
- ⏳ `relaxation.html`

### Tier 3 - Service Detail Pages (Update khi rảnh)
- ⏳ `hydrafacial.html`
- ⏳ `laser-pico.html`
- ⏳ `ipl-sac-to.html`
- ⏳ `noi-mi-*.html` (10+ files)
- ⏳ `phun-may-*.html` (6+ files)
- ⏳ `massage-*.html`
- ⏳ Còn ~20+ trang khác

### Tier 4 - Utility Pages (Không cần)
- ❌ `demo.html` (development only)
- ❌ `design-system.html` (development only)
- ❌ `header-comparison.html` (development only)
- ❌ `ui-component-inventory.html` (development only)

---

## 🔍 Checklist Khi Update Mỗi Trang

Sau khi paste template vào file HTML:

- [ ] Script `base-url-auto.js` đã có? ✅
- [ ] Xóa `theme.css` cũ? ✅
- [ ] Có `ivy-theme-variables.css`? ✅
- [ ] Có `ivy-components.css`? ✅
- [ ] Có FUTURA font? ✅
- [ ] Test local: http://localhost:3000/[filename].html ✅
- [ ] Check browser console (không có lỗi) ✅

---

## 🚀 Sau Khi Update Xong

### Test Local
```powershell
# Chạy server
start-dev-server.bat

# Hoặc
npx http-server -p 3000 -c-1 --cors
```

### Mở trang vừa update:
```
http://localhost:3000/services.html
http://localhost:3000/contact.html
etc.
```

### Check Browser Console:
```
💻 Environment: Local Dev Server
✅ Base URL set to: /
📍 Full base URI: http://localhost:3000/
```

### Deploy Production:
- Upload file lên `/demo/ivy-spa/`
- Base URL tự động = `/demo/ivy-spa/` ✅
- Không cần sửa code! ✅

---

## 📝 Tóm Tắt

**1 Script - Tất Cả Pages:**
- File: `assets/js/base-url-auto.js`
- Inject: `<script src="assets/js/base-url-auto.js"></script>`
- Vị trí: Ngay sau `</title>` trong `<head>`

**Auto-Detection:**
- Local dev → `base href="/"`
- Production → `base href="/demo/ivy-spa/"`
- File system → `base href="current-dir"`

**Không cần:**
- ❌ Hardcode base URL
- ❌ Sửa code khi deploy
- ❌ Comment/uncomment gì cả
- ❌ Nhớ environment hiện tại

✅ **Chỉ cần 1 lần inject script → Hoạt động mọi nơi!**

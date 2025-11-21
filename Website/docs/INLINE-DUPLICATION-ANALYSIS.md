# Phân Tích Các Thành Phần Inline Lặp Lại

**Ngày:** 19 tháng 11, 2025  
**Mục đích:** Tìm các thành phần HTML/CSS lặp lại nhiều lần để chuyển thành global components

---

## 🔍 KẾT QUẢ PHÂN TÍCH

### 1. ✅ **Skip to Content** - ĐANG LẶP LẠI NHIỀU

**Số lượng:** 5+ trang có inline CSS giống hệt nhau

**Các trang:**
- services.html
- services-search.html
- home.html
- faq.html
- about.html

**CSS lặp lại (18 dòng/trang):**
```css
.skip-to-content {
    position: absolute;
    top: -40px;
    left: 0;
    background: var(--ivy-primary, #0ABAB5);
    color: var(--ivy-ink, #2B2C28);
    padding: 8px 16px;
    text-decoration: none;
    font-family: 'Montserrat', sans-serif;
    font-weight: 600;
    z-index: 10000;
}

.skip-to-content:focus {
    top: 0;
}
```

**HTML lặp lại:**
```html
<a href="#main-content" class="skip-to-content">Chuyển đến nội dung chính</a>
```

**Đề xuất:** ✅ **NÊN TẠO COMPONENT**
- Tạo: `components/skip-to-content.html`
- Benefit: ~90 dòng CSS removed (18 × 5 pages)
- Accessibility feature - quan trọng cho WCAG compliance

---

### 2. ℹ️ **Breadcrumb** - ĐÃ CÓ COMPONENT

**Số lượng:** 20+ trang sử dụng

**Tình trạng:**
- ✅ Đã có component: `components/breadcrumb.html`
- ✅ Hầu hết trang đang load qua components array
- ✅ Không có inline CSS lặp lại

**Pattern hiện tại:**
```javascript
{ id: 'breadcrumb', path: 'components/breadcrumb.html' }
```

**Đề xuất:** ❌ **KHÔNG CẦN HÀNH ĐỘNG** - Đã được component hóa

---

### 3. ✅ **Go to Top Button** - ĐÃ CÓ COMPONENT

**Số lượng:** 15+ trang sử dụng

**Tình trạng:**
- ✅ Đã có component: `components/go-to-top.html`
- ✅ Tất cả trang đang load qua components array
- ✅ Không có inline HTML/CSS

**Pattern hiện tại:**
```javascript
{ id: 'goToTop', path: 'components/go-to-top.html' }
```

**Đề xuất:** ❌ **KHÔNG CẦN HÀNH ĐỘNG** - Đã được component hóa

---

### 4. ✅ **Loading Screen** - VỪA MỚI COMPONENT HÓA

**Số lượng:** 17 trang

**Tình trạng:**
- ✅ Đã tạo component: `components/loading-screen.html` (hôm nay)
- ✅ Tất cả 17 trang đã migrate
- ✅ Dark mode support đầy đủ

**Đề xuất:** ✅ **HOÀN TẤT** - Không cần hành động thêm

---

## 📊 TỔNG KẾT

### Thành phần cần chuyển đổi:

| Component | Pages Affected | CSS Lines | HTML Lines | Priority | Status |
|-----------|:--------------:|:---------:|:----------:|:--------:|:------:|
| Skip to Content | 5+ | ~90 | ~5 | 🔴 HIGH | ⏳ TODO |
| Breadcrumb | 20+ | 0 | 0 | ✅ DONE | ✅ Component exists |
| Go to Top | 15+ | 0 | 0 | ✅ DONE | ✅ Component exists |
| Loading Screen | 17 | 0 | 0 | ✅ DONE | ✅ Just migrated |

---

## 🎯 ĐỀ XUẤT HÀNH ĐỘNG

### ✅ Priority 1: Skip to Content Component

**Lý do tạo component:**
1. **Accessibility critical** - WCAG 2.1 Level A requirement
2. **18 lines CSS** × 5 pages = 90 lines duplication
3. **Consistent UI** - Đảm bảo keyboard navigation giống nhau
4. **Multilingual** - Dễ dàng i18n cho text

**Component structure đề xuất:**

**File:** `components/skip-to-content.html`
```html
<style>
    .skip-to-content {
        position: absolute;
        top: -40px;
        left: 0;
        background: var(--ivy-primary, #0ABAB5);
        color: var(--ivy-ink, #2B2C28);
        padding: 8px 16px;
        text-decoration: none;
        font-family: 'Montserrat', sans-serif;
        font-weight: 600;
        z-index: 10000;
        border-radius: 0 0 4px 0;
        transition: top 0.2s ease;
    }
    
    .skip-to-content:focus {
        top: 0;
        outline: 3px solid var(--ivy-primary);
        outline-offset: 2px;
    }
    
    /* Dark mode support */
    [data-theme="dark"] .skip-to-content {
        background: var(--ivy-primary, #0ABAB5);
        color: var(--ivy-ink, #2B2C28);
    }
</style>

<a href="#main-content" class="skip-to-content" data-i18n="skipToContent">Chuyển đến nội dung chính</a>
```

**Migration plan:**
1. Tạo `components/skip-to-content.html`
2. Xóa inline CSS `.skip-to-content` khỏi 5+ trang
3. Thay HTML inline bằng `<div id="skipToContent"></div>`
4. Thêm vào components array (load đầu tiên - before header)
5. Add i18n support cho text

**Estimated savings:**
- CSS: ~90 lines removed
- HTML: ~5 lines replaced with 1-line containers
- Maintainability: 1 file thay vì 5+

---

## 🔍 CÁC PATTERNS KHÁC KIỂM TRA

### ❌ Không tìm thấy lặp lại đáng kể:

- **Page containers** - Mỗi trang có structure khác nhau
- **Main content sections** - Custom per page
- **Breadcrumb CSS** - Không có inline duplication
- **Navigation menus** - Đã component hóa (global-header)

---

## 📈 TIẾN TRÌNH COMPONENT HÓA

### Đã hoàn thành:
- ✅ Loading Screen (17 pages) - Nov 19, 2025
- ✅ Global Header (20+ pages) - Đã có trước
- ✅ Footer (20+ pages) - Đã có trước
- ✅ Breadcrumb (20+ pages) - Đã có trước
- ✅ Go to Top (15+ pages) - Đã có trước
- ✅ Quick Contact Dock (15+ pages) - Đã có trước
- ✅ Booking Modal (15+ pages) - Đã có trước
- ✅ Global Search Panel (20+ pages) - Đã có trước

### Đang chờ:
- ⏳ Skip to Content (5+ pages) - **RECOMMENDED**

---

## 💡 LỢI ÍCH KỲ VỌNG

### Nếu component hóa Skip to Content:

**Code reduction:**
- Before: ~95 lines total (CSS + HTML across 5 pages)
- After: ~35 lines (1 component file)
- **Savings: ~60 lines (63% reduction)**

**Maintainability:**
- Before: Update 5+ files for style changes
- After: Update 1 component file
- **Effort reduction: 80%**

**Consistency:**
- Before: Risk of CSS drift between pages
- After: Guaranteed identical styling
- **Quality improvement: 100%**

**Accessibility:**
- Before: Manual verification per page
- After: Single source of truth
- **Audit efficiency: 5x faster**

---

## 🚀 NEXT STEPS

1. **Immediate:** Tạo `components/skip-to-content.html`
2. **Phase 1:** Migrate 5 trang đã xác định
3. **Phase 2:** Audit các trang còn lại cần skip link
4. **Phase 3:** Add i18n support cho text
5. **Testing:** Verify keyboard navigation (Tab key)

---

**Kết luận:** Có **1 thành phần quan trọng** cần component hóa ngay (Skip to Content). Các thành phần khác đã được xử lý tốt.

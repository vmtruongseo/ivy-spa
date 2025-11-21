# 🎯 TRANSPARENT CENTER HEADER - QUICK REFERENCE

## ✅ CÁC THÀNH PHẦN ĐÃ CÓ

### **Desktop (≥ 1024px)**
```
┌─────────────────────────────────────────┐
│      [IVY SPA LOGO - CENTERED]          │
│                                          │
│  HOME  ABOUT  SERVICES  PROMO  CONTACT  │ ← Menu căn giữa
│                                          │
│                      [VI EN] [🌙] [📞] [BOOK] │ ← Actions bên phải
└─────────────────────────────────────────┘
```

✅ **Logo**: Căn giữa, 48px → 40px khi scroll  
✅ **Navigation**: 5 menu items với megamenus đầy đủ  
✅ **Language Switcher**: VI/EN toggle  
✅ **Theme Toggle**: Dark/Light mode  
✅ **Phone**: 0909 123 456 link  
✅ **Booking Button**: Mở modal đặt lịch  

---

### **Mobile (< 1024px)**
```
┌─────────────────────────────────┐
│  [LOGO]              [☰ MENU]   │ ← Logo trái, burger phải
└─────────────────────────────────┘
```

✅ **Logo**: Bên trái, 36px  
✅ **Burger Menu**: Mở mobile navigation drawer có sẵn  
✅ **Navigation**: Ẩn, hiện qua mobile menu  
✅ **Actions**: Ẩn trên desktop actions, hiện trong mobile menu  

---

## 🎨 MÀU SẮC & HIỆU ỨNG

### **Trạng thái Trong Suốt (Ban đầu)**
- **Background**: Gradient tối trong suốt  
- **Text**: Trắng với shadow  
- **Logo**: Invert thành trắng  
- **Buttons**: Nền mờ trắng  

### **Trạng thái Solid (Scroll > 100px)**
- **Background**: Trắng đặc (#FFFAFB)  
- **Text**: Tối (#2B2C28)  
- **Logo**: Màu gốc  
- **Buttons**: Tiffany Blue accent  

---

## 📱 RESPONSIVE

| Screen Size | Logo Position | Nav | Actions | Mobile Menu |
|-------------|---------------|-----|---------|-------------|
| **≥ 1024px** | Center | Center | Right | Hidden |
| **< 1024px** | Left | Hidden | Hidden | Burger Button |

---

## 🔧 SỬ DỤNG

### **Cách 1: Include vào HTML**
```html
<div id="header-container"></div>

<script>
    fetch('/components/global-header-transparent-center.html')
        .then(r => r.text())
        .then(html => {
            document.getElementById('header-container').innerHTML = html;
        });
</script>
```

### **Cách 2: PHP Include**
```php
<?php include 'components/global-header-transparent-center.html'; ?>
```

---

## ⚙️ YÊU CẦU HERO SECTION

```html
<section class="hero" style="
    min-height: 100vh;
    padding-top: 180px;  /* Space cho header */
    background: linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.5)),
                url('hero.jpg') center/cover;
">
    <!-- Nội dung hero -->
</section>
```

---

## 📋 CHECKLIST HOẠT ĐỘNG

- [x] Logo hiển thị và căn giữa
- [x] Logo filter trắng ban đầu
- [x] Logo về màu gốc khi scroll
- [x] 5 menu items hiển thị
- [x] Megamenus mở khi hover
- [x] Language switcher hoạt động
- [x] Theme toggle hoạt động  
- [x] Phone link click được
- [x] Booking button mở modal
- [x] Mobile: burger button hiển thị
- [x] Mobile: burger mở mobile nav
- [x] Scroll trigger ở 100px
- [x] Chuyển màu mượt mà

---

## 🔗 FILES

- **Component**: `/components/global-header-transparent-center.html`
- **Demo**: `/version2/header-comparison.html`
- **Docs**: `/TRANSPARENT-HEADER-GUIDE.md`
- **Design System**: `/version2/design-system.html#header-components`

---

## ⚠️ LƯU Ý

**✅ DÙNG KHI:**
- Hero có nền TỐI (ảnh/video)
- Trang chủ sang trọng
- Landing page đặc biệt

**❌ KHÔNG DÙNG:**
- Nền SÁNG/TRẮNG
- Trang nội dung thường
- Form/đặt lịch

---

**Status**: ✅ ĐẦY ĐỦ (Logo + Menu + Actions + Mobile)  
**Updated**: October 31, 2025

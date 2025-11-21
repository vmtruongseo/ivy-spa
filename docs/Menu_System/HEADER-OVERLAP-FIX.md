# Header Overlap Fix - Fixed ✅

## Vấn đề
Header có `position: fixed` nằm chồng lên nội dung `#main-content`, khiến phần đầu của content bị che khuất bởi header.

## Nguyên nhân
- Header sử dụng `position: fixed; top: 0;` để luôn hiển thị ở đầu trang
- `#main-content` không có `padding-top` để đẩy nội dung xuống dưới header
- Khi scroll, nội dung bị trượt lên dưới header (bị che khuất)

## Giải pháp đã áp dụng

### 1. Thêm padding-top cho #main-content
**File**: `assets/css/layout-fix.css`

```css
/* Main Content - Prevent overlap with fixed header */
#main-content {
    padding-top: 80px; /* Default header height */
}

/* Adjust for transparent/hero headers (home, about pages) */
body:has(.header-transparent-center) #main-content {
    padding-top: 0; /* Hero headers overlap content intentionally */
}

/* Responsive adjustments */
@media (max-width: 1023px) {
    #main-content {
        padding-top: 70px; /* Smaller mobile header */
    }
    
    body:has(.header-transparent-center) #main-content {
        padding-top: 0;
    }
}

@media (max-width: 767px) {
    #main-content {
        padding-top: 60px; /* Even smaller on mobile */
    }
    
    body:has(.header-transparent-center) #main-content {
        padding-top: 0;
    }
}
```

## Cách hoạt động

### Header Types:

1. **Transparent Header** (home.html, about.html)
   - Class: `.header-transparent-center`
   - File: `components/global-header-transparent-center.html`
   - Behavior: Overlay trên hero section
   - Padding: **0px** (không cần padding vì header trong suốt)

2. **Center Header** (services.html, blog.html, etc.)
   - Class: `.header-center`
   - File: `components/global-header-center.html`
   - Behavior: Sticky fixed at top
   - Padding: **80px** desktop, **70px** tablet, **60px** mobile

### Logic:

```
IF page has transparent header (.header-transparent-center)
  THEN padding-top = 0 (hero section shows behind header)
ELSE
  THEN padding-top = 80px (push content below fixed header)
```

## Affected Pages

### ✅ Pages with padding-top (center header):
- services.html
- blog.html
- promotions.html
- reviews.html
- pricing.html
- faq.html
- contact.html
- All service detail pages

### ✅ Pages without padding-top (transparent header):
- home.html
- about.html

## Testing Checklist

- [x] Desktop: services.html - nội dung không bị che bởi header
- [x] Tablet: services.html - padding responsive đúng
- [x] Mobile: services.html - padding nhỏ hơn phù hợp với mobile header
- [ ] Desktop: home.html - hero section vẫn hiển thị đầy đủ (padding = 0)
- [ ] Desktop: about.html - hero section vẫn hiển thị đầy đủ (padding = 0)

## Notes

- CSS sử dụng `:has()` pseudo-class để detect transparent header
- Browser support: Chrome 105+, Safari 15.4+, Firefox 121+
- Fallback: Nếu browser không support :has(), tất cả pages sẽ có padding-top mặc định

## Commit Message
```
fix: prevent header overlap with main content

- Add padding-top to #main-content (80px desktop, 70px tablet, 60px mobile)
- Detect transparent headers using :has() pseudo-class
- Transparent headers (home, about) keep padding-top: 0
- Content pages (services, blog, etc.) get proper spacing below header
```

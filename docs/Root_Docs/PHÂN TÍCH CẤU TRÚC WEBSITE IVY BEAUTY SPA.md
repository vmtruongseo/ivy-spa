# PHÂN TÍCH CẤU TRÚC WEBSITE IVY BEAUTY SPA

Dựa trên Sơ đồ trang web (Sitemap), Brief và Action Plan, website IVY SPA được định hướng là một nền tảng chuyên nghiệp, tập trung vào yếu tố Y khoa (Medical Spa) và xây dựng niềm tin (Trust) qua đội ngũ chuyên gia và công nghệ.

## I. CẤU TRÚC SITEMAP VÀ HỆ THỐNG TRANG

Website có 5 menu chính, dẫn đến 5 khu vực nội dung trọng tâm.

| **STT** | **Menu Chính** | **Tên Trang (Tiếng Việt)** | **Loại Trang** | **Trang Con Cụ Thể (Menu Phụ)** |
| --- | --- | --- | --- | --- |
| 1. | **Home** | Trang Chủ | Landing Page | Ưu đãi mới nhất / Công nghệ mới |
| 2. | **Về IVY** | Giới Thiệu IVY SPA | Nội dung tĩnh | Thương hiệu IVY, Founder / Chuyên gia, Cơ sở vật chất, Giải thưởng – Danh hiệu |
| 3. | **Dịch Vụ** | Danh Mục Dịch Vụ | Category Page | Chăm sóc da mặt, Phun xăm Thẩm Mỹ, Liệu pháp Thư giãn... |
| 4. | **Kết Quả** | Khách Hàng Thực Tế | Gallery/Case Study | Review phun xăm, Review chăm sóc da, Review điều trị da, Review trẻ hóa da, Hình ảnh trước – sau |
| 5. | **Tips** | Kiến Thức Làm Đẹp | Blog/News | Tin tức – sự kiện, Ưu đãi mới nhất |
| 6. | **Liên Hệ** | Liên Hệ & Đặt Lịch | Form Page | Form liên hệ (tên, SĐT, nội dung) / Hotline IVY |

## II. DANH SÁCH THÀNH PHẦN CHÍNH (COMPONENTS)

Các thành phần này là khối nội dung cấu tạo nên website, được sử dụng lặp lại trên nhiều trang hoặc là khối đặc trưng của một trang.

### A. Nhận Diện Thương Hiệu (Brand Identity)

#### **1. Màu Sắc Chính (Primary Colors)**

| **Màu** | **Mã Màu** | **Tên** | **Sử Dụng** | **Tỷ Lệ** |
| --- | --- | --- | --- | --- |
| ![#0ABAB5](https://via.placeholder.com/15/0ABAB5/0ABAB5.png) | `#0ABAB5` | **Tiffany Blue** | Text, icons, borders, accents ONLY | 4% |
| ![#2B2C28](https://via.placeholder.com/15/2B2C28/2B2C28.png) | `#2B2C28` | **Ink** | Main text color | 10% |
| ![#FFFAFB](https://via.placeholder.com/15/FFFAFB/FFFAFB.png) | `#FFFAFB` | **Body** | Main background | 85% |
| ![#BF9850](https://via.placeholder.com/15/BF9850/BF9850.png) | `#BF9850` | **Gold** | Premium badges, accents | 1% |

#### **2. Quy Tắc Màu Sắc Quan Trọng**

⚠️ **CRITICAL - WCAG AA Compliance:**

```css
/* ❌ FORBIDDEN - Contrast failures */
background: #0ABAB5; color: white;   /* 2.1:1 - FAIL */
background: #BF9850; color: white;   /* 2.8:1 - FAIL */

/* ✅ CORRECT - Pass WCAG AA */
background: #0ABAB5; color: #2B2C28; /* 7:1 - PASS */
background: white; color: #0ABAB5;    /* Use Tiffany as text */
background: white; color: #2B2C28;    /* Standard text */
```

**Nguyên tắc vàng:**
- Tiffany Blue CHỈ dùng cho accents (text, icons, borders)
- KHÔNG BAO GIỜ dùng Tiffany Blue làm background lớn
- Gold chỉ cho badges/tags premium (≤1% diện tích)
- 85% background phải là trắng (#FFFAFB)

#### **3. Typography (Hệ Thống Chữ)**

| **Phân Loại** | **Font Family** | **Weight** | **Sử Dụng** |
| --- | --- | --- | --- |
| **Display** | Playfair | 600-700 | Headings ONLY |
| **UI** | Montserrat | 500-700 | Buttons, labels, BOLD text |
| **Body** | Futura | 300-500 | Body text ONLY |

⚠️ **CRITICAL - Futura Weight Restriction:**

```css
/* ❌ FORBIDDEN - Becomes unreadable */
font-family: 'Futura'; font-weight: 600-800;

/* ✅ CORRECT - Readable weights */
font-family: 'Futura'; font-weight: 300-500;

/* ✅ For bold text, use Montserrat instead */
font-family: 'Montserrat'; font-weight: 600-700;
```

**Lý do:** Futura ở weight cao (>500) trở nên khó đọc ở size nhỏ. Dùng Montserrat cho tất cả text in đậm.

#### **4. White Space (Khoảng Trống)**

**Quy tắc 40% White Space:**
- Section padding: ≥ 48px
- Card padding: ≥ 24px
- Element gaps: ≥ 16px
- Đừng sợ để trống - "Less is more"

#### **5. Logo**

| **Thuộc Tính** | **Nội Dung** |
| --- | --- |
| **Tên** | IVY BEAUTY AND SPA |
| **File** | `assets/images/SVG/logo-ivy-beauty-spa-2025.svg` |
| **Màu Logo** | Tiffany Blue (#0ABAB5) hoặc Ink (#2B2C28) |
| **Minimum Size** | 120px width (desktop), 100px (mobile) |

### B. Thành Phần Toàn Cục (Global Components)

#### **1. Header (Global Navigation)**

| **Thành Phần** | **Nội Dung Chi Tiết** |
| --- | --- |
| **Logo** | IVY BEAUTY AND SPA (center hoặc left alignment) |
| **Language Switcher** | VI/EN toggle |
| **Search** | Icon kính lúp, mở global search panel |
| **Navigation Menu** | Home, Về IVY, Dịch Vụ, Kết Quả, Tips, Liên Hệ |
| **Theme Toggle** | Light/Dark mode switch |
| **CTA Button** | "ĐẶT LỊCH" (Book Now) - Tiffany Blue background |
| **Mobile Menu** | Hamburger icon cho mobile |

**File:** `components/global-header-center.html`

#### **2. Footer (5-Column Layout)**

| **Column** | **Nội Dung** | **Chi Tiết** |
| --- | --- | --- |
| **Column 1** (2fr width) | **Giới thiệu IVY** | Logo + Brand description + Social media (Facebook, Instagram, YouTube, TikTok) |
| **Column 2** | **Dịch Vụ** | 6 service categories: Chăm Sóc Da Mặt, Điều Trị Da, Chăm Sóc Body, Phun Xăm Thẩm Mỹ, Nối Mi, Thư Giãn |
| **Column 3** | **Chi Nhánh** ⭐ | 3 branches với địa chỉ, phone icons, background highlight, hover effects |
| **Column 4** | **Về IVY** | Quick links: Giới Thiệu, Câu Chuyện, Đội Ngũ, Cơ Sở, Giải Thưởng, Reviews, Khuyến Mãi |
| **Column 5** | **Liên Hệ** | Hotline: 090 123 4567, Email: contact@ivybeautyandspa.ca, Giờ làm việc: 8:00-20:00 (T2-CN) |

**Additional Sections:**
- **Partners Section:** 5 technology partner logos (Dermapen, Pico Laser, HIFU, CO2 Laser, Obagi)
- **Footer Bottom:** Copyright © 2025 + Legal links (Privacy, Terms, Sitemap)

**File:** `components/footer.html`

#### **3. Quick Contact Dock (Sticky Buttons)**

| **Button** | **Chức Năng** | **Vị Trí** |
| --- | --- | --- |
| **Hotline** | Call: 090 123 4567 | Fixed right, bottom |
| **Messenger** | Facebook Messenger chat | Fixed right, bottom |
| **Zalo** | Zalo chat | Fixed right, bottom |
| **Go to Top** | Scroll to top button | Fixed right, bottom |

**File:** `components/quick-contact-dock.html`

#### **4. Booking Modal (4-Step Wizard)**

| **Step** | **Nội Dung** |
| --- | --- |
| **Step 1** | Chọn dịch vụ |
| **Step 2** | Chọn ngày & giờ |
| **Step 3** | Nhập thông tin (Tên, SĐT, Email) |
| **Step 4** | Xác nhận & hoàn tất |

**File:** `components/booking-modal.html`

#### **5. Global Search Panel**

- Overlay search với autocomplete
- Categories filter
- Recent searches
- Popular services

**File:** `components/global-search-panel.html`

#### **6. Dark Mode Toggle**

**Chức năng:**
- Theme switching giữa Light và Dark mode
- Lưu preference vào localStorage
- Auto-apply theme khi load page
- Smooth transition giữa các themes

**Design:**
- Icon mặt trời (☀️) cho Light mode
- Icon mặt trăng (🌙) cho Dark mode
- Toggle animation mượt mà
- Position: Header (desktop) hoặc Mobile menu

**Technical Implementation:**

| **Aspect** | **Chi Tiết** |
| --- | --- |
| **Attribute** | `data-theme="light"` hoặc `data-theme="dark"` trên `<html>` |
| **Storage** | `localStorage.getItem('ivy-theme')` |
| **Event** | `theme-toggle` custom event |
| **CSS Variables** | Auto-switch khi `[data-theme="dark"]` |

**File:** Integrated in `components/global-header-center.html`

**JavaScript:** `assets/js/global-header.js` (theme toggle logic)

**CSS Pattern:**
```css
/* Light Mode (Default) */
:root {
    --ivy-primary: #0ABAB5;
    --ivy-ink: #2B2C28;
    --ivy-body: #FFFAFB;
}

/* Dark Mode */
[data-theme="dark"] {
    --ivy-primary: #10c8c2;
    --ivy-ink: #e8e6e3;
    --ivy-body: #1a1d1d;
}
```

**Features:**
- ✅ Persistent theme preference
- ✅ System preference detection
- ✅ Smooth transitions
- ✅ All components support dark mode
- ✅ Icons auto-switch based on theme

---

### C. Thành Phần Trang Chủ (Home Page)

**Status:** ⏳ Đang phát triển (0% hoàn thành)

| **Tên Khu Vực** | **Mục Đích** | **Nội Dung Chính** | **File Component** |
| --- | --- | --- | --- |
| **Hero Banner** | Thu hút, Thông báo | Hình ảnh/Video lớn, Tiêu đề Lớn (Ưu đãi mới nhất / Công nghệ mới), Nút CTA Đặt Lịch | `hero-banner.html` |
| **About IVY Short** | Tạo sự kết nối | Giới thiệu ngắn về IVY (15 năm kinh nghiệm, đội ngũ vững) | `about-short.html` |
| **Trust Block** | Xây dựng niềm tin | Highlight "10 Vật Chất" (Giá trị cốt lõi/công nghệ), Medical Spa chuẩn Canada | `trust-block.html` |
| **Service Categories** | Điều hướng dịch vụ | 4-5 Danh mục dịch vụ chính với hình ảnh và mô tả ngắn | `service-categories.html` |
| **Expert Testimonial** | Củng cố thương hiệu | Video/Ảnh Ivy Nguyễn & Thanh Phan, kinh nghiệm Y khoa Canada | `expert-testimonial.html` |
| **Client Results** | Bằng chứng thực tế | Slider/Gallery ảnh Before/After nổi bật | `client-results.html` |
| **Booking CTA** | Chuyển đổi | Form/Button đặt lịch nổi bật | `booking-cta.html` |

### D. Thành Phần Trang VỀ IVY (About Page)

**Status:** ✅ Hoàn thành 100% (8/8 components)

| **STT** | **Component** | **Mục Đích** | **Nội Dung Chính** | **File** |
| --- | --- | --- | --- | --- |
| 1 | **Promo Announcement** | Ưu đãi mới nhất | Banner khuyến mãi "Giảm 40%", nút "Nhận Ưu Đãi", close button | `promo-announcement.html` ✅ |
| 2 | **About Intro** | Hero giới thiệu | Title, description, key features highlight | `about-intro.html` ✅ |
| 3 | **Brand Story** | Câu chuyện TH | Timeline phát triển, Mission & Vision, Core values | `brand-story.html` ✅ |
| 4 | **Expert Team** | Founder/Chuyên gia | Founder spotlight (400px img) + Directors grid (2 cols) + Team grid (4 cols) | `expert-team.html` ✅ |
| 5 | **Facilities** | Cơ sở vật chất | 3 branch tabs, location info, gallery (main 500px + grid 3 cols 200px) | `facilities.html` ✅ |
| 6 | **Awards Showcase** | Giải thưởng | Awards grid, certificates, achievement highlights | `awards-showcase-simple.html` ✅ |
| 7 | **Contact Section** | Form liên hệ | Contact form với validation (name, phone, email, service, message) | `contact-section.html` ✅ |
| 8 | **Hotline CTA** | Hotline banner | Gradient banner, phone 905-232-7899, "Gọi Ngay" + "Đặt Lịch" buttons | `hotline-cta.html` ✅ |

**Design Features:**
- ✅ Tiffany Blue accents (4% usage)
- ✅ Gold badges cho Founder/Directors
- ✅ Branch cards với location icons + background highlight
- ✅ Form validation (VN phone format, email regex)
- ✅ Dark mode support
- ✅ Responsive (mobile/tablet/desktop)

---

## III. DANH SÁCH DỊCH VỤ CHI TIẾT

| **Danh Mục Chính** | **Tên Dịch Vụ Cụ Thể** | **Mô Tả/Ghi Chú** |
| --- | --- | --- |
| **Chăm Sóc Da Mặt** (Facial Care) | Nâng cơ với công nghệ vi dòng điện và sóng RF | Microcurrent và Radiofrequency. |
|  | Tăng sinh collagen cho da bằng liệu trình vàng 24K | Golden Time Facial – 24K Luxury Gold Therapy. |
|  | Tái tạo collagen bằng công nghệ Nano Diamond | Nano Diamond Skin Rejuvenation. |
|  | Cấp ẩm chuyên sâu |  |
|  | Điều trị mộc da / Viêm nang lông |  |
|  | Công nghệ áp dụng V100 |  |
| **Phun Xăm Thẩm Mỹ** (Aesthetic Tattoo) | Điêu khắc/Phun tán bột chân mày | Tùy chọn dáng mày. |
|  | Chỉnh sửa chân mày |  |
|  | Phun môi tự nhiên |  |
|  | Phun mí trên (Eyeliner) |  |
|  | Phun mí dưới (Bottom Eyeliner) |  |
| **Nối Mi** (Eyelash Extensions) | Mega Volume Full Set | Nối mi dày đặc biệt. |
|  | Re-fill Mega Volume | Dặm mi Mega Volume. |
|  | Volume Full Set | Nối mi dày tự nhiên. |
|  | Classic Full Set | Nối mi tự nhiên cổ điển. |
|  | Re-fill Volume | Dặm mi Volume. |
|  | Re-fill Classic | Dặm mi Cổ điển. |
|  | Nhuộm mi (Lash Tint) | Giúp làm đậm màu sợi mi thật. |
|  | Uốn mi tự nhiên (Lash Lift) | Kỹ thuật uốn cong mi tự nhiên. |
| **Khác/Body Care** | Liệu pháp thư giãn | Massage thảo dược và đá nóng, Gội đầu dưỡng sinh. |
|  | Giảm Mỡ & Săn Cơ Vùng Bụng | Belly Contouring. |
|  | Tẩy da chết làm sáng toàn thân / vùng cánh |  |
|  | Tắm trắng toàn thân |  |
|  | Làm hồng vùng kín | Aesthetic G-Point. |
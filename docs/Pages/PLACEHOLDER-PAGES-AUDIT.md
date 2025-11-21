# 🚧 PLACEHOLDER PAGES AUDIT - Trang "Đang Phát Triển" Cần Xử Lý

**Date:** January 13, 2025  
**Status:** 🔴 **14 trang chưa có nội dung đầy đủ**

---

## 📊 TỔNG QUAN

| Metric | Count | Percentage |
|--------|-------|------------|
| **Total Service Pages** | 47 | 100% |
| **Complete Pages** | 33 | 70.2% |
| **Placeholder Pages** | 14 | 29.8% |

---

## 🔴 DANH SÁCH 14 TRANG CẦN XỬ LÝ

### 1️⃣ **CATEGORY PAGES** (5 trang)

Đây là các trang **category listing** hiện đang là placeholder đơn giản, cần convert sang component-based structure:

| # | File | Category ID | Service Name (VI) | Priority |
|---|------|-------------|-------------------|----------|
| 1 | `body-care.html` | body-treatment | Chăm Sóc Body | 🔴 HIGH |
| 2 | `facial-care.html` | facial | Chăm Sóc Da Mặt | 🔴 HIGH |
| 3 | `lash-extensions.html` | lashes | Nối Mi | 🔴 HIGH |
| 4 | `massage-thai.html` | massage | Massage Thái | 🟡 MEDIUM |
| 5 | `skin-treatment.html` | medical-treatment | Điều Trị Da | 🔴 HIGH |

**Vấn đề:**
- ✅ Các file này **KHÔNG phải service detail pages**
- ✅ Đây là **category listing pages** (giống `permanent-makeup.html`, `packages.html`)
- ⚠️ Hiện tại chỉ có placeholder đơn giản "Đang Phát Triển"
- ⚠️ Cần convert sang cấu trúc component-based với:
  - `category-hero.html`
  - `category-services-grid-dynamic.html`
  - `related-services.html`
  - `category-booking-cta.html`

**Template cần dùng:** `_page-template-category.html` (tạo mới hoặc copy từ `permanent-makeup.html`)

---

### 2️⃣ **SPECIAL CATEGORY PAGES** (4 trang)

Các trang category con/special cần xử lý:

| # | File | Parent Category | Service Name (VI) | Priority |
|---|------|-----------------|-------------------|----------|
| 6 | `cham-soc-lao-hoa.html` | anti-aging | Chăm Sóc Lão Hóa | 🟡 MEDIUM |
| 7 | `cham-soc-mun.html` | advanced-treatment | Chăm Sóc Mụn | 🟡 MEDIUM |
| 8 | `cham-soc-toan-than.html` | body | Chăm Sóc Toàn Thân | 🟡 MEDIUM |

**Note:** Cần xác định xem các trang này là:
- **Category pages?** → Dùng template category
- **Service detail pages?** → Dùng template service detail

---

### 3️⃣ **LASH EXTENSION DETAIL PAGES** (6 trang)

Các trang dịch vụ nối mi chi tiết:

| # | File | Service ID | Service Name (VI) | Price | Duration |
|---|------|------------|-------------------|-------|----------|
| 9 | `noi-mi-3d.html` | noi-mi-3d | Nối Mi 3D | $150 | 120 min |
| 10 | `noi-mi-4d.html` | noi-mi-4d | Nối Mi 4D | $180 | 150 min |
| 11 | `noi-mi-5d.html` | noi-mi-5d | Nối Mi 5D | $200 | 180 min |
| 12 | `noi-mi-classic.html` | noi-mi-classic | Nối Mi Classic | $120 | 90 min |
| 13 | `noi-mi-hybrid.html` | noi-mi-hybrid | Nối Mi Hybrid | $140 | 120 min |
| 14 | `noi-mi-volume.html` | noi-mi-volume | Nối Mi Volume | $160 | 150 min |

**Template cần dùng:** `_service-detail-template-dynamic.html` (đã có sẵn)

---

## 📋 PHÂN LOẠI THEO LOẠI TRANG

### A. Category Listing Pages (5 trang) 🔴 HIGH PRIORITY

**Cần convert từ placeholder → component-based category page**

**Danh sách:**
1. `body-care.html` → Category: Body Treatments
2. `facial-care.html` → Category: Facial Care
3. `lash-extensions.html` → Category: Lash Extensions
4. `massage-thai.html` → Category: Massage (sub-category)
5. `skin-treatment.html` → Category: Medical Treatments

**Template:** Tạo `_category-page-template.html` dựa trên `permanent-makeup.html`

**Components cần load:**
```html
- global-header-center.html
- category-hero.html (với categoryId động)
- category-services-grid-dynamic.html (lọc services theo categoryId)
- related-services.html
- category-booking-cta.html
- prefooter-cta.html
- footer.html
- quick-contact-dock.html
- booking-modal.html
```

**Scripts cần load:**
```html
- i18n.js
- global-header.js
- global-search.js
- category-services-grid.js (load services từ services.json)
- quick-contact-dock.js
- booking-modal.js
```

---

### B. Service Detail Pages (6 trang) 🟡 MEDIUM PRIORITY

**Cần convert từ placeholder → service detail page**

**Danh sách:**
1. `noi-mi-3d.html` → Service: Nối Mi 3D
2. `noi-mi-4d.html` → Service: Nối Mi 4D
3. `noi-mi-5d.html` → Service: Nối Mi 5D
4. `noi-mi-classic.html` → Service: Nối Mi Classic
5. `noi-mi-hybrid.html` → Service: Nối Mi Hybrid
6. `noi-mi-volume.html` → Service: Nối Mi Volume

**Template:** `_service-detail-template-dynamic.html` (đã có sẵn)

**Conversion method:** Dùng script `update-coming-soon-pages.ps1` (đã có)

---

### C. Special Category Pages (3 trang) 🟢 LOW PRIORITY

**Cần xác định loại trang trước khi convert**

**Danh sách:**
1. `cham-soc-lao-hoa.html` - Anti-Aging Care
2. `cham-soc-mun.html` - Acne Care
3. `cham-soc-toan-than.html` - Full Body Care

**Action needed:**
1. Check if these are categories or individual services in `services.json`
2. If category → Use category template
3. If service → Use service detail template

---

## 🎯 CONVERSION PLAN

### Phase 1: Category Pages (5 trang) - IMMEDIATE

**Step 1: Create Category Page Template**

```powershell
# Copy existing category page as template
Copy-Item "permanent-makeup.html" "_category-page-template.html"

# Edit template to use placeholders:
# - {CATEGORY_ID}
# - {CATEGORY_NAME_VI}
# - {CATEGORY_NAME_EN}
# - {CATEGORY_DESCRIPTION_VI}
```

**Step 2: Create Batch Conversion Script**

```powershell
# File: convert-category-placeholders.ps1
$categoriesToConvert = @(
    @{ file="body-care.html"; categoryId="body-treatment" },
    @{ file="facial-care.html"; categoryId="facial" },
    @{ file="lash-extensions.html"; categoryId="lashes" },
    @{ file="massage-thai.html"; categoryId="massage" },
    @{ file="skin-treatment.html"; categoryId="medical-treatment" }
)

# Read template
$template = Get-Content "_category-page-template.html" -Raw -Encoding UTF8

# Convert each category
foreach ($cat in $categoriesToConvert) {
    # Get category data from services.json
    $json = Get-Content "assets/data/services.json" -Raw -Encoding UTF8 | ConvertFrom-Json
    $category = $json.categories | Where-Object { $_.id -eq $cat.categoryId }
    
    # Replace placeholders
    $content = $template -replace '\{CATEGORY_ID\}', $cat.categoryId
    $content = $content -replace '\{CATEGORY_NAME_VI\}', $category.name.vi
    $content = $content -replace '\{CATEGORY_NAME_EN\}', $category.name.en
    
    # Backup old file
    Copy-Item "services/$($cat.file)" "services/$($cat.file).old" -Force
    
    # Write new file
    [System.IO.File]::WriteAllText(
        (Resolve-Path "services/$($cat.file)").Path,
        $content,
        [System.Text.UTF8Encoding]::new($false)
    )
    
    Write-Host "✅ Updated: $($cat.file) - $($category.name.vi)"
}
```

**Step 3: Run Conversion**

```powershell
cd "c:\Khach hang\IVY spa\Website"
powershell -ExecutionPolicy Bypass -File .\convert-category-placeholders.ps1
```

---

### Phase 2: Lash Extension Detail Pages (6 trang) - MEDIUM

**Use existing script:** `update-coming-soon-pages.ps1`

**Modify to include new services:**

```powershell
# Add to $servicesToUpdate array:
@{ serviceId="noi-mi-3d"; serviceName="Nối Mi 3D"; categoryId="lashes" },
@{ serviceId="noi-mi-4d"; serviceName="Nối Mi 4D"; categoryId="lashes" },
@{ serviceId="noi-mi-5d"; serviceName="Nối Mi 5D"; categoryId="lashes" },
@{ serviceId="noi-mi-classic"; serviceName="Nối Mi Classic"; categoryId="lashes" },
@{ serviceId="noi-mi-hybrid"; serviceName="Nối Mi Hybrid"; categoryId="lashes" },
@{ serviceId="noi-mi-volume"; serviceName="Nối Mi Volume"; categoryId="lashes" }
```

**Run:**

```powershell
powershell -ExecutionPolicy Bypass -File .\update-coming-soon-pages.ps1
```

---

### Phase 3: Special Category Pages (3 trang) - FINAL

**Step 1: Investigate page types**

```powershell
# Check services.json for these IDs
- cham-soc-lao-hoa
- cham-soc-mun
- cham-soc-toan-than
```

**Step 2: Convert based on type**
- If category → Use category template
- If service → Use service detail template

---

## 📊 PROGRESS TRACKING

### Before Conversion

| Status | Count | Percentage |
|--------|-------|------------|
| ✅ Complete | 33 | 70.2% |
| 🚧 Placeholder | 14 | 29.8% |

### After Phase 1 (Category Pages)

| Status | Count | Percentage |
|--------|-------|------------|
| ✅ Complete | 38 | 80.9% |
| 🚧 Placeholder | 9 | 19.1% |

### After Phase 2 (Lash Extensions)

| Status | Count | Percentage |
|--------|-------|------------|
| ✅ Complete | 44 | 93.6% |
| 🚧 Placeholder | 3 | 6.4% |

### After Phase 3 (Special Categories)

| Status | Count | Percentage |
|--------|-------|------------|
| ✅ Complete | 47 | 100% |
| 🚧 Placeholder | 0 | 0% |

---

## 🚨 CRITICAL NOTES

### 1. Category vs Service Distinction

**IMPORTANT:** Some placeholder files are **category pages**, NOT service detail pages!

**Category pages** (listing multiple services):
- `body-care.html` → Lists all body treatment services
- `facial-care.html` → Lists all facial services
- `lash-extensions.html` → Lists all lash services

**Service pages** (individual service):
- `noi-mi-3d.html` → ONE specific service
- `noi-mi-4d.html` → ONE specific service

**Different templates needed!**

### 2. Component Structure Differences

**Category Page Components:**
```
- category-hero.html (shows category info)
- category-services-grid-dynamic.html (shows all services in category)
- related-services.html (shows other categories)
- category-booking-cta.html
```

**Service Detail Page Components:**
```
- detail-hero.html (shows ONE service)
- detail-overview.html (service description)
- detail-benefits.html
- detail-pricing.html
- related-services.html (shows services in same category)
```

### 3. URL Structure

**Category pages:**
- `/services/body-care.html` → Shows all body services
- `/services/facial-care.html` → Shows all facial services

**Service pages:**
- `/services/tam-trang.html` → ONE body service
- `/services/hydrafacial.html` → ONE facial service

---

## ✅ SUCCESS CRITERIA

### For Category Pages
- [ ] Page loads without errors
- [ ] All components render correctly
- [ ] Services grid shows all services in category (filtered from services.json)
- [ ] Category hero shows correct category name/description
- [ ] Breadcrumb: Home > Services > [Category Name]
- [ ] Booking button works
- [ ] Language switch works (VI/EN)
- [ ] Related categories shown correctly

### For Service Detail Pages
- [ ] Page loads without errors
- [ ] All 15 components render
- [ ] Service data loaded from services.json
- [ ] Service hero shows correct service name/price/duration
- [ ] Breadcrumb: Home > Services > [Category] > [Service Name]
- [ ] Booking button opens modal with service pre-selected
- [ ] Language switch works
- [ ] Related services shown (same category)

---

## 📝 NEXT ACTIONS

### Immediate (Today)
1. ✅ Complete audit of placeholder pages
2. ⏳ Create `_category-page-template.html`
3. ⏳ Create `convert-category-placeholders.ps1`
4. ⏳ Test category page conversion with 1 page (body-care.html)

### Short-term (This Week)
5. Convert 5 category pages (Phase 1)
6. Convert 6 lash extension pages (Phase 2)
7. Investigate 3 special pages (Phase 3)
8. Update PAGES-CHECKLIST.md with progress

### Medium-term (Next Week)
9. Create hero images for all new pages
10. Add service-specific content to services.json
11. Test all pages in browser
12. Update documentation

---

## 📂 FILES TO CREATE

### Templates
- [ ] `_category-page-template.html` - Category listing template

### Scripts
- [ ] `convert-category-placeholders.ps1` - Convert category pages
- [ ] `update-lash-services.ps1` - Convert lash extension pages (or modify existing)

### Documentation
- [x] `PLACEHOLDER-PAGES-AUDIT.md` - This file
- [ ] Update `PAGES-CHECKLIST.md` - Progress tracking
- [ ] Update `UPDATE-LOG.md` - Version 5.3 entry

---

## 🎯 GOAL

**Convert 14 placeholder pages to full component-based pages:**
- 5 category pages → Use category template
- 6 service detail pages → Use service detail template
- 3 special pages → Investigate & convert

**Target completion:** 100% (47/47 pages complete)

---

**Status:** 🔴 In Progress  
**Last Updated:** January 13, 2025  
**Next Review:** After Phase 1 completion

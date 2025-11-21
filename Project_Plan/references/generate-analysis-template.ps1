# Quick Screenshot Analysis - Generate Pre-filled Analysis Document
# Creates a complete analysis document with all 33 folders ready for your input

$baseDir = "c:\Khach hang\IVY spa\ideas\ref\WEBAPP - Management\pdf24_convertPdfTo"
$outputFile = "c:\Khach hang\IVY spa\Project_Plan\references\WEBAPP-SCREENSHOTS-DETAILED-ANALYSIS.md"

$folders = Get-ChildItem -Path $baseDir -Directory | Sort-Object Name

# Vietnamese-English translation dictionary
$vnDict = @{
    # Common UI Terms
    "Danh sach" = "List"
    "Them moi" = "Add New"
    "Sua" = "Edit"
    "Xoa" = "Delete"
    "Tim kiem" = "Search"
    "Loc" = "Filter"
    "Xuat Excel" = "Export to Excel"
    "In" = "Print"
    "Huy" = "Cancel"
    "Luu" = "Save"
    "Xac nhan" = "Confirm"
    "Dong" = "Close"
    "Chi tiet" = "Details"
    "Xem" = "View"
    "Tai len" = "Upload"
    "Tai xuong" = "Download"
    
    # Entities
    "Khach hang" = "Customer"
    "Dich vu" = "Service"
    "San pham" = "Product"
    "Nhan vien" = "Staff/Employee"
    "Lich hen" = "Appointment"
    "Hoa don" = "Invoice"
    "Bao cao" = "Report"
    "Kho hang" = "Inventory/Warehouse"
    "Thu ngan" = "Cashier/Checkout"
    "Chi nhanh" = "Branch"
    "Combo" = "Package/Combo"
    "Lieu trinh" = "Treatment Course"
    
    # HR Terms
    "Cham cong" = "Attendance"
    "Hoa hong" = "Commission"
    "Luong" = "Salary"
    "Ca lam" = "Shift"
    "Ngay nghi" = "Day Off"
    
    # Status Terms
    "Dang xu ly" = "Processing"
    "Hoan thanh" = "Completed"
    "Da huy" = "Cancelled"
    "Cho xac nhan" = "Pending Confirmation"
    "Da xac nhan" = "Confirmed"
    "Dang thuc hien" = "In Progress"
    
    # Data Fields
    "Ma" = "Code/ID"
    "Ten" = "Name"
    "So dien thoai" = "Phone Number"
    "So DT" = "Phone"
    "Email" = "Email"
    "Dia chi" = "Address"
    "Ngay sinh" = "Date of Birth"
    "Gioi tinh" = "Gender"
    "Ghi chu" = "Notes"
    "Trang thai" = "Status"
    "Ngay tao" = "Created Date"
    "Ngay cap nhat" = "Updated Date"
    "Nguoi tao" = "Created By"
    
    # Financial
    "Gia" = "Price"
    "Thanh tien" = "Total Amount"
    "Giam gia" = "Discount"
    "Thue" = "Tax"
    "Tong cong" = "Grand Total"
    "Da thanh toan" = "Paid"
    "Con no" = "Remaining/Debt"
    "Tien mat" = "Cash"
    "Chuyen khoan" = "Bank Transfer"
    "The" = "Card"
}

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "    GENERATING WEBAPP SCREENSHOT ANALYSIS DOCUMENT" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""
Write-Host "📁 Folders to analyze: $($folders.Count)" -ForegroundColor Green
Write-Host "📄 Output file: $outputFile" -ForegroundColor Green
Write-Host ""

# Generate comprehensive analysis document
$content = @"
# TR Spa WebApp - Detailed Screenshot Analysis
**Analysis Date:** $(Get-Date -Format "yyyy-MM-dd HH:mm")  
**Total PDF Folders:** $($folders.Count)  
**Status:** 🔴 In Progress  
**Reviewer:** [Your Name]

---

## 📋 Table of Contents

1. [Analysis Instructions](#analysis-instructions)
2. [Quick Reference - Vietnamese Dictionary](#quick-reference)
3. [Analysis Summary](#analysis-summary)
4. [Detailed Screen-by-Screen Analysis](#detailed-analysis)
5. [Feature Inventory](#feature-inventory)
6. [UI Pattern Library](#ui-pattern-library)
7. [Data Model Summary](#data-model-summary)

---

## 📖 Analysis Instructions

### How to Use This Document

1. **Open screenshots folder by folder** using the batch viewer:
   ``````powershell
   .\batch-view-screenshots.ps1 -StartFolder 1
   ``````

2. **For each folder**, fill in the corresponding section below:
   - Vietnamese screen title (from screenshot header)
   - English translation (use dictionary below)
   - URL path (if visible in browser bar)
   - Category assignment
   - Priority level (P0/P1/P2/P3)
   - UI components observed
   - Features identified

3. **Look for these elements** in each screenshot:
   - ✅ Screen title/header
   - ✅ Navigation breadcrumb
   - ✅ Table column headers
   - ✅ Button labels
   - ✅ Form field labels
   - ✅ Charts and metrics
   - ✅ Status indicators
   - ✅ Filter options
   - ✅ Action menus

4. **Mark completion status** for each screen:
   - 🔴 Not Started
   - 🟡 In Progress
   - 🟢 Complete

---

## 🔤 Quick Reference - Vietnamese Dictionary

### Common UI Actions
"@

foreach ($key in ($vnDict.Keys | Sort-Object)) {
    $content += "- **$key** = $($vnDict[$key])`n"
}

$content += @"

---

## 📊 Analysis Summary

**Update this section after completing all screens**

### Completion Status
- **Screens Analyzed:** 0 / $($folders.Count)
- **Features Documented:** 0
- **Categories Covered:** 0 / 10

### Priority Breakdown
- **P0 (Critical):** 0 features
- **P1 (Important):** 0 features
- **P2 (Nice to Have):** 0 features
- **P3 (Future):** 0 features

### Category Distribution
- 📅 Booking & Appointments: 0 screens
- 💰 POS & Cashier: 0 screens
- 👥 CRM: 0 screens
- 🛒 Inventory: 0 screens
- 👔 Staff & HR: 0 screens
- 📊 Reports & Analytics: 0 screens
- 💳 Packages & Memberships: 0 screens
- 🏢 Multi-Branch: 0 screens
- ⚙️ Settings: 0 screens
- 📱 Other: 0 screens

---

## 🖼️ Detailed Screen-by-Screen Analysis

"@

$folderNum = 1
foreach ($folder in $folders) {
    $jpgFiles = Get-ChildItem -Path $folder.FullName -Filter "*.jpg" | Sort-Object Name
    $imageCount = $jpgFiles.Count
    
    $content += @"

### Screen #$folderNum - [SCREEN NAME TO BE FILLED]

**Status:** 🔴 Not Started  
**PDF Folder:** ``$($folder.Name)``  
**Folder Path:** ``$($folder.FullName)``  
**Total Images:** $imageCount JPG file(s)  
**Images:** $($jpgFiles.Name -join ", ")

#### 📝 Screen Identification
- **Vietnamese Title:** _[Fill from screenshot header]_
- **English Translation:** _[Translate using dictionary above]_
- **URL Path:** _[From browser address bar if visible]_
- **Breadcrumb:** _[Navigation path if visible]_
- **Main Function:** _[What is this screen for?]_

#### 🎯 Categorization
- **Category:** _[Select: Booking/POS/CRM/Inventory/Staff/Reports/Packages/Multi-Branch/Settings/Other]_
- **Priority:** _[Select: P0/P1/P2/P3]_
- **Complexity:** _[Simple/Medium/Complex]_

#### 🧩 UI Components Observed
Check all that apply and provide details:

- [ ] **Data Table**
  - Column headers: _[List all columns]_
  - Sortable: Yes / No
  - Row actions: _[Edit, Delete, View, etc.]_
  - Pagination: Yes / No (__ items per page)

- [ ] **Search Bar**
  - Position: _[Top-right/Top-center/Sidebar]_
  - Search by: _[Which fields?]_
  - Advanced search: Yes / No

- [ ] **Filters**
  - Filter types: _[Dropdown/Date range/Checkbox/Radio]_
  - Filter options: _[List filter criteria]_
  - Reset filter button: Yes / No

- [ ] **Action Buttons**
  - Primary actions: _[Add New, Export, Import, etc.]_
  - Row actions: _[Edit, Delete, View Details, etc.]_
  - Bulk actions: _[Bulk delete, bulk update, etc.]_

- [ ] **Forms**
  - Form fields: _[List all input fields]_
  - Required fields: _[Mark which fields are required]_
  - Field types: _[Text, Dropdown, Date, Number, etc.]_
  - Validation: _[Any validation rules visible?]_

- [ ] **Charts/Graphs**
  - Chart types: _[Bar/Line/Pie/Area/Donut]_
  - Data displayed: _[What metrics?]_
  - Interactive: Yes / No

- [ ] **Summary Cards/Metrics**
  - Metrics shown: _[List KPIs/metrics]_
  - Card count: _[How many cards?]_
  - Icons/colors: _[Any visual indicators?]_

- [ ] **Modal/Dialog**
  - Purpose: _[What does the modal do?]_
  - Size: _[Small/Medium/Large/Full-screen]_
  - Actions: _[Save/Cancel/Close buttons]_

- [ ] **Tabs**
  - Tab names: _[List all tabs]_
  - Content: _[What's in each tab?]_

- [ ] **Status Badges/Indicators**
  - Status values: _[List status types]_
  - Color coding: _[Which colors for which status?]_

- [ ] **Pagination**
  - Position: _[Bottom/Top]_
  - Controls: _[Previous/Next, Page numbers, Items per page]_

- [ ] **Other Components**
  - _[Describe any other UI elements]_

#### 📋 Vietnamese Text Observed

**Screen Elements:**
- Header/Title: _[Copy Vietnamese text]_
- Buttons: _[List button labels in Vietnamese]_
- Table Headers: _[List column names in Vietnamese]_
- Form Labels: _[List form field labels in Vietnamese]_
- Status Labels: _[List status values in Vietnamese]_
- Placeholder Text: _[Any placeholder text visible]_
- Error/Success Messages: _[Any messages visible]_

#### 🌐 English Translations

**Translated Elements:**
- Header/Title: _[English translation]_
- Buttons: _[English translation]_
- Table Headers: _[English translation]_
- Form Labels: _[English translation]_
- Status Labels: _[English translation]_

#### ⚙️ Features Identified

List all features/functions this screen provides:

1. **[Feature Name]** (Priority: P0/P1/P2/P3)
   - Description: _[What does this feature do?]_
   - User action: _[How does user interact?]_
   - Business value: _[Why is this important?]_

2. **[Feature Name]** (Priority: P0/P1/P2/P3)
   - Description: _[What does this feature do?]_
   - User action: _[How does user interact?]_
   - Business value: _[Why is this important?]_

3. _[Add more features as needed]_

#### 👆 User Actions Available

Document all clickable/interactive elements:

| Action (VN) | Action (EN) | What It Does | Where It Goes | Priority |
|------------|------------|--------------|---------------|----------|
| Thêm mới | Add New | Opens form to create new record | Modal/New page | P0 |
| Sửa | Edit | Opens form to edit existing record | Modal/Edit page | P0 |
| Xóa | Delete | Deletes record (with confirmation?) | Same page | P1 |
| _[Add more]_ | _[...]_ | _[...]_ | _[...]_ | _[...]_ |

#### 🔄 Business Logic & Workflows

Describe any business rules or workflows visible:

- **Required fields:** _[Which fields must be filled?]_
- **Validation rules:** _[Phone format, email format, etc.]_
- **Calculations:** _[Any auto-calculated fields?]_
- **Status workflow:** _[Status transitions, e.g., Draft → Confirmed → Completed]_
- **Permissions:** _[Any role-based access hints?]_
- **Dependencies:** _[What must exist before using this screen?]_

#### 📊 Data Model Implied

**Entity Name:** _[Customer/Booking/Service/Product/etc.]_

| Field Name (VN) | Field Name (EN) | Data Type | Required | Default | Validation | Notes |
|----------------|----------------|-----------|----------|---------|------------|-------|
| Mã KH | Customer ID | Auto-increment | ✅ | Auto | - | Primary key |
| Tên KH | Customer Name | Text (100) | ✅ | - | Not empty | - |
| Số ĐT | Phone | Text (15) | ✅ | - | 10 digits | - |
| _[Add fields]_ | _[...]_ | _[...]_ | _[...]_ | _[...]_ | _[...]_ | _[...]_ |

**Relationships:**
- _[e.g., Customer has many Bookings]_
- _[e.g., Booking belongs to one Customer]_
- _[e.g., Booking has many Services]_

#### 🎨 UI/UX Patterns

Describe the design patterns used:

- **Layout:** _[Grid/List/Card/Split-pane/etc.]_
- **Navigation:** _[Sidebar/Top menu/Breadcrumb/Tabs]_
- **Color scheme:** _[Primary colors observed]_
- **Typography:** _[Font sizes, hierarchy]_
- **Spacing:** _[Tight/Normal/Generous]_
- **Responsiveness:** _[Mobile-friendly hints?]_
- **Accessibility:** _[Any a11y features visible?]_

#### 🏢 IVY Spa Customization Notes

How should this screen be adapted for IVY Spa's luxury brand?

- **Design changes:** _[Tiffany Blue accents, Playfair headings, etc.]_
- **Feature additions:** _[What IVY needs that TR doesn't have]_
- **Feature removals:** _[What TR has that IVY doesn't need]_
- **UX improvements:** _[Better workflows, clearer labels, etc.]_
- **Branding:** _[Logo placement, color scheme, etc.]_

#### 💻 Technical Notes

- **API Endpoint (implied):** _[e.g., GET /api/customers]_
- **HTTP Methods:** _[GET/POST/PUT/DELETE for different actions]_
- **Query Parameters:** _[Pagination, sorting, filtering params]_
- **Request Payload:** _[Form data structure]_
- **Response Structure:** _[Expected JSON structure]_
- **Real-time Updates:** _[WebSocket/polling for live data?]_
- **File Upload:** _[Image uploads, document uploads?]_
- **Export Format:** _[Excel/PDF/CSV?]_

#### 📸 Screenshot Notes

- **Image Quality:** _[Clear/Blurry/Partial]_
- **Visible Area:** _[Full screen/Partial/Cropped]_
- **Special Elements:** _[Anything unique or interesting?]_
- **Questions/Clarifications Needed:** _[Anything unclear?]_

---

"@
    
    $folderNum++
}

# Add feature inventory section
$content += @"

## 📦 Feature Inventory (Consolidated)

**Instructions:** After analyzing all screens, consolidate all features here organized by category.

### 1. 📅 Booking & Appointment Management

| Feature Name | Screen # | Priority | Description | Status |
|-------------|----------|----------|-------------|--------|
| _[Feature]_ | Screen #X | P0 | _[Description]_ | 🔴 |

### 2. 💰 POS & Cashier

| Feature Name | Screen # | Priority | Description | Status |
|-------------|----------|----------|-------------|--------|
| _[Feature]_ | Screen #X | P0 | _[Description]_ | 🔴 |

### 3. 👥 CRM (Customer Management)

| Feature Name | Screen # | Priority | Description | Status |
|-------------|----------|----------|-------------|--------|
| _[Feature]_ | Screen #X | P0 | _[Description]_ | 🔴 |

### 4. 🛒 Inventory & Products

| Feature Name | Screen # | Priority | Description | Status |
|-------------|----------|----------|-------------|--------|
| _[Feature]_ | Screen #X | P0 | _[Description]_ | 🔴 |

### 5. 👔 Staff & HR Management

| Feature Name | Screen # | Priority | Description | Status |
|-------------|----------|----------|-------------|--------|
| _[Feature]_ | Screen #X | P0 | _[Description]_ | 🔴 |

### 6. 📊 Reports & Analytics

| Feature Name | Screen # | Priority | Description | Status |
|-------------|----------|----------|-------------|--------|
| _[Feature]_ | Screen #X | P0 | _[Description]_ | 🔴 |

### 7. 💳 Packages & Memberships

| Feature Name | Screen # | Priority | Description | Status |
|-------------|----------|----------|-------------|--------|
| _[Feature]_ | Screen #X | P0 | _[Description]_ | 🔴 |

### 8. 🏢 Multi-Branch Management

| Feature Name | Screen # | Priority | Description | Status |
|-------------|----------|----------|-------------|--------|
| _[Feature]_ | Screen #X | P0 | _[Description]_ | 🔴 |

### 9. ⚙️ Settings & Configuration

| Feature Name | Screen # | Priority | Description | Status |
|-------------|----------|----------|-------------|--------|
| _[Feature]_ | Screen #X | P0 | _[Description]_ | 🔴 |

### 10. 📱 Notifications & Communication

| Feature Name | Screen # | Priority | Description | Status |
|-------------|----------|----------|-------------|--------|
| _[Feature]_ | Screen #X | P0 | _[Description]_ | 🔴 |

---

## 🎨 UI Pattern Library

**Instructions:** Document all reusable UI patterns observed.

### Pattern 1: Data Table List View
- **Used in screens:** #1, #5, #8, etc.
- **Components:** Header, search, filters, table, pagination
- **Variations:** With/without images, with/without bulk actions
- **IVY customization:** _[How to adapt]_

### Pattern 2: Create/Edit Form
- **Used in screens:** #2, #6, #10, etc.
- **Components:** Form fields, validation, save/cancel buttons
- **Variations:** Modal vs full page, single-step vs wizard
- **IVY customization:** _[How to adapt]_

### Pattern 3: Dashboard/Analytics
- **Used in screens:** #3, #12, etc.
- **Components:** Metric cards, charts, date filters
- **Variations:** Revenue vs operational metrics
- **IVY customization:** _[How to adapt]_

_[Add more patterns as identified]_

---

## 🗄️ Data Model Summary

**Instructions:** After analyzing all screens, map out the complete data model.

### Entity Relationship Diagram (ERD)

``````
[Create a text-based ERD showing relationships between entities]

Customer (1) ──< (many) Booking
Booking (many) >──< (many) Service
Booking (1) ──< (1) Invoice
Staff (1) ──< (many) Booking
Branch (1) ──< (many) Booking
etc.
``````

### Complete Entity List

1. **Customer**
   - Fields: _[List all fields from all screens]_
   - Relationships: _[List relationships]_
   - Screens: _[Which screens use this entity]_

2. **Booking/Appointment**
   - Fields: _[List all fields]_
   - Relationships: _[List relationships]_
   - Screens: _[Which screens]_

3. **Service**
   - Fields: _[List all fields]_
   - Relationships: _[List relationships]_
   - Screens: _[Which screens]_

_[Continue for all entities]_

---

## ✅ Analysis Checklist

Use this to track your progress:

- [ ] All $($folders.Count) folders reviewed
- [ ] All screen names documented
- [ ] All Vietnamese text translated
- [ ] All UI components catalogued
- [ ] All features prioritized (P0/P1/P2/P3)
- [ ] All data fields mapped
- [ ] All user actions documented
- [ ] UI patterns identified and documented
- [ ] Data model outlined
- [ ] IVY customization notes added
- [ ] Technical implementation notes added
- [ ] Feature inventory consolidated
- [ ] Executive summary updated
- [ ] Main WEBAPP-REFERENCE-ANALYSIS.md file updated

---

## 🎯 Next Steps

After completing this analysis:

1. ✅ Review and validate all data
2. ✅ Update main WEBAPP-REFERENCE-ANALYSIS.md with consolidated findings
3. ✅ Create wireframes for IVY Spa based on patterns identified
4. ✅ Design database schema from data model
5. ✅ Write technical specification document
6. ✅ Estimate development time and cost
7. ✅ Create project roadmap and milestones
8. ✅ Present findings to stakeholders

---

**Document Status:** 🔴 In Progress  
**Last Updated:** $(Get-Date -Format "yyyy-MM-dd HH:mm")  
**Progress:** 0 / $($folders.Count) screens completed

"@

# Save the comprehensive analysis document
$content | Out-File -FilePath $outputFile -Encoding UTF8

Write-Host "✅ Comprehensive analysis document created!" -ForegroundColor Green
Write-Host ""
Write-Host "📄 File: $outputFile" -ForegroundColor Cyan
Write-Host "📊 Total screens to analyze: $($folders.Count)" -ForegroundColor Cyan
Write-Host ""
Write-Host "🎯 Next Steps:" -ForegroundColor Yellow
Write-Host "   1. Open the analysis document in VS Code:" -ForegroundColor White
Write-Host "      code '$outputFile'" -ForegroundColor Green
Write-Host ""
Write-Host "   2. Run the batch viewer to open screenshots:" -ForegroundColor White
Write-Host "      .\batch-view-screenshots.ps1 -StartFolder 1" -ForegroundColor Green
Write-Host ""
Write-Host "   3. Fill in each screen section as you review the screenshots" -ForegroundColor White
Write-Host ""
Write-Host "💡 Tips:" -ForegroundColor Yellow
Write-Host "   • Work folder by folder (5-10 at a time)" -ForegroundColor Gray
Write-Host "   • Use Ctrl+F to find sections quickly" -ForegroundColor Gray
Write-Host "   • Mark 🟢 when each screen is complete" -ForegroundColor Gray
Write-Host "   • Update summary section periodically" -ForegroundColor Gray
Write-Host ""

# Open the file in VS Code
code $outputFile

Write-Host "═══════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "    DOCUMENT GENERATED SUCCESSFULLY!" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

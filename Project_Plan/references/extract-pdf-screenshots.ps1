# PDF Screenshot Analysis Script for TR Spa Group WebApp
# This script helps analyze 33 PDF screenshots to identify features

param(
    [string]$SourcePath = "c:\Khach hang\IVY spa\ideas\ref\WEBAPP - Management",
    [string]$OutputPath = "c:\Khach hang\IVY spa\Project_Plan\references\WEBAPP-REFERENCE-ANALYSIS.md"
)

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "TR Spa WebApp Feature Analysis Tool" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Get all PDF files
$pdfFiles = Get-ChildItem "$SourcePath\*.pdf" | Sort-Object LastWriteTime
$totalFiles = $pdfFiles.Count

Write-Host "Found $totalFiles PDF screenshot files" -ForegroundColor Green
Write-Host ""

# File size analysis can give hints about content
Write-Host "File Size Analysis (larger files = more complex screens):" -ForegroundColor Yellow
$pdfFiles | Group-Object { 
    if ($_.Length -lt 1500000) { "Simple (<1.5MB)" }
    elseif ($_.Length -lt 3000000) { "Medium (1.5-3MB)" }
    else { "Complex (>3MB)" }
} | Select-Object Name, Count | Format-Table -AutoSize

Write-Host ""
Write-Host "NEXT STEPS FOR MANUAL ANALYSIS:" -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan
Write-Host "1. Open each PDF file in Adobe Reader or browser"
Write-Host "2. For each screenshot, identify:"
Write-Host "   - Screen title/heading (Vietnamese)"
Write-Host "   - Main feature category (POS, Booking, CRM, etc.)"
Write-Host "   - UI components (tables, forms, charts, filters)"
Write-Host "   - Key actions/buttons available"
Write-Host "   - Data fields visible"
Write-Host ""
Write-Host "3. Use the generated template to document findings"
Write-Host ""

# Create analysis template
$template = @"
# TR Spa Group WebApp - Reference Analysis
**Analysis Date:** $(Get-Date -Format 'yyyy-MM-dd')  
**Total Screenshots Analyzed:** $totalFiles PDF files  
**Source:** TR Spa Group Management System (https://spa.trspagroup.apps.inail.vn)  
**Analyzed By:** [Your Name]

---

## 📊 Executive Summary

- **Total Screens Analyzed:** $totalFiles
- **Total Features Identified:** [TO BE COUNTED]
- **Feature Categories:** 8-12 major categories expected
- **UI Patterns Observed:** [TO BE LISTED]
- **Technical Complexity:** Medium to High (based on file sizes)

---

## 🗂️ PDF File Inventory

| # | Filename | Size (MB) | Complexity | Notes |
|---|----------|-----------|------------|-------|
"@

$index = 1
foreach ($pdf in $pdfFiles) {
    $sizeMB = [math]::Round($pdf.Length / 1MB, 2)
    $complexity = if ($sizeMB -lt 1.5) { "Simple" } elseif ($sizeMB -lt 3) { "Medium" } else { "Complex" }
    $template += "`n| $index | ``$($pdf.Name)`` | $sizeMB | $complexity | [Screen name here] |"
    $index++
}

$template += @"


---

## 📋 Feature Breakdown by Category

### 1. 📅 **Booking & Appointment Management** (P0 - Critical)

#### Features Identified:
- [ ] **Lịch hẹn (Appointment Calendar)**
  - Screen: [PDF filename]
  - UI Pattern: Calendar view (day/week/month)
  - Functions: Create, view, edit, cancel appointments
  - Fields: Customer name, service, staff, time slot, status
  - Priority: P0

- [ ] **Đặt lịch mới (New Booking)**
  - Screen: [PDF filename]
  - UI Pattern: Multi-step form / Modal dialog
  - Functions: Select customer, service, staff, time, add notes
  - Validation: Time conflict checking, staff availability
  - Priority: P0

- [ ] **Quản lý phòng (Room Management)**
  - Screen: [PDF filename]
  - UI Pattern: Grid layout with status indicators
  - Functions: Assign room to appointment, track room status
  - Priority: P1

#### UI/UX Patterns:
- Drag-and-drop calendar interface
- Color-coded appointment status
- Quick action buttons (edit/cancel/reschedule)
- Real-time availability display

---

### 2. 💰 **Point of Sale (POS) & Cashier** (P0 - Critical)

#### Features Identified:
- [ ] **Thu ngân (Cashier/Checkout)**
  - Screen: [PDF filename]
  - UI Pattern: Split-screen (items + payment)
  - Functions: Add services, apply discounts, process payment
  - Payment methods: Cash, card, e-wallet, combo packages
  - Priority: P0

- [ ] **Hóa đơn (Invoice/Receipt)**
  - Screen: [PDF filename]
  - UI Pattern: Printable document layout
  - Functions: Generate, print, email receipt
  - Data: Itemized list, taxes, discounts, payment info
  - Priority: P0

- [ ] **Combo & Package Sales**
  - Screen: [PDF filename]
  - UI Pattern: Package card selection
  - Functions: Sell combo, track remaining sessions
  - Priority: P1

#### UI/UX Patterns:
- Quick service search/filter
- Barcode/QR code scanner integration
- Multiple payment method tabs
- Receipt preview before printing

---

### 3. 👥 **Customer Relationship Management (CRM)** (P0 - Critical)

#### Features Identified:
- [ ] **Danh sách khách hàng (Customer List)**
  - Screen: [PDF filename]
  - UI Pattern: Sortable data table with filters
  - Functions: Search, filter, view details, export
  - Columns: Name, phone, email, membership, last visit, total spent
  - Priority: P0

- [ ] **Hồ sơ khách hàng (Customer Profile)**
  - Screen: [PDF filename]
  - UI Pattern: Tabbed interface (Info/History/Packages/Notes)
  - Data: Personal info, booking history, treatment history, preferences
  - Priority: P0

- [ ] **Lịch sử điều trị (Treatment History)**
  - Screen: [PDF filename]
  - UI Pattern: Timeline view
  - Functions: Record treatment notes, upload photos, track progress
  - Priority: P1

- [ ] **Membership & Loyalty**
  - Screen: [PDF filename]
  - UI Pattern: Tier badges and points display
  - Functions: Assign membership tier, track points, apply rewards
  - Priority: P1

#### UI/UX Patterns:
- Advanced search with multiple filters
- Customer segmentation tags
- Quick add/edit customer modal
- Export to Excel/CSV

---

### 4. 🛒 **Inventory & Product Management** (P1 - Important)

#### Features Identified:
- [ ] **Kho hàng (Inventory Stock)**
  - Screen: [PDF filename]
  - UI Pattern: Table with stock level indicators
  - Functions: View stock, add/remove items, set reorder levels
  - Alerts: Low stock warnings
  - Priority: P1

- [ ] **Sản phẩm (Products/Services)**
  - Screen: [PDF filename]
  - UI Pattern: Grid or list view with images
  - Functions: Add, edit, delete products/services
  - Fields: Name, category, price, cost, stock, description
  - Priority: P1

- [ ] **Nhập kho (Stock In)**
  - Screen: [PDF filename]
  - UI Pattern: Form with item selection
  - Functions: Record new stock, supplier info, cost
  - Priority: P2

- [ ] **Xuất kho (Stock Out)**
  - Screen: [PDF filename]
  - UI Pattern: Form with reason selection
  - Functions: Record stock removal, reason (sale/waste/transfer)
  - Priority: P2

#### UI/UX Patterns:
- Color-coded stock levels (red/yellow/green)
- Barcode scanning for quick entry
- Batch import from Excel
- Category-based filtering

---

### 5. 👔 **Staff & HR Management** (P1 - Important)

#### Features Identified:
- [ ] **Nhân viên (Staff List)**
  - Screen: [PDF filename]
  - UI Pattern: Data table with photos
  - Functions: Add, edit, deactivate staff
  - Fields: Name, role, phone, email, branch, status
  - Priority: P1

- [ ] **Lịch làm việc (Staff Schedule)**
  - Screen: [PDF filename]
  - UI Pattern: Weekly calendar grid
  - Functions: Assign shifts, track working hours
  - Priority: P1

- [ ] **Chấm công (Attendance)**
  - Screen: [PDF filename]
  - UI Pattern: Daily attendance table
  - Functions: Clock in/out, track late/absent
  - Priority: P2

- [ ] **Hoa hồng (Commission)**
  - Screen: [PDF filename]
  - UI Pattern: Report table with calculations
  - Functions: Calculate commission based on sales/services
  - Priority: P1

#### UI/UX Patterns:
- Role-based access control indicators
- Staff performance metrics
- Photo upload for staff profiles
- Export to payroll system

---

### 6. 📊 **Reports & Analytics** (P1 - Important)

#### Features Identified:
- [ ] **Báo cáo doanh thu (Revenue Report)**
  - Screen: [PDF filename]
  - UI Pattern: Charts (line/bar) + summary cards
  - Metrics: Daily/weekly/monthly revenue, comparison to previous period
  - Priority: P1

- [ ] **Báo cáo dịch vụ (Service Report)**
  - Screen: [PDF filename]
  - UI Pattern: Table with charts
  - Metrics: Most popular services, service revenue breakdown
  - Priority: P1

- [ ] **Báo cáo khách hàng (Customer Report)**
  - Screen: [PDF filename]
  - UI Pattern: Charts + tables
  - Metrics: New customers, returning customers, customer lifetime value
  - Priority: P2

- [ ] **Báo cáo nhân viên (Staff Report)**
  - Screen: [PDF filename]
  - UI Pattern: Performance dashboard
  - Metrics: Services performed, revenue generated, customer ratings
  - Priority: P2

- [ ] **Báo cáo kho (Inventory Report)**
  - Screen: [PDF filename]
  - UI Pattern: Stock movement table
  - Metrics: Stock in/out, current value, wastage
  - Priority: P2

#### UI/UX Patterns:
- Date range picker (custom + presets)
- Export to PDF/Excel
- Interactive charts (hover for details)
- Comparison mode (vs. previous period)

---

### 7. 💳 **Package & Membership Management** (P1 - Important)

#### Features Identified:
- [ ] **Quản lý combo (Package Management)**
  - Screen: [PDF filename]
  - UI Pattern: Card layout with package details
  - Functions: Create combo, set price, define included services
  - Priority: P1

- [ ] **Thẻ liệu trình (Treatment Packages)**
  - Screen: [PDF filename]
  - UI Pattern: Table showing active packages
  - Functions: Sell package, track usage, extend validity
  - Fields: Package name, sessions total/used, expiry, status
  - Priority: P1

- [ ] **Lịch sử sử dụng (Usage History)**
  - Screen: [PDF filename]
  - UI Pattern: Timeline or table
  - Functions: View package session history
  - Priority: P2

#### UI/UX Patterns:
- Progress bars for package usage
- Expiry date warnings
- Quick package renewal action

---

### 8. 🏢 **Multi-Branch Management** (P2 - Nice to Have)

#### Features Identified:
- [ ] **Chi nhánh (Branch List)**
  - Screen: [PDF filename]
  - UI Pattern: Card or table layout
  - Functions: Add, edit branch info
  - Fields: Name, address, phone, manager
  - Priority: P2

- [ ] **Chuyển chi nhánh (Branch Transfer)**
  - Screen: [PDF filename]
  - UI Pattern: Transfer form
  - Functions: Transfer booking, stock, staff between branches
  - Priority: P3

#### UI/UX Patterns:
- Branch selector dropdown (global)
- Branch-specific data filtering

---

### 9. ⚙️ **Settings & Configuration** (P2 - Nice to Have)

#### Features Identified:
- [ ] **Cài đặt dịch vụ (Service Settings)**
  - Screen: [PDF filename]
  - Functions: Manage service categories, pricing rules
  - Priority: P2

- [ ] **Cài đặt hệ thống (System Settings)**
  - Screen: [PDF filename]
  - Functions: Business hours, tax rates, notification preferences
  - Priority: P2

- [ ] **Phân quyền (User Permissions)**
  - Screen: [PDF filename]
  - UI Pattern: Role-based access matrix
  - Functions: Define roles, assign permissions
  - Priority: P2

#### UI/UX Patterns:
- Tabbed settings interface
- Permission checkboxes by module
- Reset to default option

---

### 10. 📱 **Notifications & Communication** (P2 - Nice to Have)

#### Features Identified:
- [ ] **SMS/Email Marketing**
  - Screen: [PDF filename]
  - UI Pattern: Campaign creation form
  - Functions: Send promotional messages, appointment reminders
  - Priority: P2

- [ ] **Thông báo (Notifications)**
  - Screen: [PDF filename]
  - UI Pattern: Notification bell + dropdown list
  - Functions: Alert for new bookings, cancellations, low stock
  - Priority: P2

#### UI/UX Patterns:
- Badge count on notification icon
- Mark as read functionality
- Notification preferences per user

---

## 🎨 UI/UX Patterns Observed

### Layout Patterns
- **Sidebar Navigation:** Left sidebar with collapsible menu items
- **Top Bar:** Logo, branch selector, notifications, user profile
- **Breadcrumbs:** For navigation tracking
- **Dashboard Cards:** Summary metrics with icons and colors

### Data Display Patterns
- **Data Tables:** 
  - Sortable columns
  - Pagination (10/20/50/100 items per page)
  - Bulk actions (select multiple rows)
  - Column visibility toggle
  - Export button (Excel/PDF)

- **Forms:**
  - Labeled input fields
  - Required field indicators (*)
  - Inline validation
  - Save/Cancel buttons
  - Multi-step wizards for complex flows

- **Modals:**
  - Quick actions (add customer, add booking)
  - Confirmation dialogs
  - Detail views

### Chart Types
- Line charts (revenue trends)
- Bar charts (service comparison)
- Pie charts (category breakdown)
- Area charts (cumulative metrics)

### Color Coding
- **Status indicators:**
  - Green: Active/Completed/In Stock
  - Yellow: Pending/Warning/Low Stock
  - Red: Cancelled/Overdue/Out of Stock
  - Blue: Confirmed/In Progress

### Responsive Design
- Tablet-optimized (iPad usage common in spas)
- Mobile views for staff checking schedules

---

## 💻 Technical Requirements Implied

### Frontend Stack
- **Framework:** React, Vue.js, or Angular (modern SPA)
- **UI Library:** Ant Design, Material-UI, or custom component library
- **Charts:** Chart.js, Recharts, or D3.js
- **Calendar:** FullCalendar or custom implementation
- **Date Picker:** Date range picker with presets
- **Form Handling:** Formik, React Hook Form

### Backend Requirements
- **API Architecture:** RESTful API or GraphQL
- **Authentication:** JWT-based, role-based access control (RBAC)
- **Database:** PostgreSQL or MySQL (relational data)
- **Real-time Updates:** WebSockets for live booking updates
- **File Storage:** Cloud storage for customer photos, invoices

### Integrations Needed
- **Payment Gateway:** Momo, VNPay, ZaloPay, bank cards
- **SMS Gateway:** For appointment reminders and marketing
- **Email Service:** SMTP or SendGrid for receipts and notifications
- **Barcode Scanner:** For product/package scanning
- **Printer Integration:** For invoice/receipt printing

### Security & Compliance
- **Data Encryption:** SSL/TLS, encrypted customer data
- **Audit Logs:** Track all data changes
- **Backup Strategy:** Daily automated backups
- **User Permissions:** Granular role-based permissions

### Performance Requirements
- **Response Time:** < 2 seconds for most operations
- **Concurrent Users:** Support 50-100 simultaneous users
- **Data Retention:** 3-5 years of historical data
- **Scalability:** Multi-branch, multi-location support

---

## 🎯 Recommendations for IVY Spa WebApp

### Phase 1: Core MVP (P0 Features - 3-4 months)
1. **Customer Management (CRM)**
   - Customer list with search/filter
   - Customer profile with booking history
   - Quick add customer

2. **Booking System**
   - Calendar view (day/week/month)
   - Create/edit/cancel bookings
   - Staff assignment
   - Service selection

3. **Point of Sale (POS)**
   - Checkout interface
   - Invoice generation
   - Payment processing (cash/card)
   - Basic reporting

4. **Staff Management**
   - Staff list
   - Basic schedule management
   - Service assignment

### Phase 2: Business Enhancement (P1 Features - 2-3 months)
5. **Inventory Management**
   - Product/service catalog
   - Stock tracking
   - Low stock alerts

6. **Package Management**
   - Create combo packages
   - Sell and track package usage
   - Session management

7. **Advanced Reports**
   - Revenue reports with charts
   - Service performance
   - Customer analytics
   - Staff performance

8. **Commission Tracking**
   - Automatic commission calculation
   - Staff earnings report

### Phase 3: Growth Features (P2-P3 Features - 2-3 months)
9. **Marketing & Communication**
   - SMS/Email campaigns
   - Appointment reminders
   - Customer notifications

10. **Multi-Branch Support**
    - Branch management
    - Inter-branch transfers
    - Consolidated reporting

11. **Advanced CRM**
    - Customer segmentation
    - Loyalty programs
    - Treatment tracking with photos

12. **System Configuration**
    - Advanced settings
    - Custom fields
    - Integration setup

### Design Principles for IVY Spa
- **Luxury Feel:** Follow Tiffany & Co. design language from website
- **Color Palette:** 
  - Primary: #0ABAB5 (Tiffany Blue) - for accents only
  - Background: #FFFAFB (Ivory/White)
  - Text: #2B2C28 (Deep charcoal)
  - Gold: #BF9850 - for premium features
- **Typography:**
  - Headings: Playfair
  - UI: Montserrat
  - Body: Futura (light weights only)
- **White Space:** Generous padding, clean layouts
- **Accessibility:** WCAG AA compliance
- **Responsive:** Tablet-first (spa staff use iPads)

### Technology Recommendations
- **Frontend:** React + TypeScript + Ant Design (customized for IVY brand)
- **Backend:** Node.js + Express + PostgreSQL
- **Hosting:** AWS or Google Cloud (Vietnam region)
- **Mobile:** Progressive Web App (PWA) for offline capability

---

## 📸 Screenshot Analysis Checklist

Use this checklist when reviewing each PDF:

### For Each Screenshot:
- [ ] Screenshot #: ____
- [ ] PDF Filename: ____________________
- [ ] Screen Title (Vietnamese): ____________________
- [ ] Screen Title (English): ____________________
- [ ] Main Category: 
  - [ ] Booking  [ ] POS  [ ] CRM  [ ] Inventory  
  - [ ] Staff  [ ] Reports  [ ] Settings  [ ] Other: _______
- [ ] UI Components Visible:
  - [ ] Data Table  [ ] Form  [ ] Chart  [ ] Calendar  
  - [ ] Modal  [ ] Cards  [ ] Filters  [ ] Search Bar
- [ ] Key Actions/Buttons: ____________________
- [ ] Data Fields Shown: ____________________
- [ ] Notable Features: ____________________
- [ ] Priority (P0/P1/P2/P3): ____
- [ ] Notes: ____________________

---

## 📝 Next Steps

1. **Manual PDF Review:** Open each PDF and fill in the checklist above
2. **Feature Counting:** Tally total unique features identified
3. **Wireframe Creation:** Create wireframes for IVY Spa based on insights
4. **Database Schema:** Design data model based on features needed
5. **API Specification:** Define API endpoints for each feature
6. **Development Roadmap:** Prioritize features by business value and complexity
7. **Budget Estimation:** Calculate development cost and timeline

---

## 📎 Appendix

### PDF File Quick Reference
"@

# Add a mapping guide for quick lookup
$template += "`n`n| Screen Category | Likely PDFs | Est. Count |"
$template += "`n|-----------------|-------------|------------|"
$template += "`n| Booking/Calendar | [List filenames] | ? |"
$template += "`n| POS/Cashier | [List filenames] | ? |"
$template += "`n| Customer List | [List filenames] | ? |"
$template += "`n| Inventory | [List filenames] | ? |"
$template += "`n| Staff | [List filenames] | ? |"
$template += "`n| Reports | [List filenames] | ? |"
$template += "`n| Settings | [List filenames] | ? |"

$template += @"


### Assumptions Made
- Language: Vietnamese UI with English translations needed
- Target Users: Spa staff (receptionists, therapists, managers, admin)
- Scale: 1-5 branches, 10-50 staff, 1000-10000 customers
- Based on TR Spa Group system architecture observed

---

**Document Version:** 1.0 (Template)  
**Last Updated:** $(Get-Date -Format 'yyyy-MM-dd HH:mm')  
**Status:** 🔴 AWAITING MANUAL PDF ANALYSIS  

---

*To complete this analysis, manually review each PDF screenshot and fill in the [TO BE FILLED] sections above.*
"@

# Save template
$template | Out-File -FilePath $OutputPath -Encoding UTF8 -Force

Write-Host "✅ Template created successfully!" -ForegroundColor Green
Write-Host "   Location: $OutputPath" -ForegroundColor Gray
Write-Host ""
Write-Host "Open the template and start manual PDF analysis." -ForegroundColor Cyan
Write-Host ""
Write-Host "TIP: Use two monitors - PDFs on one, template on the other!" -ForegroundColor Yellow

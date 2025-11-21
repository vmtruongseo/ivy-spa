# Batch Screenshot Viewer for TR Spa WebApp Analysis
# Opens all screenshots from a folder for easy review

param(
    [int]$StartFolder = 1,
    [int]$ImagesPerBatch = 5,
    [switch]$GenerateTemplate
)

$baseDir = "c:\Khach hang\IVY spa\ideas\ref\WEBAPP - Management\pdf24_convertPdfTo"
$folders = Get-ChildItem -Path $baseDir -Directory | Sort-Object Name

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "    TR SPA WEBAPP - BATCH SCREENSHOT VIEWER" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""
Write-Host "📁 Total Folders: $($folders.Count)" -ForegroundColor Green
Write-Host "🖼️  Starting from folder: $StartFolder" -ForegroundColor Green
Write-Host "📊 Images per batch: $ImagesPerBatch" -ForegroundColor Green
Write-Host ""

# Generate analysis template file
if ($GenerateTemplate) {
    $templateContent = @"
# TR Spa WebApp Screenshot Analysis - Manual Review
**Date:** $(Get-Date -Format "yyyy-MM-dd")
**Reviewer:** [Your Name]

---

## Analysis Template

Copy this template for each screen you review:

``````markdown
### Screen #X: [English Name]

**PDF Folder:** ``[folder-name]``  
**Vietnamese Title:** [Tiêu đề tiếng Việt]  
**English Translation:** [English Translation]  
**URL Path:** [/path/to/screen]  
**Category:** [Booking/POS/CRM/Inventory/Staff/Reports/Packages/Settings/Multi-branch/Other]  
**Priority:** [P0/P1/P2/P3]  
**Images:** [X pages]

#### UI Components
- [ ] Data Table - Columns: [list columns]
- [ ] Search Bar - Position: [top-right/sidebar/etc]
- [ ] Filters - Types: [dropdown/date/text/etc]
- [ ] Buttons - Actions: [list buttons]
- [ ] Forms - Fields: [list fields]
- [ ] Charts - Types: [bar/line/pie/area]
- [ ] Cards/Metrics - Data: [list metrics]
- [ ] Modal/Dialog - Purpose: [what it does]
- [ ] Tabs - Sections: [list tabs]
- [ ] Pagination - Position: [bottom/top]

#### Vietnamese Text Observed
- **Screen Title:** [Danh sách...]
- **Buttons:** [Thêm mới, Sửa, Xóa, etc.]
- **Table Headers:** [STT, Tên, Số ĐT, etc.]
- **Form Labels:** [field labels]
- **Status Labels:** [Đang xử lý, Hoàn thành, etc.]

#### English Translations
- **Screen Title:** [Customer List...]
- **Buttons:** [Add New, Edit, Delete, etc.]
- **Table Headers:** [#, Name, Phone, etc.]
- **Form Labels:** [field labels]
- **Status Labels:** [Processing, Completed, etc.]

#### Features Identified
1. [Feature name] - [Description]
2. [Feature name] - [Description]
3. [Feature name] - [Description]

#### User Actions Available
- **Add New:** Opens [form/modal] to create new [customer/booking/etc]
- **Edit:** Modifies existing record
- **Delete:** Removes record (may have confirmation)
- **Export:** Downloads data as [Excel/PDF/CSV]
- **Filter:** Filters by [criteria]
- **Search:** Searches by [field]
- **Print:** Prints current view

#### Business Logic Observed
- Required fields: [list]
- Validation rules: [describe]
- Calculations: [formulas visible]
- Workflow: [status transitions]
- Permissions: [role-based access hints]

#### Data Model Implied
**Entity:** [Customer/Booking/Service/etc]  
**Fields:**
| Field Name (VN) | Field Name (EN) | Type | Required | Notes |
|----------------|----------------|------|----------|-------|
| Mã KH | Customer ID | Auto | ✅ | Auto-generated |
| Tên KH | Customer Name | Text | ✅ | Max 100 chars |
| Số ĐT | Phone | Text | ✅ | 10 digits |
| Email | Email | Email | ❌ | Optional |
| ... | ... | ... | ... | ... |

#### IVY Spa Customization Notes
- **Design:** [How to adapt to IVY luxury aesthetic]
- **Branding:** [Color scheme, fonts to use]
- **Features:** [Add/remove/modify for IVY needs]
- **UX:** [User experience improvements]

#### Technical Notes
- **API Endpoint:** [Implied endpoint like /api/customers]
- **HTTP Method:** [GET/POST/PUT/DELETE]
- **Pagination:** [Yes/No, items per page]
- **Sorting:** [Sortable columns]
- **Real-time:** [WebSocket updates?]

---
``````

"@
    
    $templateFile = "c:\Khach hang\IVY spa\Project_Plan\references\SCREENSHOT-ANALYSIS-TEMPLATE.md"
    $templateContent | Out-File -FilePath $templateFile -Encoding UTF8
    Write-Host "✅ Analysis template created: $templateFile" -ForegroundColor Green
    Write-Host ""
    code $templateFile
}

# Create folder mapping document
$mappingContent = @"
# TR Spa WebApp - PDF Folder to Screenshot Mapping
**Generated:** $(Get-Date -Format "yyyy-MM-dd HH:mm")

This document maps each PDF folder to its screenshots for systematic review.

---

## Folder Inventory

"@

$folderIndex = 1
foreach ($folder in $folders) {
    $jpgFiles = Get-ChildItem -Path $folder.FullName -Filter "*.jpg" | Sort-Object Name
    $imageCount = $jpgFiles.Count
    
    $mappingContent += @"

### Folder #$folderIndex - $($folder.Name)
**Path:** ``$($folder.FullName)``  
**Total Images:** $imageCount JPG(s)  
**Images:**
"@
    
    foreach ($jpg in $jpgFiles) {
        $mappingContent += "`n- $($jpg.Name)"
    }
    
    $mappingContent += @"

**Status:** [ ] Not Reviewed | [ ] In Progress | [ ] Complete  
**Screen Name:** _[To be filled after review]_  
**Category:** _[To be filled]_  
**Priority:** _[To be filled]_  

---

"@
    
    $folderIndex++
}

# Save mapping file
$mappingFile = "c:\Khach hang\IVY spa\Project_Plan\references\PDF-FOLDER-MAPPING.md"
$mappingContent | Out-File -FilePath $mappingFile -Encoding UTF8

Write-Host "✅ Folder mapping created: $mappingFile" -ForegroundColor Green
Write-Host ""

# Batch view images
Write-Host "─────────────────────────────────────────────────────────" -ForegroundColor Yellow
Write-Host "Opening screenshots in batches of $ImagesPerBatch..." -ForegroundColor Yellow
Write-Host "Press Ctrl+C to stop at any time" -ForegroundColor Yellow
Write-Host "─────────────────────────────────────────────────────────" -ForegroundColor Yellow
Write-Host ""

$currentFolder = $StartFolder
$processedFolders = 0

while ($currentFolder -le $folders.Count) {
    $folder = $folders[$currentFolder - 1]
    $jpgFiles = Get-ChildItem -Path $folder.FullName -Filter "*.jpg" | Sort-Object Name
    
    Write-Host ""
    Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Magenta
    Write-Host "  FOLDER $currentFolder / $($folders.Count)" -ForegroundColor Magenta
    Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Magenta
    Write-Host ""
    Write-Host "📂 Folder: $($folder.Name)" -ForegroundColor Cyan
    Write-Host "🖼️  Images: $($jpgFiles.Count)" -ForegroundColor Cyan
    Write-Host ""
    
    # Open images
    Write-Host "Opening images..." -ForegroundColor Green
    foreach ($jpg in $jpgFiles) {
        Write-Host "  • $($jpg.Name)" -ForegroundColor White
        Start-Process $jpg.FullName
        Start-Sleep -Milliseconds 300
    }
    
    Write-Host ""
    Write-Host "📝 Review the opened images and fill in the analysis template" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "🔍 Look for:" -ForegroundColor White
    Write-Host "   • Vietnamese screen title (top header)" -ForegroundColor Gray
    Write-Host "   • URL path (browser address bar if visible)" -ForegroundColor Gray
    Write-Host "   • Table column headers" -ForegroundColor Gray
    Write-Host "   • Button labels (Thêm mới, Sửa, Xóa, etc.)" -ForegroundColor Gray
    Write-Host "   • Form field labels" -ForegroundColor Gray
    Write-Host "   • Charts and metrics" -ForegroundColor Gray
    Write-Host "   • Status indicators" -ForegroundColor Gray
    Write-Host ""
    
    $processedFolders++
    
    # Pause for review
    Write-Host "─────────────────────────────────────────────────────────" -ForegroundColor Yellow
    $response = Read-Host "Continue to next folder? (Y/n/q to quit)"
    
    if ($response -eq "q") {
        Write-Host ""
        Write-Host "⚠️  Review paused at folder $currentFolder" -ForegroundColor Yellow
        Write-Host "   To resume: .\batch-view-screenshots.ps1 -StartFolder $($currentFolder + 1)" -ForegroundColor Cyan
        Write-Host ""
        break
    }
    
    if ($response -eq "n") {
        Write-Host "⏩ Skipping to next folder..." -ForegroundColor Yellow
    }
    
    $currentFolder++
}

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "    BATCH VIEWING COMPLETE" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""
Write-Host "📊 Folders Opened: $processedFolders / $($folders.Count)" -ForegroundColor Green
Write-Host ""
Write-Host "📁 Reference Files Created:" -ForegroundColor Yellow
Write-Host "   • $mappingFile" -ForegroundColor White
if ($GenerateTemplate) {
    Write-Host "   • $templateFile" -ForegroundColor White
}
Write-Host ""
Write-Host "🎯 Next Steps:" -ForegroundColor Yellow
Write-Host "   1. Review opened screenshots" -ForegroundColor White
Write-Host "   2. Fill in analysis template for each screen" -ForegroundColor White
Write-Host "   3. Update WEBAPP-REFERENCE-ANALYSIS.md with findings" -ForegroundColor White
Write-Host ""

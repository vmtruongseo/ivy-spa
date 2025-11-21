# TR Spa WebApp Screenshot Analysis Tool
# Systematically reviews all JPG screenshots and builds feature inventory

param(
    [switch]$AutoOpen,
    [switch]$GenerateReport
)

$baseDir = "c:\Khach hang\IVY spa\ideas\ref\WEBAPP - Management\pdf24_convertPdfTo"
$outputFile = "c:\Khach hang\IVY spa\Project_Plan\references\SCREENSHOT-ANALYSIS-RAW.md"

# Color scheme
$colors = @{
    Header = "Cyan"
    Success = "Green"
    Warning = "Yellow"
    Error = "Red"
    Info = "White"
    Highlight = "Magenta"
}

# Feature categories
$categories = @(
    "1. Booking & Appointments",
    "2. POS & Cashier",
    "3. CRM (Customer Management)",
    "4. Inventory & Products",
    "5. Staff & HR",
    "6. Reports & Analytics",
    "7. Packages & Memberships",
    "8. Multi-Branch Management",
    "9. Settings & Configuration",
    "10. Notifications & Communication"
)

# Vietnamese-English dictionary
$vnToEn = @{
    "Danh sách" = "List"
    "Thêm mới" = "Add New"
    "Sửa" = "Edit"
    "Xóa" = "Delete"
    "Tìm kiếm" = "Search"
    "Lọc" = "Filter"
    "Xuất Excel" = "Export Excel"
    "In" = "Print"
    "Hủy" = "Cancel"
    "Lưu" = "Save"
    "Khách hàng" = "Customer"
    "Dịch vụ" = "Service"
    "Sản phẩm" = "Product"
    "Nhân viên" = "Staff/Employee"
    "Lịch hẹn" = "Appointment"
    "Hóa đơn" = "Invoice"
    "Báo cáo" = "Report"
    "Kho hàng" = "Inventory"
    "Thu ngân" = "Cashier"
    "Chi nhánh" = "Branch"
    "Combo" = "Package"
    "Chấm công" = "Attendance"
    "Hoa hồng" = "Commission"
}

# Get all folders sorted
$folders = Get-ChildItem -Path $baseDir -Directory | Sort-Object Name

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════" -ForegroundColor $colors.Header
Write-Host "    TR SPA WEBAPP SCREENSHOT ANALYSIS TOOL" -ForegroundColor $colors.Header
Write-Host "═══════════════════════════════════════════════════════════════" -ForegroundColor $colors.Header
Write-Host ""
Write-Host "📁 Total Folders Found: $($folders.Count)" -ForegroundColor $colors.Success
Write-Host "📊 Analysis Mode: Interactive Review" -ForegroundColor $colors.Info
Write-Host ""

# Initialize analysis data structure
$analysisData = @()
$totalScreens = 0
$totalImages = 0

# Count total images
foreach ($folder in $folders) {
    $jpgFiles = Get-ChildItem -Path $folder.FullName -Filter "*.jpg" | Sort-Object Name
    $totalImages += $jpgFiles.Count
}

Write-Host "🖼️  Total JPG Images: $totalImages" -ForegroundColor $colors.Success
Write-Host ""
Write-Host "─────────────────────────────────────────────────────────────" -ForegroundColor $colors.Info
Write-Host ""

# Main analysis loop
$currentFolder = 1
foreach ($folder in $folders) {
    $folderName = $folder.Name
    $jpgFiles = Get-ChildItem -Path $folder.FullName -Filter "*.jpg" | Sort-Object Name
    $imageCount = $jpgFiles.Count
    
    Write-Host "📂 Folder $currentFolder/$($folders.Count): " -NoNewline -ForegroundColor $colors.Highlight
    Write-Host "$folderName" -ForegroundColor $colors.Info
    Write-Host "   Images: $imageCount JPG(s)" -ForegroundColor $colors.Info
    
    # Open all images in this folder
    if ($AutoOpen -or (Read-Host "   Open images? (Y/n)") -ne "n") {
        foreach ($jpg in $jpgFiles) {
            Write-Host "   Opening: $($jpg.Name)..." -ForegroundColor $colors.Success
            Start-Process $jpg.FullName
            Start-Sleep -Milliseconds 500
        }
        
        Write-Host ""
        Write-Host "──── SCREEN ANALYSIS INPUT ────" -ForegroundColor $colors.Warning
        Write-Host ""
        
        # Collect analysis data
        $screenName = Read-Host "   Vietnamese Screen Title"
        $englishName = Read-Host "   English Translation"
        $urlPath = Read-Host "   URL Path (if visible)"
        
        Write-Host ""
        Write-Host "   Select Category:" -ForegroundColor $colors.Info
        for ($i = 0; $i -lt $categories.Count; $i++) {
            Write-Host "   [$($i+1)] $($categories[$i])" -ForegroundColor $colors.Info
        }
        $categoryNum = Read-Host "   Enter number (1-10)"
        $category = $categories[[int]$categoryNum - 1]
        
        Write-Host ""
        $priority = Read-Host "   Priority (P0/P1/P2/P3)"
        
        Write-Host ""
        Write-Host "   UI Components (comma-separated):" -ForegroundColor $colors.Info
        Write-Host "   Options: Table, Form, Chart, Search, Filter, Buttons, Cards, Modal, Tabs" -ForegroundColor $colors.Info
        $uiComponents = Read-Host "   Components"
        
        Write-Host ""
        $tableColumns = Read-Host "   Table Columns (if any, comma-separated)"
        
        Write-Host ""
        $formFields = Read-Host "   Form Fields (if any, comma-separated)"
        
        Write-Host ""
        $buttons = Read-Host "   Buttons Visible (comma-separated)"
        
        Write-Host ""
        $features = Read-Host "   Key Features/Functions"
        
        Write-Host ""
        $notes = Read-Host "   Additional Notes"
        
        # Store analysis
        $analysisData += [PSCustomObject]@{
            FolderNumber = $currentFolder
            FolderName = $folderName
            ImageCount = $imageCount
            ScreenNameVN = $screenName
            ScreenNameEN = $englishName
            URLPath = $urlPath
            Category = $category
            Priority = $priority
            UIComponents = $uiComponents
            TableColumns = $tableColumns
            FormFields = $formFields
            Buttons = $buttons
            Features = $features
            Notes = $notes
        }
        
        $totalScreens++
        
        Write-Host ""
        Write-Host "✅ Analysis saved for folder $currentFolder" -ForegroundColor $colors.Success
        Write-Host ""
        Write-Host "─────────────────────────────────────────────────────────────" -ForegroundColor $colors.Info
        Write-Host ""
        
        # Ask if continue
        if ($currentFolder -lt $folders.Count) {
            $continue = Read-Host "Continue to next folder? (Y/n)"
            if ($continue -eq "n") {
                Write-Host "⚠️  Analysis paused. Progress saved." -ForegroundColor $colors.Warning
                break
            }
        }
    }
    
    $currentFolder++
}

# Generate raw analysis report
Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════" -ForegroundColor $colors.Header
Write-Host "    GENERATING RAW ANALYSIS REPORT" -ForegroundColor $colors.Header
Write-Host "═══════════════════════════════════════════════════════════════" -ForegroundColor $colors.Header
Write-Host ""

$reportContent = @"
# TR Spa WebApp - Raw Screenshot Analysis
**Analysis Date:** $(Get-Date -Format "yyyy-MM-dd HH:mm")  
**Total Folders Analyzed:** $totalScreens / $($folders.Count)  
**Total Images Reviewed:** $totalImages  

---

## 📊 Quick Summary

- **Screens Documented:** $totalScreens
- **Categories Covered:** $($analysisData | Select-Object -ExpandProperty Category -Unique | Measure-Object | Select-Object -ExpandProperty Count)
- **P0 Features:** $($analysisData | Where-Object {$_.Priority -eq "P0"} | Measure-Object | Select-Object -ExpandProperty Count)
- **P1 Features:** $($analysisData | Where-Object {$_.Priority -eq "P1"} | Measure-Object | Select-Object -ExpandProperty Count)
- **P2 Features:** $($analysisData | Where-Object {$_.Priority -eq "P2"} | Measure-Object | Select-Object -ExpandProperty Count)
- **P3 Features:** $($analysisData | Where-Object {$_.Priority -eq "P3"} | Measure-Object | Select-Object -ExpandProperty Count)

---

## 📋 Detailed Screen Analysis

"@

foreach ($screen in $analysisData) {
    $reportContent += @"

### Screen #$($screen.FolderNumber): $($screen.ScreenNameEN)

**PDF Folder:** ``$($screen.FolderName)``  
**Category:** $($screen.Category)  
**Priority:** $($screen.Priority)  
**Images:** $($screen.ImageCount) page(s)

#### Screen Details
- **Vietnamese Title:** $($screen.ScreenNameVN)
- **English Translation:** $($screen.ScreenNameEN)
- **URL Path:** $($screen.URLPath)

#### UI Components
- **Components:** $($screen.UIComponents)
- **Table Columns:** $($screen.TableColumns)
- **Form Fields:** $($screen.FormFields)
- **Buttons:** $($screen.Buttons)

#### Features & Functions
$($screen.Features)

#### Additional Notes
$($screen.Notes)

---

"@
}

# Category breakdown
$reportContent += @"

## 🗂️ Features by Category

"@

foreach ($cat in $categories) {
    $categoryScreens = $analysisData | Where-Object {$_.Category -eq $cat}
    if ($categoryScreens) {
        $reportContent += @"

### $cat
**Total Screens:** $($categoryScreens.Count)

"@
        foreach ($screen in $categoryScreens) {
            $reportContent += "- [$($screen.Priority)] **$($screen.ScreenNameEN)** - $($screen.Features)`n"
        }
        $reportContent += "`n"
    }
}

# Save report
$reportContent | Out-File -FilePath $outputFile -Encoding UTF8

Write-Host "✅ Raw analysis report saved to:" -ForegroundColor $colors.Success
Write-Host "   $outputFile" -ForegroundColor $colors.Info
Write-Host ""
Write-Host "📊 Analysis Statistics:" -ForegroundColor $colors.Highlight
Write-Host "   Total Screens Documented: $totalScreens" -ForegroundColor $colors.Info
Write-Host "   Total Images Reviewed: $totalImages" -ForegroundColor $colors.Info
Write-Host ""
Write-Host "🎯 Next Steps:" -ForegroundColor $colors.Warning
Write-Host "   1. Review the raw analysis file" -ForegroundColor $colors.Info
Write-Host "   2. Consolidate features into main WEBAPP-REFERENCE-ANALYSIS.md" -ForegroundColor $colors.Info
Write-Host "   3. Update feature counts and summaries" -ForegroundColor $colors.Info
Write-Host "   4. Create wireframes based on patterns identified" -ForegroundColor $colors.Info
Write-Host ""

# Open the report
if ($GenerateReport) {
    Write-Host "Opening report file..." -ForegroundColor $colors.Success
    code $outputFile
}

Write-Host "═══════════════════════════════════════════════════════════════" -ForegroundColor $colors.Header
Write-Host "    ANALYSIS COMPLETE!" -ForegroundColor $colors.Header
Write-Host "═══════════════════════════════════════════════════════════════" -ForegroundColor $colors.Header
Write-Host ""

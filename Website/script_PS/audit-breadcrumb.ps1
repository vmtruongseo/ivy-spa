# ============================================
# Comprehensive Breadcrumb Audit
# ============================================
$OutputEncoding = [System.Text.Encoding]::UTF8
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

Write-Host "`n============================================" -ForegroundColor Cyan
Write-Host "Breadcrumb Audit Report" -ForegroundColor Cyan
Write-Host "============================================`n" -ForegroundColor Cyan

function Test-BreadcrumbComplete {
    param(
        [string]$filePath
    )
    
    $content = Get-Content $filePath -Raw -Encoding UTF8
    
    $hasBreadcrumbDiv = $content -match '<div id="breadcrumb"></div>'
    $hasInitFunction = $content -match 'async function initBreadcrumb\(\)'
    $hasInitCall = $content -match 'initBreadcrumb\(\);'
    
    return @{
        HasDiv = $hasBreadcrumbDiv
        HasFunction = $hasInitFunction
        HasCall = $hasInitCall
        IsComplete = $hasBreadcrumbDiv -and $hasInitFunction -and $hasInitCall
    }
}

# ============================================
# 1. Main Pages
# ============================================
Write-Host "1. MAIN PAGES" -ForegroundColor Yellow
Write-Host "----------------------------------------" -ForegroundColor Gray

$mainPages = @(
    "about.html",
    "services.html",
    "blog.html",
    "blog-detail.html",
    "promotions.html",
    "reviews.html",
    "contact.html",
    "faq.html",
    "videos.html",
    "pricing.html",
    "locations.html"
)

$mainComplete = 0
$mainIncomplete = 0

foreach ($page in $mainPages) {
    if (Test-Path $page) {
        $result = Test-BreadcrumbComplete $page
        
        if ($result.IsComplete) {
            Write-Host "   [OK] $page" -ForegroundColor Green
            $mainComplete++
        } else {
            Write-Host "   [!] $page - Missing:" -ForegroundColor Red -NoNewline
            if (-not $result.HasDiv) { Write-Host " DIV" -ForegroundColor Red -NoNewline }
            if (-not $result.HasFunction) { Write-Host " FUNCTION" -ForegroundColor Red -NoNewline }
            if (-not $result.HasCall) { Write-Host " CALL" -ForegroundColor Red -NoNewline }
            Write-Host ""
            $mainIncomplete++
        }
    } else {
        Write-Host "   [-] $page (not found)" -ForegroundColor Gray
    }
}

Write-Host "   Complete: $mainComplete/$($mainPages.Count)" -ForegroundColor Cyan
Write-Host ""

# ============================================
# 2. Service Category Pages
# ============================================
Write-Host "2. SERVICE CATEGORY PAGES" -ForegroundColor Yellow
Write-Host "----------------------------------------" -ForegroundColor Gray

$categoryPages = @(
    "services/facial.html",
    "services/massage.html",
    "services/lashes.html",
    "services/pmu.html",
    "services/laser-hair-removal.html",
    "services/waxing.html",
    "services/packages.html",
    "services/body-treatment.html",
    "services/head-spa.html",
    "services/advanced-treatment.html",
    "services/medical-treatment.html",
    "services/anti-aging.html"
)

$categoryComplete = 0
$categoryIncomplete = 0

foreach ($page in $categoryPages) {
    if (Test-Path $page) {
        $result = Test-BreadcrumbComplete $page
        
        if ($result.IsComplete) {
            Write-Host "   [OK] $(Split-Path $page -Leaf)" -ForegroundColor Green
            $categoryComplete++
        } else {
            Write-Host "   [!] $(Split-Path $page -Leaf) - Missing:" -ForegroundColor Red -NoNewline
            if (-not $result.HasDiv) { Write-Host " DIV" -ForegroundColor Red -NoNewline }
            if (-not $result.HasFunction) { Write-Host " FUNCTION" -ForegroundColor Red -NoNewline }
            if (-not $result.HasCall) { Write-Host " CALL" -ForegroundColor Red -NoNewline }
            Write-Host ""
            $categoryIncomplete++
        }
    }
}

Write-Host "   Complete: $categoryComplete/$($categoryPages.Count)" -ForegroundColor Cyan
Write-Host ""

# ============================================
# 3. Service Detail Pages (Sample)
# ============================================
Write-Host "3. SERVICE DETAIL PAGES (Sample)" -ForegroundColor Yellow
Write-Host "----------------------------------------" -ForegroundColor Gray

$detailFiles = Get-ChildItem "services/*.html" | Where-Object { 
    $_.Name -notin @('facial.html', 'massage.html', 'lashes.html', 'pmu.html', 
                     'laser-hair-removal.html', 'waxing.html', 'packages.html', 
                     'body-treatment.html', 'head-spa.html', 'advanced-treatment.html',
                     'medical-treatment.html', 'anti-aging.html', '.html')
} | Select-Object -First 10

$detailComplete = 0
$detailIncomplete = 0

foreach ($file in $detailFiles) {
    $result = Test-BreadcrumbComplete $file.FullName
    
    if ($result.IsComplete) {
        Write-Host "   [OK] $($file.Name)" -ForegroundColor Green
        $detailComplete++
    } else {
        Write-Host "   [!] $($file.Name) - Missing:" -ForegroundColor Red -NoNewline
        if (-not $result.HasDiv) { Write-Host " DIV" -ForegroundColor Red -NoNewline }
        if (-not $result.HasFunction) { Write-Host " FUNCTION" -ForegroundColor Red -NoNewline }
        if (-not $result.HasCall) { Write-Host " CALL" -ForegroundColor Red -NoNewline }
        Write-Host ""
        $detailIncomplete++
    }
}

Write-Host "   Complete: $detailComplete/10 (sample)" -ForegroundColor Cyan

# ============================================
# Summary
# ============================================
Write-Host "`n============================================" -ForegroundColor Cyan
Write-Host "SUMMARY" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "Main Pages:     $mainComplete complete, $mainIncomplete incomplete" -ForegroundColor White
Write-Host "Category Pages: $categoryComplete complete, $categoryIncomplete incomplete" -ForegroundColor White
Write-Host "Detail Pages:   $detailComplete complete (sample of 10)" -ForegroundColor White
Write-Host "============================================`n" -ForegroundColor Cyan

# Fix Service Detail Pages - URLs and Paths
# This script fixes:
# 1. Breadcrumb links missing "services/" prefix
# 2. Category links in hero component

$servicesFolder = "C:\Khach hang\IVY spa\Website\services"
$excludeFiles = @("_service-detail-template.html", ".html", "*.md")
$categoryPages = @(
    "facial.html", "medical-treatment.html", "advanced-treatment.html", 
    "anti-aging.html", "head-spa.html", "body-treatment.html", 
    "massage.html", "pmu.html", "lashes.html", "packages.html", 
    "waxing.html", "laser-hair-removal.html", "medical-aesthetic.html", 
    "permanent-makeup.html", "facial-care.html", "skin-treatment.html", "body-care.html"
)

Write-Host "Starting to fix service detail page URLs..." -ForegroundColor Cyan

# Get all service detail HTML files (excluding category pages)
$serviceFiles = Get-ChildItem -Path $servicesFolder -Filter "*.html" | Where-Object {
    $_.Name -notin $excludeFiles -and 
    $_.Name -notin $categoryPages -and
    $_.Name -notlike "_*"
}

Write-Host "Found $($serviceFiles.Count) service detail files to process" -ForegroundColor Yellow

$fixedCount = 0
$errorCount = 0

foreach ($file in $serviceFiles) {
    try {
        Write-Host "`nProcessing: $($file.Name)" -ForegroundColor White
        
        $content = Get-Content -Path $file.FullName -Raw -Encoding UTF8
        $originalContent = $content
        $changed = $false
        
        # Fix 1: Breadcrumb category link - Add "services/" prefix
        # Pattern: <a href="facial.html" class="breadcrumb-link">
        # Replace: <a href="services/facial.html" class="breadcrumb-link">
        if ($content -match '<a href="([a-z-]+\.html)" class="breadcrumb-link">([^<]+)</a>\s*</li>\s*<li class="breadcrumb-item">\s*<span class="breadcrumb-separator') {
            $oldPattern = '<a href="([a-z-]+\.html)" class="breadcrumb-link">([^<]+)</a>'
            $newContent = $content -replace $oldPattern, '<a href="services/$1" class="breadcrumb-link">$2</a>'
            
            if ($newContent -ne $content) {
                $content = $newContent
                $changed = $true
                Write-Host "  ✓ Fixed breadcrumb category link" -ForegroundColor Green
            }
        }
        
        # Fix 2: Save if changed
        if ($changed) {
            Set-Content -Path $file.FullName -Value $content -Encoding UTF8 -NoNewline
            $fixedCount++
            Write-Host "  ✓ Saved: $($file.Name)" -ForegroundColor Green
        } else {
            Write-Host "  - No changes needed" -ForegroundColor Gray
        }
        
    } catch {
        $errorCount++
        Write-Host "  ✗ Error: $_" -ForegroundColor Red
    }
}

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "SUMMARY" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Total files processed: $($serviceFiles.Count)" -ForegroundColor White
Write-Host "Files fixed: $fixedCount" -ForegroundColor Green
Write-Host "Errors: $errorCount" -ForegroundColor $(if ($errorCount -gt 0) { "Red" } else { "Gray" })
Write-Host "========================================`n" -ForegroundColor Cyan

# Now fix the detail-hero.html component
Write-Host "Fixing detail-hero.html component..." -ForegroundColor Cyan

$heroFile = "C:\Khach hang\IVY spa\Website\components\services\detail-hero.html"

if (Test-Path $heroFile) {
    try {
        $heroContent = Get-Content -Path $heroFile -Raw -Encoding UTF8
        
        # Fix category link in JavaScript
        # Pattern: <a href="${categorySlug}.html">
        # Replace: <a href="services/${categorySlug}.html">
        $oldPattern = '<a href="\$\{categorySlug\}\.html">'
        $newPattern = '<a href="services/${categorySlug}.html">'
        
        if ($heroContent -match [regex]::Escape($oldPattern)) {
            $heroContent = $heroContent -replace [regex]::Escape($oldPattern), $newPattern
            Set-Content -Path $heroFile -Value $heroContent -Encoding UTF8 -NoNewline
            Write-Host "  ✓ Fixed category link in detail-hero.html" -ForegroundColor Green
        } else {
            Write-Host "  - detail-hero.html already correct or pattern not found" -ForegroundColor Gray
        }
    } catch {
        Write-Host "  ✗ Error fixing detail-hero.html: $_" -ForegroundColor Red
    }
} else {
    Write-Host "  ✗ detail-hero.html not found!" -ForegroundColor Red
}


Write-Host "`n✓ Script completed!" -ForegroundColor Green
Write-Host "Please test the pages in browser: http://localhost:8001/services/rf-cang-da.html`n" -ForegroundColor Yellow

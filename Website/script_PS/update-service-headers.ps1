# Update all service detail pages to use global-header-center.html
# This script replaces global-header.html with global-header-center.html

$serviceFiles = Get-ChildItem -Path "services" -Filter "*.html" -File

$totalFiles = $serviceFiles.Count
$updatedCount = 0
$skippedCount = 0

Write-Host "Found $totalFiles service HTML files" -ForegroundColor Cyan
Write-Host ""

foreach ($file in $serviceFiles) {
    $content = Get-Content $file.FullName -Raw -Encoding UTF8
    
    # Check if file uses old header
    if ($content -match "global-header\.html") {
        # Replace old header with new one
        $newContent = $content -replace "global-header\.html", "global-header-center.html"
        
        # Save file
        Set-Content -Path $file.FullName -Value $newContent -Encoding UTF8 -NoNewline
        
        Write-Host "✅ Updated: $($file.Name)" -ForegroundColor Green
        $updatedCount++
    }
    elseif ($content -match "global-header-center\.html") {
        Write-Host "⏭️  Already updated: $($file.Name)" -ForegroundColor Yellow
        $skippedCount++
    }
    else {
        Write-Host "⚠️  No header found: $($file.Name)" -ForegroundColor DarkYellow
        $skippedCount++
    }
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Summary:" -ForegroundColor White
Write-Host "  Total files:    $totalFiles" -ForegroundColor White
Write-Host "  Updated:        $updatedCount" -ForegroundColor Green
Write-Host "  Skipped:        $skippedCount" -ForegroundColor Yellow
Write-Host "========================================" -ForegroundColor Cyan

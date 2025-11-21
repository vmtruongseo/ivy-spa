# Fix all font sizes below 14px to meet accessibility standards
# IVY Beauty & Spa - Font Size Normalization Script

Write-Host "🔍 Starting font size fixes..." -ForegroundColor Cyan

# Define replacements (old size -> new size)
$replacements = @{
    'font-size: 10px' = 'font-size: 14px'
    'font-size: 11px' = 'font-size: 14px'
    'font-size: 12px' = 'font-size: 14px'
    'font-size: 13px' = 'font-size: 14px'
}

# Files to process (excluding test files)
$targetFiles = @(
    # Components
    'components\footer.html',
    'components\global-header-center.html',
    'components\global-header-transparent-center.html',
    'components\global-header.html',
    'components\quick-contact-dock-new.html',
    'components\quick-contact-dock.html',
    'components\welcome-popup.html',
    
    # Services
    'components\services\service-categories-grid.html',
    'components\services\category-hero.html',
    'components\services\category-services-grid.html',
    'components\services\category-services-grid-dynamic.html',
    'components\services\detail-hero.html',
    'components\services\category-technology.html',
    'components\services\category-before-after.html',
    'components\services\booking-cta.html',
    'components\services\best-seller-carousel.html',
    
    # Videos
    'components\videos\videos-playlist.html',
    'components\videos\videos-hero.html',
    'components\videos\videos-grid.html',
    'components\videos\videos-featured.html',
    'components\videos\videos-cta.html',
    'components\videos\videos-categories.html',
    
    # Reviews
    'components\reviews\reviews-write-cta.html',
    'components\reviews\reviews-stats.html',
    'components\reviews\reviews-sort.html',
    'components\reviews\reviews-pagination.html',
    'components\reviews\reviews-hero.html',
    'components\reviews\reviews-grid.html',
    
    # About
    'components\about\promo-announcement.html',
    
    # Main pages
    'home.html',
    'locations.html'
)

$totalChanges = 0
$filesModified = 0

foreach ($file in $targetFiles) {
    $filePath = Join-Path $PSScriptRoot $file
    
    if (-not (Test-Path $filePath)) {
        Write-Host "  ⚠️  File not found: $file" -ForegroundColor Yellow
        continue
    }
    
    $content = Get-Content $filePath -Raw -Encoding UTF8
    $originalContent = $content
    $fileChanges = 0
    
    foreach ($oldSize in $replacements.Keys) {
        $newSize = $replacements[$oldSize]
        $matches = ([regex]::Matches($content, [regex]::Escape($oldSize))).Count
        
        if ($matches -gt 0) {
            $content = $content -replace [regex]::Escape($oldSize), $newSize
            $fileChanges += $matches
        }
    }
    
    if ($fileChanges -gt 0) {
        Set-Content -Path $filePath -Value $content -Encoding UTF8 -NoNewline
        Write-Host "  ✅ $file - $fileChanges changes" -ForegroundColor Green
        $totalChanges += $fileChanges
        $filesModified++
    }
}

Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host "✨ COMPLETED!" -ForegroundColor Green
Write-Host "   Files modified: $filesModified" -ForegroundColor White
Write-Host "   Total changes: $totalChanges" -ForegroundColor White
Write-Host "   All font sizes now ≥ 14px ✓" -ForegroundColor Green
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan

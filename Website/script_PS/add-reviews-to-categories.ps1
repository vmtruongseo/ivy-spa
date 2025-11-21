# Add Reviews and Testimonials to Category Pages
# This script adds review preview and testimonials sections to all category pages

$categoryPages = @(
    "services/body-treatment.html",
    "services/facial.html",
    "services/head-spa.html",
    "services/laser-hair-removal.html",
    "services/lashes.html",
    "services/massage.html",
    "services/medical-treatment.html",
    "services/packages.html",
    "services/permanent-makeup.html",
    "services/pmu.html",
    "services/waxing.html"
)

$updatedCount = 0
$skippedCount = 0

foreach ($page in $categoryPages) {
    $filePath = "Website\$page"
    
    if (-not (Test-Path $filePath)) {
        Write-Host "File not found: $filePath" -ForegroundColor Yellow
        continue
    }
    
    $content = Get-Content -Path $filePath -Raw -Encoding UTF8
    
    # Check if already has reviews section
    if ($content -match "reviewsPreview|category-reviews-preview") {
        Write-Host "Already has reviews: $page" -ForegroundColor Gray
        $skippedCount++
        continue
    }
    
    # Step 1: Add div sections in HTML
    $htmlPattern = '(\s+<!-- Service Listing -->\s+<div id="serviceListing"></div>\s+)'
    $htmlReplacement = "`$1`n        <!-- Reviews Preview -->`n        <div id=`"reviewsPreview`"></div>`n`n        <!-- Testimonials -->`n        <div id=`"testimonials`"></div>`n"
    
    if ($content -match $htmlPattern) {
        $content = $content -replace $htmlPattern, $htmlReplacement
        
        # Step 2: Add components to the array
        $componentPattern = "(\s+{ id: 'serviceListing', path: '\.\./components/services/category-services-grid-dynamic\.html' },)"
        $componentReplacement = "`$1`n                { id: 'reviewsPreview', path: '../components/services/category-reviews-preview.html' },`n                { id: 'testimonials', path: '../components/shared/customer-testimonials-slider.html' },"
        
        if ($content -match $componentPattern) {
            $content = $content -replace $componentPattern, $componentReplacement
            
            # Write back to file
            Set-Content -Path $filePath -Value $content -Encoding UTF8 -NoNewline
            
            Write-Host "Added reviews and testimonials to: $page" -ForegroundColor Green
            $updatedCount++
        } else {
            Write-Host "Could not find component array in: $page" -ForegroundColor Yellow
        }
    } else {
        Write-Host "Could not find HTML insertion point in: $page" -ForegroundColor Yellow
    }
}

Write-Host "`nSummary:" -ForegroundColor Cyan
Write-Host "  Updated: $updatedCount files" -ForegroundColor Green
Write-Host "  Skipped: $skippedCount files" -ForegroundColor Gray

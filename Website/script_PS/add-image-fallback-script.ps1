# Add image-fallback.js to all category pages
# This script adds the image fallback utility to category pages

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

$scriptToAdd = "                '../assets/js/image-fallback.js',"

$addedCount = 0
$skippedCount = 0

foreach ($page in $categoryPages) {
    $filePath = "Website\$page"
    
    if (-not (Test-Path $filePath)) {
        Write-Host "File not found: $filePath" -ForegroundColor Yellow
        continue
    }
    
    $content = Get-Content -Path $filePath -Raw -Encoding UTF8
    
    # Check if already has image-fallback.js
    if ($content -match "image-fallback\.js") {
        Write-Host "Already has image-fallback.js: $page" -ForegroundColor Gray
        $skippedCount++
        continue
    }
    
    # Find the scripts array and add image-fallback.js before i18n.js
    $pattern = "(\s+const scripts = \[\s+)'(\.\./assets/js/i18n\.js')"
    $replacement = "`$1$scriptToAdd`n                '`$2"
    
    if ($content -match $pattern) {
        $newContent = $content -replace $pattern, $replacement
        
        # Write back to file
        Set-Content -Path $filePath -Value $newContent -Encoding UTF8 -NoNewline
        
        Write-Host "Added image-fallback.js to: $page" -ForegroundColor Green
        $addedCount++
    } else {
        Write-Host "Could not find insertion point in: $page" -ForegroundColor Yellow
    }
}

Write-Host "`n Summary:" -ForegroundColor Cyan
Write-Host "  Added: $addedCount files" -ForegroundColor Green
Write-Host "  Skipped: $skippedCount files" -ForegroundColor Gray

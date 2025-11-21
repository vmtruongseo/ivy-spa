# Add Go To Top component to all service category pages
# Target pages that have <div id="goToTop"></div> but missing component loader

$categoryPages = @(
    'lashes.html',
    'massage.html',
    'pmu.html',
    'facial.html',
    'body-care.html',
    'packages.html',
    'laser-hair-removal.html',
    'waxing.html',
    'skin-treatment.html',
    'medical-aesthetic.html'
)

$count = 0
$updated = 0
$skipped = 0

foreach ($page in $categoryPages) {
    $filePath = Join-Path $PSScriptRoot $page
    
    if (Test-Path $filePath) {
        $count++
        $content = Get-Content $filePath -Raw -Encoding UTF8
        
        # Check if already has goToTop component
        if ($content -match "id: 'goToTop', path:") {
            Write-Host "SKIP: $page (already has goToTop component)" -ForegroundColor Yellow
            $skipped++
            continue
        }
        
        # Pattern to find and replace
        $pattern = "{ id: 'bookingModal', path: '../components/booking-modal.html' }"
        $replacement = "{ id: 'bookingModal', path: '../components/booking-modal.html' },`n                { id: 'goToTop', path: '../components/go-to-top.html' }"
        
        # Check if has the pattern to replace
        if ($content -match [regex]::Escape($pattern)) {
            $newContent = $content -replace [regex]::Escape($pattern), $replacement
            $newContent | Set-Content $filePath -Encoding UTF8 -NoNewline
            Write-Host "Updated: $page" -ForegroundColor Green
            $updated++
        } else {
            Write-Host "SKIP: $page (pattern not found)" -ForegroundColor Gray
            $skipped++
        }
    } else {
        Write-Host "NOT FOUND: $page" -ForegroundColor Red
    }
}

Write-Host "`n=== SUMMARY ===" -ForegroundColor Cyan
Write-Host "Total pages checked: $count" -ForegroundColor White
Write-Host "Updated: $updated" -ForegroundColor Green
Write-Host "Skipped: $skipped" -ForegroundColor Yellow

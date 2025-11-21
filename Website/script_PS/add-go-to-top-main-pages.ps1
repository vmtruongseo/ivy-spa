# Add Go To Top to main pages in Website root directory

$websiteDir = $PSScriptRoot

$mainPages = @(
    'about.html',
    'contact.html',
    'pricing.html',
    'services-search.html',
    'blog.html',
    'blog-detail.html'
)

$count = 0
$updated = 0
$skipped = 0

foreach ($page in $mainPages) {
    $filePath = Join-Path $websiteDir $page
    
    if (-not (Test-Path $filePath)) {
        Write-Host "NOT FOUND: $page" -ForegroundColor Red
        continue
    }
    
    $count++
    $content = Get-Content $filePath -Raw -Encoding UTF8
    $modified = $false
    
    Write-Host ""
    Write-Host "Processing: $page" -ForegroundColor Cyan
    
    # Step 1: Add div before body tag if missing
    if ($content -notmatch '<div id="goToTop"></div>') {
        Write-Host "  Adding goToTop div..." -ForegroundColor Yellow
        $content = $content -replace '</body>', "    <div id=`"goToTop`"></div>`n</body>"
        $modified = $true
    } else {
        Write-Host "  Already has goToTop div" -ForegroundColor Green
    }
    
    # Step 2: Add component to loader if missing
    if ($content -notmatch "id: 'goToTop'") {
        Write-Host "  Adding goToTop to component loader..." -ForegroundColor Yellow
        
        # Find and replace pattern
        $oldText = "{ id: 'bookingModal', path: 'components/booking-modal.html' }"
        $newText = "{ id: 'bookingModal', path: 'components/booking-modal.html' }," + [Environment]::NewLine + "                { id: 'goToTop', path: 'components/go-to-top.html' }"
        
        if ($content.Contains($oldText)) {
            $content = $content.Replace($oldText, $newText)
            $modified = $true
            Write-Host "  Added goToTop to component loader" -ForegroundColor Green
        } else {
            Write-Host "  Component pattern not found (might use different format)" -ForegroundColor Yellow
        }
    } else {
        Write-Host "  Already has goToTop in loader" -ForegroundColor Green
    }
    
    # Save if modified
    if ($modified) {
        $content | Set-Content $filePath -Encoding UTF8 -NoNewline
        Write-Host "  UPDATED" -ForegroundColor Green
        $updated++
    } else {
        Write-Host "  SKIPPED (no changes needed)" -ForegroundColor Gray
        $skipped++
    }
}

Write-Host ""
Write-Host "=============== SUMMARY ===============" -ForegroundColor Cyan
Write-Host "Total pages processed: $count" -ForegroundColor White
Write-Host "Updated: $updated" -ForegroundColor Green
Write-Host "Skipped: $skipped" -ForegroundColor Yellow
Write-Host "=======================================" -ForegroundColor Cyan

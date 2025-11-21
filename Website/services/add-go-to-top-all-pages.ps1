# Add Go To Top component to ALL service detail pages
# This script will:
# 1. Add <div id="goToTop"></div> before </body> tag if missing
# 2. Add go-to-top component to component loader

$servicesDir = $PSScriptRoot

# Get all HTML files in services directory
$allPages = Get-ChildItem -Path $servicesDir -Filter "*.html" | Where-Object { 
    $_.Name -notlike "add-*" -and 
    $_.Name -ne "medical-aesthetic.html"
}

$count = 0
$updated = 0
$skipped = 0

foreach ($file in $allPages) {
    $count++
    $filePath = $file.FullName
    $content = Get-Content $filePath -Raw -Encoding UTF8
    $modified = $false
    
    Write-Host ""
    Write-Host "Processing: $($file.Name)" -ForegroundColor Cyan
    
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
        $oldText = "{ id: 'bookingModal', path: '../components/booking-modal.html' }"
        $newText = "{ id: 'bookingModal', path: '../components/booking-modal.html' }," + [Environment]::NewLine + "                { id: 'goToTop', path: '../components/go-to-top.html' }"
        
        if ($content.Contains($oldText)) {
            $content = $content.Replace($oldText, $newText)
            $modified = $true
            Write-Host "  Added goToTop to component loader" -ForegroundColor Green
        } else {
            Write-Host "  Component pattern not found" -ForegroundColor Yellow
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
